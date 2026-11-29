"""Deploy separate Oak Hill V3 private preview infrastructure; never writes website objects."""
import os, sys, json, time, secrets, hashlib, copy, subprocess, urllib.request, urllib.error, concurrent.futures, tempfile, pathlib, zipfile, io
from pathlib import Path
BASE=Path(os.environ["TEMP"])/"pf-oakhill-v3-private-preview"
BASE.mkdir(exist_ok=True)
PROFILE="site-builds"; REGION="us-east-2"; ACCOUNT="350769147372"
DIST="E3D6PNJI8BNFG1"; HOST="d2ktbsptq6xkwr.cloudfront.net"; BUCKET="oakhill-v3-site-builds-350769147372"
REF_DIST="E3W56AOFN2B5B1"; REF_NAME="pf-preview-true-condition-v1"
NAME="pf-preview-oakhill-v3-v1"; SITE="oak-hill-v3"; LABEL="Oak Hill Family Dentistry"
def say(*a):print(*a,flush=True)
def sha(v):return hashlib.sha256(v if isinstance(v,bytes) else v.encode()).hexdigest()
def aws(*args, data=None, param="--cli-input-json", parse=True):
    temp=None
    if data is not None:
        fd,temp=tempfile.mkstemp(suffix=".json",dir=BASE);os.close(fd)
        Path(temp).write_text(json.dumps(data),encoding="utf-8")
        args=(*args,param,"file://"+temp)
    try:
        p=subprocess.run(["aws","--profile",PROFILE,"--region",REGION,"--no-cli-pager","--output","json",*args],capture_output=True,text=True,encoding="utf-8",errors="replace")
        if p.returncode:raise RuntimeError(f"AWS {' '.join(args[:2])} failed: {p.stderr[:600]}")
        return json.loads(p.stdout) if parse and p.stdout.strip() else p.stdout
    finally:
        if temp:Path(temp).unlink(missing_ok=True)
def save(name,obj):
    (BASE/name).write_text(json.dumps(obj,indent=2),encoding="utf-8")
def s3_objects():
    j=aws("s3api","list-objects-v2","--bucket",BUCKET)
    return sorted([{k:x[k] for k in ("Key","Size","ETag","LastModified")} for x in j.get("Contents",[])],key=lambda x:x["Key"])
def http(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Palace Facet Preview QA","Accept-Encoding":"identity"}),timeout=30) as r:
            return r.status,r.read()
    except urllib.error.HTTPError as e:return e.code,e.read()
def put_test_invite(token,days=1):
    t=int(time.time())
    item={"pk":{"S":"site#"+SITE},"mode":{"S":"private"},"inviteHash":{"S":sha(token)},"inviteExpires":{"N":str(t+72*3600)},"previewDays":{"N":str(days)},"previewExpires":{"N":"0"}}
    aws("dynamodb","put-item","--table-name",NAME,"--item",json.dumps(item))
def main():
    assert aws("sts","get-caller-identity")["Account"]==ACCOUNT
    baseline=aws("cloudfront","get-distribution-config","--id",DIST)
    cfg=baseline["DistributionConfig"];orig=cfg["Origins"]["Items"]
    assert len(orig)==1 and orig[0]["DomainName"]==BUCKET+".s3."+REGION+".amazonaws.com"
    assert not cfg["DefaultCacheBehavior"]["TrustedKeyGroups"]["Enabled"],"Already gated; inspect existing environment rather than overwrite."
    assert cfg.get("CacheBehaviors",{}).get("Quantity",0)==0
    assert cfg.get("Aliases",{}).get("Quantity",0)==0
    bucket_block=aws("s3api","get-public-access-block","--bucket",BUCKET)["PublicAccessBlockConfiguration"]
    assert all(bucket_block.values()),bucket_block
    life=aws("s3api","get-bucket-lifecycle-configuration","--bucket",BUCKET)
    objects=s3_objects()
    assert len(objects)>=10 and any(x["Key"]=="index.html" for x in objects)
    base_status,body=http("https://"+HOST+"/")
    assert base_status==200
    save("distribution-before.json",baseline);save("lifecycle-before.json",life);save("objects-before.json",objects)
    (BASE/"homepage-before.sha256").write_text(sha(body))
    say("BASELINE",len(objects),"unchanged S3 objects; homepage SHA256",sha(body),"; current lifecycle",life["Rules"])
    reference=aws("cloudfront","get-distribution-config","--id",REF_DIST)["DistributionConfig"]
    ref_auth=next(o for o in reference["Origins"]["Items"] if o["Id"]=="preview-auth")
    ref_behavior=next(b for b in reference["CacheBehaviors"]["Items"] if b["PathPattern"]=="/_preview/*")
    hdr=aws("cloudfront","create-response-headers-policy",data={"ResponseHeadersPolicyConfig":{"Name":NAME,"Comment":"No indexing or referrer during Oak Hill private preview","SecurityHeadersConfig":{"ReferrerPolicy":{"Override":True,"ReferrerPolicy":"no-referrer"}},"CustomHeadersConfig":{"Quantity":1,"Items":[{"Header":"X-Robots-Tag","Value":"noindex, nofollow, noarchive","Override":True}]}}})["ResponseHeadersPolicy"]["Id"]
    say("Verified True Condition gate reference; creating independent resources")
    # New key group, secret, database, IAM role and Lambda. No mutation of reference site.
    pubpriv=json.loads(subprocess.check_output(["node","-e","const c=require('node:crypto');const k=c.generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'spki',format:'pem'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});process.stdout.write(JSON.stringify(k))"],text=True,encoding="utf-8"))
    pub=aws("cloudfront","create-public-key",data={"PublicKeyConfig":{"CallerReference":NAME+"-"+str(int(time.time())),"Name":NAME,"EncodedKey":pubpriv["publicKey"],"Comment":"Oak Hill V3 dedicated private preview"}})
    keyid=pub["PublicKey"]["Id"]
    kg=aws("cloudfront","create-key-group",data={"KeyGroupConfig":{"Name":NAME,"Items":[keyid],"Comment":"Oak Hill V3 only"}})["KeyGroup"]["Id"]
    origin_secret=secrets.token_urlsafe(32)
    sec=aws("secretsmanager","create-secret",data={"Name":NAME+"/signer","Description":"Signing key only for Oak Hill V3 preview","SecretString":json.dumps({"privateKey":pubpriv["privateKey"],"keyId":keyid})})["ARN"]
    del pubpriv
    say("Created V3-specific CloudFront signing key and secret")
    aws("dynamodb","create-table",data={"TableName":NAME,"AttributeDefinitions":[{"AttributeName":"pk","AttributeType":"S"}],"KeySchema":[{"AttributeName":"pk","KeyType":"HASH"}],"BillingMode":"PAY_PER_REQUEST"})
    aws("dynamodb","wait","table-exists","--table-name",NAME,parse=False)
    aws("dynamodb","update-time-to-live","--table-name",NAME,"--time-to-live-specification",json.dumps({"Enabled":True,"AttributeName":"expiresAt"}))
    role=aws("iam","create-role",data={"RoleName":NAME,"AssumeRolePolicyDocument":json.dumps({"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}),"Description":"Oak Hill V3 preview access only"})["Role"]["Arn"]
    aws("iam","attach-role-policy","--role-name",NAME,"--policy-arn","arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole")
    aws("iam","put-role-policy","--role-name",NAME,"--policy-name","PreviewOnly","--policy-document",json.dumps({"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["dynamodb:GetItem","dynamodb:UpdateItem"],"Resource":f"arn:aws:dynamodb:{REGION}:{ACCOUNT}:table/{NAME}"},{"Effect":"Allow","Action":["secretsmanager:GetSecretValue"],"Resource":sec}]}))
    testtoken=secrets.token_urlsafe(32)
    put_test_invite(testtoken)
    # Only the reference authorizer code and separate infrastructure, not the site files.
    source_path=Path(__file__).with_name("index.js")
    assert source_path.exists()
    source=source_path.read_bytes()
    assert b"process.env.TABLE" in source and b"CloudFront-Signature" in source
    # A self-contained, branded entry page uses the Oak Hill label; improve login message,
    # password-manager hints and expiry explanation, preserving the audited cryptographic flow.
    s=source.decode("utf-8")
    s=s.replace("Create the password for your private website. You may share it with your team once activated.","Create a private preview password of at least 12 characters. Your access lasts 30 days after activation; share the password only with trusted team members.")
    s=s.replace("Your private access is active. You can share the preview link and chosen password with trusted team members.","Your private access is active. Share the team sign-in link and your chosen password only with trusted team members.")
    s=s.replace("let token=params.get(\"invite\")||params.get(\"recover\")||\"\";","let token=params.get(\"invite\")||params.get(\"recover\")||\"\";")
    (BASE/"index.js").write_text(s,encoding="utf-8",newline="\n")
    with zipfile.ZipFile(BASE/"lambda.zip","w",zipfile.ZIP_DEFLATED) as z:z.writestr("index.js",s)
    subprocess.run(["node","--check",str(BASE/"index.js")],check=True)
    environment={"Variables":{"TABLE":NAME,"ORIGIN_SECRET":origin_secret,"SITE":SITE,"HOST":HOST,"LABEL":LABEL,"SIGNING_SECRET":sec}}
    for attempt in range(6):
        try:
            result=aws("lambda","create-function","--function-name",NAME,"--runtime","nodejs22.x","--handler","index.handler","--role",role,"--zip-file","fileb://"+str(BASE/"lambda.zip"),"--timeout","10","--memory-size","256",data=environment,param="--environment")
            break
        except RuntimeError as e:
            if "cannot be assumed" not in str(e).lower() or attempt==5:raise
            time.sleep(5)
    aws("lambda","wait","function-active-v2","--function-name",NAME,parse=False)
    function_url=aws("lambda","create-function-url-config","--function-name",NAME,"--auth-type","NONE","--invoke-mode","BUFFERED")["FunctionUrl"]
    aws("lambda","add-permission","--function-name",NAME,"--statement-id","FunctionURLAllowPublicAccess","--action","lambda:InvokeFunctionUrl","--principal","*","--function-url-auth-type","NONE")
    aws("lambda","add-permission","--function-name",NAME,"--statement-id","FunctionURLInvokeOnly","--action","lambda:InvokeFunction","--principal","*","--invoked-via-function-url")
    direct_status,_=http(function_url+"_preview/")
    assert direct_status==403,("Direct auth origin should deny unauthenticated calls",direct_status)
    say("Independent store and password authorizer created; direct Lambda URL denied")
    # Preserve existing website origin and behaviors. Add a separate public access portal.
    cfg=copy.deepcopy(cfg);auth=copy.deepcopy(ref_auth)
    auth["DomainName"]=function_url.split("/")[2];auth["Id"]="oak-hill-v3-preview-auth"
    auth["CustomHeaders"]={"Quantity":1,"Items":[{"HeaderName":"X-PF-Origin","HeaderValue":origin_secret}]}
    cfg["Origins"]["Items"].append(auth);cfg["Origins"]["Quantity"]=len(cfg["Origins"]["Items"])
    cfg["DefaultCacheBehavior"]["TrustedKeyGroups"]={"Enabled":True,"Quantity":1,"Items":[kg]}
    cfg["DefaultCacheBehavior"]["ResponseHeadersPolicyId"]=hdr
    behavior=copy.deepcopy(ref_behavior);behavior["TargetOriginId"]=auth["Id"]
    exact=copy.deepcopy(behavior);exact["PathPattern"]="/_preview"
    cfg["CacheBehaviors"]={"Quantity":2,"Items":[exact,behavior]}
    # Existing 8-day lifecycle would remove the live site before the 30 day review ends.
    # 40 days allows up to 72 hours for activation + 30 days access + an asset-age buffer.
    rules=copy.deepcopy(life["Rules"])
    assert len(rules)==1 and rules[0]["ID"]=="expire-7-day-test-preview" and rules[0]["Expiration"]["Days"]==8
    rules[0]["Expiration"]["Days"]=40;rules[0]["ID"]="expire-private-preview-assets-40-days"
    aws("s3api","put-bucket-lifecycle-configuration","--bucket",BUCKET,data={"Rules":rules},param="--lifecycle-configuration")
    # Ensure no site object changes while installing the gate.
    assert s3_objects()==objects
    check=aws("cloudfront","get-distribution-config","--id",DIST)
    assert check["ETag"]==baseline["ETag"],"distribution changed during setup"
    save("provisioned.json",{"name":NAME,"keyGroup":kg,"publicKey":keyid,"secretArn":sec,"role":role,"functionUrl":function_url,"responseHeadersPolicy":hdr,"dist":DIST,"bucket":BUCKET})
    (BASE/"test-invite.token").write_text(testtoken)
    aws("cloudfront","update-distribution","--id",DIST,"--if-match",baseline["ETag"],data=cfg,param="--distribution-config")
    say("V3-only CloudFront access gate updating. Site assets unchanged; 40-day asset retention.")
    aws("cloudfront","wait","distribution-deployed","--id",DIST,parse=False)
    say("CloudFront deployment complete")
    assert s3_objects()==objects,"Site objects changed unexpectedly"
    say("Exact S3 object list, ETags, modification timestamps, and sizes preserved:",len(objects))
if __name__=="__main__":main()
