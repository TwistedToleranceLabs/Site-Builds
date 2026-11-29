"""Real-browser auth validation, unchanged site verification, and final invitation issuance."""
import pathlib,sys,os,time,json,secrets,hashlib,re,urllib.parse,urllib.request,urllib.error,concurrent.futures,subprocess
from pathlib import Path
from deploy import aws,put_test_invite,BASE,HOST,BUCKET,DIST,NAME,SITE,s3_objects,sha,say,http
tools=Path(os.environ["TEMP"])/"pf-oakhill-final-tools"
sys.path.insert(0,str(tools/"python"));os.environ["PLAYWRIGHT_BROWSERS_PATH"]=str(tools/"browsers")
from playwright.sync_api import sync_playwright
URL="https://"+HOST; PREVIEW=URL+"/_preview/"
before=json.loads((BASE/"objects-before.json").read_text())
info=json.loads((BASE/"provisioned.json").read_text())
rows=[]
def checked(name,assertion):
    if not assertion:raise AssertionError(name)
    rows.append({"test":name,"passed":True});say("PASS",name)
def response(ctx,path,body):
    return ctx.request.post(URL+path,data=body,headers={"Origin":URL,"Content-Type":"application/json"})
def login_ui(ctx,password):
    page=ctx.new_page();r=page.goto(PREVIEW,wait_until="domcontentloaded")
    checked("Team login page HTTP 200",r.status==200)
    page.locator("#password").fill(password);page.locator("#submit").click()
    page.wait_for_url(URL+"/",timeout=20000)
    return page
def protect():
    for path in ["/","/index.html","/services.html","/team.html","/new-patients.html","/book.html","/styles.css","/app.js","/concierge.js"]:
        checked("Anonymous blocked "+path,http(URL+path)[0]==403)
    image=next(x["Key"] for x in before if x["Key"].startswith("media/"))
    checked("Anonymous media blocked", http(URL+"/"+urllib.parse.quote(image))[0]==403)
    checked("Direct S3 site blocked", http("https://"+BUCKET+".s3.us-east-2.amazonaws.com/index.html")[0]==403)
    checked("Direct S3 website endpoint blocked",http("http://"+BUCKET+".s3-website.us-east-2.amazonaws.com/index.html")[0] in (403,404))
    checked("Direct authorizer URL denied",http(info["functionUrl"]+"_preview/")[0]==403)
    checked("Preview gate public",http(PREVIEW)[0]==200)
    checked("Preview gate without slash public",http(URL+"/_preview")[0]==200)

def visual_and_flow():
    token=(BASE/"test-invite.token").read_text().strip()
    password="QA-"+secrets.token_urlsafe(18)
    new_password="QA-"+secrets.token_urlsafe(18)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome",headless=True)
        ctx=b.new_context(viewport={"width":1440,"height":900},reduced_motion="reduce")
        page=ctx.new_page();res=page.goto(PREVIEW+"#invite="+token)
        checked("Invitation setup page renders",res.status==200 and page.locator("#confirmArea").is_visible())
        checked("Secret invite fragment cleared from address bar", "#invite=" not in page.url)
        checked("Login page noindex and no-store", "noindex" in res.headers.get("x-robots-tag","") and "no-store" in res.headers.get("cache-control",""))
        checked("Desktop portal no overflow",page.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        page.screenshot(path=str(BASE/"owner-setup-desktop.png"))
        page.locator("#password").fill(password);page.locator("#confirm").fill(password+"x");page.locator("#submit").click()
        checked("Mismatched password rejected", "Passwords do not match" in page.locator("#error").inner_text())
        page.locator("#confirm").fill(password);page.locator("#submit").click()
        page.locator("#success").wait_for(state="visible",timeout=20000)
        recovery=page.locator("#recovery").inner_text().strip()
        checked("Activation generates private recovery link",recovery.startswith(PREVIEW+"#recover="))
        checked("Correct team link presented",page.locator("#team").inner_text()==PREVIEW)
        cookies=ctx.cookies(URL)
        names={c["name"] for c in cookies}
        required={"CloudFront-Policy","CloudFront-Signature","CloudFront-Key-Pair-Id","CloudFront-Hash-Algorithm"}
        checked("Signed cookies Secure and HttpOnly",required<=names and all(c["secure"] and c["httpOnly"] for c in cookies if c["name"] in required))
        page.locator('a.action[href="/"]').click();page.wait_for_url(URL+"/",timeout=20000)
        checked("Client website loads after activation",page.locator("h1").count()>=1)
        checked("Authenticated homepage byte-identical",sha(ctx.request.get(URL+"/").body())==(BASE/"homepage-before.sha256").read_text().strip())
        checked("Authenticated page noindex", "noindex" in ctx.request.get(URL+"/").headers.get("x-robots-tag",""))
        page.screenshot(path=str(BASE/"authenticated-desktop.png"))
        cookie_header="; ".join(c["name"]+"="+c["value"] for c in cookies)
        def get_object(o):
            uri=URL+"/"+urllib.parse.quote(o["Key"],safe="/")
            try:
                with urllib.request.urlopen(urllib.request.Request(uri,headers={"Cookie":cookie_header,"Accept-Encoding":"identity","User-Agent":"Palace Facet Preview QA"}),timeout=35) as r:
                    content=r.read();etag=o["ETag"].strip('"')
                    exact=(hashlib.md5(content).hexdigest()==etag) if len(etag)==32 and re.fullmatch("[a-f0-9]{32}",etag) else r.headers.get("ETag")==o["ETag"]
                    return o["Key"],r.status==200 and len(content)==o["Size"] and exact, (r.status,len(content),o["Size"],r.headers.get("ETag"),o["ETag"],hashlib.md5(content).hexdigest())
            except Exception as e:return o["Key"],False,str(e)
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:objects=list(ex.map(get_object,before))
        bad=[(k,detail) for k,ok,detail in objects if not ok];say("ASSET MISMATCHES",bad);checked("All authenticated S3 assets exact ETags and sizes ("+str(len(objects))+")",not bad)
        checked("Single-use invitation cannot be replayed",response(ctx,"/_preview/claim",{"token":token,"password":password}).status==403)
        ctx.close()
        mobile=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce",device_scale_factor=1)
        p=mobile.new_page();r=p.goto(PREVIEW);checked("Mobile private login page responsive",r.status==200 and p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        p.screenshot(path=str(BASE/"team-login-mobile.png"))
        p.locator("#password").fill("Wrong-"+secrets.token_urlsafe(12));p.locator("#submit").click()
        p.locator("#error").wait_for(state="visible",timeout=15000);checked("Wrong password rejected","Incorrect preview password" in p.locator("#error").inner_text())
        p.locator("#password").fill(password);p.locator("#submit").click();p.wait_for_url(URL+"/",timeout=20000)
        checked("Team login on mobile loads real V3",p.locator("h1").count()>=1 and p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        p.screenshot(path=str(BASE/"authenticated-mobile.png"))
        mobile.close()
        reset=b.new_context(viewport={"width":1440,"height":900})
        q=reset.new_page();q.goto(recovery)
        checked("Owner recovery link renders password reset",q.locator("#confirmArea").is_visible() and "Reset" in q.locator("#heading").inner_text())
        q.locator("#password").fill(new_password);q.locator("#confirm").fill(new_password);q.locator("#submit").click()
        q.locator("#success").wait_for(state="visible",timeout=20000)
        checked("Password reset produces rotated recovery link",q.locator("#recovery").inner_text()!=recovery)
        checked("Former recovery link rejected",response(reset,"/_preview/reset",{"token":recovery.split("#recover=")[1],"password":password}).status==403)
        checked("Former team password rejected after reset",response(reset,"/_preview/login",{"password":password}).status==401)
        checked("New team password works",response(reset,"/_preview/login",{"password":new_password}).status==200)
        checked("Cross-origin login denied",reset.request.post(URL+"/_preview/login",data={"password":new_password},headers={"Origin":"https://example.invalid","Content-Type":"application/json"}).status==403)
        reset.close();b.close()

def finalize():
    checked("Site object metadata exactly unchanged",s3_objects()==before)
    # Clear test rate limit entries to avoid imposing test throttling on user.
    rd=aws("dynamodb","scan","--table-name",NAME,"--projection-expression","pk")
    for item in rd.get("Items",[]):
        if item["pk"]["S"].startswith("rate#"+SITE+"#"):
            aws("dynamodb","delete-item","--table-name",NAME,"--key",json.dumps(item))
    token=secrets.token_urlsafe(32)
    put_test_invite(token,30)
    item=aws("dynamodb","get-item","--table-name",NAME,"--consistent-read","--key",json.dumps({"pk":{"S":"site#"+SITE}}))["Item"]
    checked("Fresh unclaimed invitation, 72 hours and 30-day access","passwordHash" not in item and "recoveryHash" not in item and item["inviteHash"]["S"]==sha(token) and item["previewDays"]["N"]=="30" and int(item["inviteExpires"]["N"])>int(time.time()))
    checked("New preview still blocks anonymous website",http(URL+"/")[0]==403)
    expires=time.strftime("%Y-%m-%d %H:%M:%S UTC",time.gmtime(int(item["inviteExpires"]["N"])))
    report={"url":PREVIEW,"checks":rows,"all_passed":all(r["passed"] for r in rows),"unchanged_site_objects":len(before),"homepage_sha256":(BASE/"homepage-before.sha256").read_text().strip(),"invite_expires_utc":expires,"preview_days":30}
    (BASE/"acceptance.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    (BASE/"owner-invite.txt").write_text(PREVIEW+"#invite="+token+"\n",encoding="utf-8")
    (BASE/"test-invite.token").unlink(missing_ok=True)
    say("ALL CHECKS PASSED",len(rows),"UNCHANGED SITE OBJECTS",len(before))
    say("OWNER_INVITE",PREVIEW+"#invite="+token)
    say("TEAM_LOGIN",PREVIEW)
    say("INVITATION EXPIRES",expires)
if __name__=="__main__":
    protect()
    visual_and_flow()
    finalize()
