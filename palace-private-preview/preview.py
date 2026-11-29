"""Palace & Facet private preview. Uses the configured AWS CLI login profile via boto3.
Deploy creates a new CloudFront distribution; cutover is separate and preserves existing S3 booking protections.
No owner password, private signing key, or invitation token is written to the repository.
"""
import argparse, boto3, botocore, datetime, hashlib, io, json, os, pathlib, secrets, subprocess, sys, time, zipfile
from botocore.exceptions import ClientError
P=pathlib.Path(__file__).resolve().parent
ACCOUNT='350769147372'; REGION='us-east-2'
PROFILE='site-builds'; SITE='true-condition'; LABEL='True Condition'; BUCKET='truecondition-site-builds-350769147372'
NAME='pf-preview-true-condition-v1'; TABLE=NAME; ROLE=NAME; FN=NAME; SECRET=NAME+'/signer'
session=boto3.Session(profile_name=PROFILE,region_name=REGION)
cf=session.client('cloudfront'); s3=session.client('s3'); lam=session.client('lambda'); iam=session.client('iam'); ddb=session.client('dynamodb'); sm=session.client('secretsmanager'); sts=session.client('sts')
statefile=P/'true-condition-deployment.json'
def save(d): statefile.write_text(json.dumps(d,indent=2),encoding='utf8')
def read(): return json.loads(statefile.read_text(encoding='utf8'))
def sha(s): return hashlib.sha256(s.encode()).hexdigest()
def t(): return int(time.time())
def items(vals): return {'Quantity':len(vals),**({'Items':vals} if vals else {})}
def ensure_account():
  account=sts.get_caller_identity()['Account']
  if account!=ACCOUNT: raise RuntimeError(f'Wrong account {account}; expected {ACCOUNT}')
def fail(msg): raise RuntimeError(msg)
def wait_fn():
  lam.get_waiter('function_active_v2').wait(FunctionName=FN)
def wait_cf(d):
  print('Waiting for CloudFront deployment (this may take several minutes)...',flush=True)
  cf.get_waiter('distribution_deployed').wait(Id=d['distributionId'],WaiterConfig={'Delay':20,'MaxAttempts':75})
def configure_role(secretarn):
  doc={'Version':'2012-10-17','Statement':[{'Effect':'Allow','Principal':{'Service':'lambda.amazonaws.com'},'Action':'sts:AssumeRole'}]}
  try: role=iam.create_role(RoleName=ROLE,AssumeRolePolicyDocument=json.dumps(doc),Description='Palace & Facet True Condition preview authentication only')['Role']
  except iam.exceptions.EntityAlreadyExistsException: role=iam.get_role(RoleName=ROLE)['Role']
  iam.attach_role_policy(RoleName=ROLE,PolicyArn='arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole')
  policy={'Version':'2012-10-17','Statement':[{'Effect':'Allow','Action':['dynamodb:GetItem','dynamodb:UpdateItem'],'Resource':f'arn:aws:dynamodb:{REGION}:{ACCOUNT}:table/{TABLE}'},{'Effect':'Allow','Action':'secretsmanager:GetSecretValue','Resource':secretarn}]}
  iam.put_role_policy(RoleName=ROLE,PolicyName='PreviewOnly',PolicyDocument=json.dumps(policy))
  return role['Arn']
def setstate(**kwargs):
  ddb.put_item(TableName=TABLE,Item={'pk':{'S':'site#'+SITE},**{k:({'N':str(v)} if isinstance(v,int) else {'S':v}) for k,v in kwargs.items()}})
def status():
  d=read(); raw=ddb.get_item(TableName=TABLE,Key={'pk':{'S':'site#'+SITE}},ConsistentRead=True).get('Item',{})
  print(json.dumps({'domain':d['domain'],'distributionId':d['distributionId'],'mode':raw.get('mode',{}).get('S'),'claimed':bool(raw.get('passwordHash')),'inviteExpires':raw.get('inviteExpires',{}).get('N'),'previewExpires':raw.get('previewExpires',{}).get('N')},indent=2))
def invite(days=30,hours=72,show=True):
  d=read();
  if not cf.get_distribution_config(Id=d['distributionId'])['DistributionConfig']['DefaultCacheBehavior']['TrustedKeyGroups']['Enabled']: fail('Public production cannot issue preview invitations; protect first')
  token=secrets.token_urlsafe(32)
  setstate(mode='private',inviteHash=sha(token),inviteExpires=t()+hours*3600,previewDays=days,previewExpires=0)
  url='https://'+d['domain']+'/_preview/#invite='+token
  if show: print('OWNER INVITATION (single use, share only with owner): '+url,flush=True)
  return url
def package():
  data=io.BytesIO()
  with zipfile.ZipFile(data,'w',zipfile.ZIP_DEFLATED) as z: z.write(P/'index.js','index.js')
  return data.getvalue()
def deploy():
  if statefile.exists(): fail('Deployment state already exists. Use status; do not provision duplicates.')
  # Verify exactly the intended site and capture a rollback snapshot before any change.
  s3.head_bucket(Bucket=BUCKET,ExpectedBucketOwner=ACCOUNT)
  backup={'policy':json.loads(s3.get_bucket_policy(Bucket=BUCKET,ExpectedBucketOwner=ACCOUNT)['Policy']),'publicAccess':s3.get_public_access_block(Bucket=BUCKET,ExpectedBucketOwner=ACCOUNT)['PublicAccessBlockConfiguration'],'website':s3.get_bucket_website(Bucket=BUCKET,ExpectedBucketOwner=ACCOUNT)}
  (P/'true-condition-precutover.json').write_text(json.dumps(backup,indent=2),encoding='utf8')
  # Create one small PAY_PER_REQUEST table; TTL applies only to rate-counter rows.
  try: ddb.create_table(TableName=TABLE,AttributeDefinitions=[{'AttributeName':'pk','AttributeType':'S'}],KeySchema=[{'AttributeName':'pk','KeyType':'HASH'}],BillingMode='PAY_PER_REQUEST',Tags=[{'Key':'Project','Value':NAME}])
  except ddb.exceptions.ResourceInUseException: pass
  ddb.get_waiter('table_exists').wait(TableName=TABLE)
  try: ddb.update_time_to_live(TableName=TABLE,TimeToLiveSpecification={'Enabled':True,'AttributeName':'expiresAt'})
  except ClientError as e:
    if 'already' not in str(e).lower(): raise
  setstate(mode='private',previewDays=30,previewExpires=0)
  # Generate signing key locally in memory, upload directly to Secrets Manager; never print it.
  kp=json.loads(subprocess.check_output(['node','-e',"const c=require('crypto');const k=c.generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'spki',format:'pem'},privateKeyEncoding:{type:'pkcs8',format:'pem'}}); console.log(JSON.stringify(k))"],text=True))
  pub=cf.create_public_key(PublicKeyConfig={'CallerReference':NAME+'-'+str(t()),'Name':NAME,'EncodedKey':kp['publicKey'],'Comment':'True Condition preview signer'})['PublicKey']
  group=cf.create_key_group(KeyGroupConfig={'Name':NAME,'Items':[pub['Id']],'Comment':'True Condition preview only'})['KeyGroup']
  signer=sm.create_secret(Name=SECRET,SecretString=json.dumps({'privateKey':kp['privateKey'],'keyId':pub['Id']}),Description='CloudFront signed-cookie key for True Condition preview')
  del kp
  rolearn=configure_role(signer['ARN'])
  origin_secret=secrets.token_urlsafe(32)
  env={'TABLE':TABLE,'SITE':SITE,'LABEL':LABEL,'HOST':'pending.invalid','ORIGIN_SECRET':origin_secret,'SIGNING_SECRET':SECRET}
  for attempt in range(12):
    try:
      fn=lam.create_function(FunctionName=FN,Runtime='nodejs22.x',Role=rolearn,Handler='index.handler',Code={'ZipFile':package()},Description='True Condition private preview owner claim and team login',Timeout=10,MemorySize=256,Environment={'Variables':env},Tags={'Project':NAME})
      break
    except ClientError as e:
      if 'cannot be assumed' not in str(e).lower() or attempt==11: raise
      time.sleep(8)
  wait_fn()
  # Direct requests rejected by high-entropy origin header; CloudFront overwrites this header.
  url=lam.create_function_url_config(FunctionName=FN,AuthType='NONE')['FunctionUrl']
  lam.add_permission(FunctionName=FN,StatementId='UrlOnly',Action='lambda:InvokeFunctionUrl',Principal='*',FunctionUrlAuthType='NONE')
  lam.add_permission(FunctionName=FN,StatementId='InvokeViaUrlOnly',Action='lambda:InvokeFunction',Principal='*',InvokedViaFunctionUrl=True)
  # Use a narrowly scoped origin request policy, including the CloudFront-supplied source address.
  origin_policy=cf.create_origin_request_policy(OriginRequestPolicyConfig={'Name':NAME,'Comment':'Preview auth only; cookies pass, cache disabled','HeadersConfig':{'HeaderBehavior':'whitelist','Headers':items(['Origin','Content-Type','CloudFront-Viewer-Address'])},'CookiesConfig':{'CookieBehavior':'all'},'QueryStringsConfig':{'QueryStringBehavior':'none'}})['OriginRequestPolicy']['Id']
  head=cf.create_response_headers_policy(ResponseHeadersPolicyConfig={'Name':NAME,'Comment':'No index during private preview','CustomHeadersConfig':items([{'Header':'X-Robots-Tag','Value':'noindex, nofollow, noarchive','Override':True}]),'SecurityHeadersConfig':{'ReferrerPolicy':{'Override':True,'ReferrerPolicy':'no-referrer'}}})['ResponseHeadersPolicy']['Id']
  oac=cf.create_origin_access_control(OriginAccessControlConfig={'Name':NAME,'Description':'True Condition S3 only','SigningProtocol':'sigv4','SigningBehavior':'always','OriginAccessControlOriginType':'s3'})['OriginAccessControl']['Id']
  auth_origin={'Id':'preview-auth','DomainName':url.replace('https://','').strip('/'),'CustomHeaders':items([{'HeaderName':'X-PF-Origin','HeaderValue':origin_secret}]),'CustomOriginConfig':{'HTTPPort':80,'HTTPSPort':443,'OriginProtocolPolicy':'https-only','OriginSslProtocols':items(['TLSv1.2']),'OriginReadTimeout':15}}
  auth_behavior={'PathPattern':'/_preview/*','TargetOriginId':'preview-auth','ViewerProtocolPolicy':'redirect-to-https','AllowedMethods':{'Quantity':7,'Items':['GET','HEAD','OPTIONS','PUT','POST','PATCH','DELETE'],'CachedMethods':items(['GET','HEAD'])},'Compress':True,'CachePolicyId':'413f1600-6f9c-4e5f-9df0-4b5a84be39ad','OriginRequestPolicyId':origin_policy}
  # AWS-managed CachingDisabled policy id is resolved from the actual account (not assumed).
  for p in cf.list_cache_policies(Type='managed')['CachePolicyList']['Items']:
    if p['CachePolicy']['CachePolicyConfig']['Name']=='Managed-CachingDisabled':
      auth_behavior['CachePolicyId']=p['CachePolicy']['Id'];break
  else:
    # Name returned by some SDK versions is CachingDisabled without Managed prefix.
    for p in cf.list_cache_policies(Type='managed')['CachePolicyList']['Items']:
      if p['CachePolicy']['CachePolicyConfig']['Name']=='CachingDisabled': auth_behavior['CachePolicyId']=p['CachePolicy']['Id'];break
    else: fail('Managed CachingDisabled policy not found')
  default={'TargetOriginId':'site','ViewerProtocolPolicy':'redirect-to-https','AllowedMethods':{'Quantity':2,'Items':['GET','HEAD'],'CachedMethods':items(['GET','HEAD'])},'Compress':True,'CachePolicyId':'658327ea-f89d-4fab-a63d-7e88639e58f6','TrustedKeyGroups':{'Enabled':True,'Quantity':1,'Items':[group['Id']]},'ResponseHeadersPolicyId':head}
  config={'CallerReference':NAME+'-'+str(t()),'Comment':'True Condition Palace & Facet private preview','DefaultRootObject':'index.html','Enabled':True,'IsIPV6Enabled':True,'HttpVersion':'http2and3','PriceClass':'PriceClass_100','Origins':items([{'Id':'site','DomainName':BUCKET+'.s3.'+REGION+'.amazonaws.com','S3OriginConfig':{'OriginAccessIdentity':''},'OriginAccessControlId':oac},auth_origin]),'DefaultCacheBehavior':default,'CacheBehaviors':items([auth_behavior]),'Restrictions':{'GeoRestriction':{'RestrictionType':'none','Quantity':0}},'ViewerCertificate':{'CloudFrontDefaultCertificate':True}}
  dist=cf.create_distribution(DistributionConfig=config)['Distribution']
  d={'distributionId':dist['Id'],'domain':dist['DomainName'],'groupId':group['Id'],'keyId':pub['Id'],'oacId':oac,'responseHeadersPolicyId':head,'originRequestPolicyId':origin_policy,'function':FN,'bucket':BUCKET,'profile':PROFILE}
  save(d); print('Created CloudFront '+d['domain']+'; deployment state saved.',flush=True)
  env['HOST']=d['domain'];lam.update_function_configuration(FunctionName=FN,Environment={'Variables':env});lam.get_waiter('function_updated_v2').wait(FunctionName=FN)
  # Add the new CloudFront permission WITHOUT closing the old S3 endpoint yet.
  newpolicy=backup['policy']
  newpolicy['Statement'].append({'Sid':'PalaceFacetPreviewCloudFront','Effect':'Allow','Principal':{'Service':'cloudfront.amazonaws.com'},'Action':'s3:GetObject','Resource':f'arn:aws:s3:::{BUCKET}/*','Condition':{'StringEquals':{'AWS:SourceArn':f'arn:aws:cloudfront::{ACCOUNT}:distribution/{dist["Id"]}'}}})
  s3.put_bucket_policy(Bucket=BUCKET,Policy=json.dumps(newpolicy),ExpectedBucketOwner=ACCOUNT)
  wait_cf(d)
  print('DEPLOYED '+d['domain']+'; run probe before cutover.',flush=True)
def cutover():
  d=read(); wait_cf(d)
  # Require checked evidence of successful signed and unsigned HTTP verification.
  report=P/'probe-report.json'
  if not report.exists(): fail('Run probe.py successfully first')
  evidence=json.loads(report.read_text())
  if evidence.get('distributionId')!=d['distributionId'] or not evidence.get('pass') or t()-evidence.get('checkedAt',0)>3600: fail('Probe report is stale or failed')
  # Preserve all existing non-public statements, including explicit DenyBookings.
  policy=json.loads(s3.get_bucket_policy(Bucket=BUCKET,ExpectedBucketOwner=ACCOUNT)['Policy'])
  policy['Statement']=[x for x in policy['Statement'] if not(x.get('Sid')=='PublicRead' and x.get('Effect')=='Allow' and x.get('Principal')=='*')]
  if not any(x.get('Sid')=='DenyBookings' for x in policy['Statement']): fail('Booking protection missing; refusing cutover')
  if not any(x.get('Sid')=='PalaceFacetPreviewCloudFront' for x in policy['Statement']): fail('CloudFront origin permission missing')
  s3.put_bucket_policy(Bucket=BUCKET,Policy=json.dumps(policy),ExpectedBucketOwner=ACCOUNT)
  s3.put_public_access_block(Bucket=BUCKET,ExpectedBucketOwner=ACCOUNT,PublicAccessBlockConfiguration={'BlockPublicAcls':True,'IgnorePublicAcls':True,'BlockPublicPolicy':True,'RestrictPublicBuckets':True})
  print('Direct S3 access closed. The source assets are now private.',flush=True)
def change_mode(mode):
  d=read(); before=cf.get_distribution_config(Id=d['distributionId']); conf=before['DistributionConfig']; default=conf['DefaultCacheBehavior']; nowmode=ddb.get_item(TableName=TABLE,Key={'pk':{'S':'site#'+SITE}},ConsistentRead=True).get('Item',{}).get('mode',{}).get('S')
  if mode=='public':
    if nowmode!='private': fail('Only an active private deployment can launch.')
    default['TrustedKeyGroups']={'Enabled':False,'Quantity':0}; default.pop('ResponseHeadersPolicyId',None)
  elif mode=='private':
    default['TrustedKeyGroups']={'Enabled':True,'Quantity':1,'Items':[d['groupId']]};default['ResponseHeadersPolicyId']=d['responseHeadersPolicyId']
  else: fail('Unknown mode')
  cf.update_distribution(Id=d['distributionId'],IfMatch=before['ETag'],DistributionConfig=conf)
  wait_cf(d)
  setstate(mode=mode,previewDays=30,previewExpires=0)
  if mode=='private': invite()
  print('Mode: '+mode+'; S3 remains private. No application rebuild required.')
def extend(days):
  ddb.update_item(TableName=TABLE,Key={'pk':{'S':'site#'+SITE}},ConditionExpression='#m=:p AND attribute_exists(passwordHash)',UpdateExpression='SET previewExpires=:e',ExpressionAttributeNames={'#m':'mode'},ExpressionAttributeValues={':p':{'S':'private'},':e':{'N':str(t()+days*86400)}})
  print('Preview extended.')
def revoke():
  setstate(mode='private',previewDays=30,previewExpires=0)
  print('New login disabled immediately. Already-issued signed cookies expire within one hour. For immediate edge revoke, rotate the signing key group.')
def main():
  p=argparse.ArgumentParser();p.add_argument('command',choices=['deploy','status','invite','cutover','launch','protect','extend','revoke']);p.add_argument('--days',type=int,default=30);p.add_argument('--hours',type=int,default=72);p.add_argument('--confirm',action='store_true');a=p.parse_args()
  ensure_account()
  if not 1<=a.days<=90 or not 1<=a.hours<=168: fail('Invalid duration')
  if a.command in ('cutover','launch','protect','revoke') and not a.confirm: fail('Use --confirm after reviewing the deployment and desired state')
  if a.command=='deploy':deploy()
  elif a.command=='status':status()
  elif a.command=='invite':invite(a.days,a.hours)
  elif a.command=='cutover':cutover()
  elif a.command=='launch':change_mode('public')
  elif a.command=='protect':change_mode('private')
  elif a.command=='extend':extend(a.days)
  elif a.command=='revoke':revoke()
if __name__=='__main__':main()
