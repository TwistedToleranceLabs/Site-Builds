"""End-to-end authenticated HTTP probe. Generates throwaway credentials, never prints them."""
import preview, json, time, urllib.request, urllib.error, http.cookiejar, secrets, hashlib
from pathlib import Path
d=preview.read(); host='https://'+d['domain']; results=[]
def client(): return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def req(op,path,body=None,method=None,absolute=False):
    url=path if absolute else host+path
    data=None if body is None else json.dumps(body).encode()
    h={'User-Agent':'PalaceFacetPreviewQA/1.0'}
    if data is not None:h.update({'Content-Type':'application/json','Origin':host})
    try:
      with op.open(urllib.request.Request(url,data=data,headers=h,method=method),timeout=35) as r:return r.status,r.headers,r.read()
    except urllib.error.HTTPError as e: return e.code,e.headers,e.read()
def check(name,ok):
    results.append({'test':name,'pass':bool(ok)});print(('PASS ' if ok else 'FAIL ')+name,flush=True)
    if not ok: raise AssertionError(name)
def obj(r):return json.loads(r[2])
a=client(); b=client(); c=client()
media=next(x['Key'] for x in preview.s3.list_objects_v2(Bucket=preview.BUCKET,Prefix='media/',MaxKeys=20)['Contents'] if x['Size']>0)
from urllib.parse import quote
media='/'+quote(media)
try:
    r=req(a,'/_preview/');check('Branded gate is reachable and excluded from indexing',r[0]==200 and 'noindex' in r[1].get('X-Robots-Tag','') and b'Palace' in r[2])
    check('Unauthenticated HTML denied',req(a,'/index.html')[0]==403)
    check('Unauthenticated media denied',req(a,media,method='HEAD')[0]==403)
    check('Unauthenticated script denied',req(a,'/gl.js',method='HEAD')[0]==403)
    check('Direct Lambda URL denied',req(a,preview.lam.get_function_url_config(FunctionName=preview.FN)['FunctionUrl']+'_preview/',absolute=True)[0]==403)
    token=preview.invite(show=False).split('=')[-1];pw=secrets.token_urlsafe(20)
    r=req(a,'/_preview/claim',{'token':'x'*43,'password':pw});check('Invalid invitation denied',r[0]==403)
    r=req(a,'/_preview/claim',{'token':token,'password':pw})
    if r[0]!=200: print('Claim response code '+str(r[0])+' '+str(obj(r).get('message','')),flush=True)
    check('Owner creates own password',r[0]==200 and bool(obj(r).get('recovery'))); recovery=obj(r)['recovery']
    r=req(a,'/index.html'); print('Signed index HTTP '+str(r[0]),flush=True)
    check('Signed cookies open original HTML',r[0]==200 and b'True Condition' in r[2])
    check('Signed media accessible',req(a,media,method='HEAD')[0]==200)
    check('Signed script accessible',req(a,'/gl.js',method='HEAD')[0]==200)
    check('One-time activation cannot be reused',req(b,'/_preview/claim',{'token':token,'password':pw})[0]==403)
    check('Incorrect password denied',req(b,'/_preview/login',{'password':secrets.token_urlsafe(20)})[0]==401)
    check('Team can sign in',req(b,'/_preview/login',{'password':pw})[0]==200)
    check('Team session opens site',req(b,'/index.html',method='HEAD')[0]==200)
    pw2=secrets.token_urlsafe(20); r=req(c,'/_preview/reset',{'token':recovery,'password':pw2})
    check('Owner recovery rotates password and recovery token',r[0]==200 and obj(r).get('recovery')!=recovery)
    check('Old owner recovery link cannot be reused',req(c,'/_preview/reset',{'token':recovery,'password':pw})[0]==403)
    check('Old team password rejected',req(c,'/_preview/login',{'password':pw})[0]==401)
    check('New team password accepted',req(c,'/_preview/login',{'password':pw2})[0]==200)
    preview.revoke()
    check('Revoked preview rejects fresh authentication',req(c,'/_preview/login',{'password':pw2})[0]==403)
    report={'pass':True,'distributionId':d['distributionId'],'checkedAt':int(time.time()),'tests':results}
    (preview.P/'probe-report.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print('QA PASSED. No test credentials remain active for new sessions.',flush=True)
except Exception:
    preview.revoke()
    report={'pass':False,'distributionId':d['distributionId'],'checkedAt':int(time.time()),'tests':results}
    (preview.P/'probe-report.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    raise
