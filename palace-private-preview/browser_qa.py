import preview, os, subprocess, secrets, urllib.request, urllib.error
# All state belongs to the pilot and no owner invitation has been issued yet.
for item in preview.ddb.scan(TableName=preview.TABLE,ProjectionExpression='pk')['Items']:
  if item['pk']['S'].startswith('rate#'+preview.SITE+'#'):preview.ddb.delete_item(TableName=preview.TABLE,Key={'pk':item['pk']})
for url in ['https://'+preview.BUCKET+'.s3.'+preview.REGION+'.amazonaws.com/gl.js','http://'+preview.BUCKET+'.s3-website.'+preview.REGION+'.amazonaws.com/index.html']:
  try:
    with urllib.request.urlopen(url,timeout=25) as r:raise RuntimeError('Direct source is still public: '+str(r.status))
  except urllib.error.HTTPError as e:
    if e.code!=403:raise
    print('PASS direct source denied',flush=True)
env=os.environ.copy();env['QA_INVITE']=preview.invite(show=False);env['QA_PASSWORD']=secrets.token_urlsafe(20)
try:
  subprocess.run(['node','browser_qa.mjs'],env=env,cwd=preview.P,check=True)
finally:
  preview.revoke()
