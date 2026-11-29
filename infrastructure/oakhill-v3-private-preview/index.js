'use strict';
const crypto = require('node:crypto');
const {DynamoDBClient, GetItemCommand, UpdateItemCommand} = require('@aws-sdk/client-dynamodb');
const {SecretsManagerClient, GetSecretValueCommand} = require('@aws-sdk/client-secrets-manager');
const db = new DynamoDBClient({});
const sm = new SecretsManagerClient({});
const TABLE=process.env.TABLE, SITE=process.env.SITE, HOST=process.env.HOST, LABEL=process.env.LABEL;
const ORIGIN=process.env.ORIGIN_SECRET, SECRET=process.env.SIGNING_SECRET;
const pk={pk:{S:'site#'+SITE}};
const now=()=>Math.floor(Date.now()/1000);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const random=()=>crypto.randomBytes(32).toString('base64url');
const str=(item,k)=>item?.[k]?.S||'';
const num=(item,k)=>Number(item?.[k]?.N||0);
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const derive=(password,salt)=>new Promise((resolve,reject)=>crypto.scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024},(e,key)=>e?reject(e):resolve(key.toString('hex'))));
const headers={'cache-control':'no-store, private','x-robots-tag':'noindex, nofollow, noarchive','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY'};
const json=(status,obj,cookies=[])=>({statusCode:status,headers:{...headers,'content-type':'application/json'},body:JSON.stringify(obj),cookies});
let signing;
async function keys(){if(!signing) signing=JSON.parse((await sm.send(new GetSecretValueCommand({SecretId:SECRET}))).SecretString);return signing;}
const cf64=b=>Buffer.from(b).toString('base64').replace(/\+/g,'-').replace(/=/g,'_').replace(/\//g,'~');
async function cookies(expires){
  const {privateKey,keyId}=await keys();
  const policy=JSON.stringify({Statement:[{Resource:'https://'+HOST+'/*',Condition:{DateLessThan:{'AWS:EpochTime':expires}}}]});
  const sig=crypto.sign('RSA-SHA256',Buffer.from(policy),privateKey);
  const attrs='; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+Math.max(0,expires-now());
  return ['CloudFront-Policy='+cf64(policy),'CloudFront-Signature='+cf64(sig),'CloudFront-Key-Pair-Id='+keyId,'CloudFront-Hash-Algorithm=SHA256'].map(x=>x+attrs);
}
async function state(){return (await db.send(new GetItemCommand({TableName:TABLE,Key:pk,ConsistentRead:true}))).Item;}
async function limited(event){
  const addr=event.headers?.['cloudfront-viewer-address']||event.requestContext?.http?.sourceIp||'unknown';
  const ip=addr.replace(/:\d+$/,''); const window=Math.floor(now()/900);
  try{
    await db.send(new UpdateItemCommand({TableName:TABLE,Key:{pk:{S:'rate#'+SITE+'#'+digest(ip)+'#'+window}},UpdateExpression:'ADD attempts :one SET expiresAt = :exp',ConditionExpression:'attribute_not_exists(attempts) OR attempts < :limit',ExpressionAttributeValues:{':one':{N:'1'},':exp':{N:String((window+2)*900)},':limit':{N:'12'}}}));
    return false;
  }catch(e){if(e.name==='ConditionalCheckFailedException')return true;throw e;}
}
function validPassword(p){return typeof p==='string'&&p.length>=12&&p.length<=128&&Buffer.byteLength(p)<=256;}
const htmlEscape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function page(){
 const nonce=crypto.randomBytes(18).toString('base64');
 const title=htmlEscape(LABEL);
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Private preview | '+title+'</title><style nonce="'+nonce+'">:root{color-scheme:dark;--paper:#eeeae1;--ink:#161717;--muted:#aaa9a2;--line:#3d403e}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 10%,#292c29,#101211 72%);color:var(--paper);min-height:100dvh;display:grid;place-items:center;font:16px/1.6 system-ui,sans-serif;padding:24px}main{width:min(100%,470px);border:1px solid var(--line);background:#171a18;padding:clamp(24px,6vw,48px);box-shadow:0 30px 100px #0005}.brand{letter-spacing:.28em;font-size:11px;text-align:center;font-weight:600;padding-bottom:24px;border-bottom:1px solid var(--line)}.eyebrow{font-size:11px;letter-spacing:.17em;color:#bcbaad;margin:30px 0 12px;text-transform:uppercase}h1{font-family:Georgia,serif;font-weight:400;font-size:clamp(32px,6vw,43px);line-height:1.08;margin:0 0 16px}p{color:#c5c6bf;margin:12px 0 24px}label{display:block;font-size:13px;margin:14px 0 5px}input{font:inherit;width:100%;border:1px solid #565b53;background:#111310;color:#eee;padding:12px 14px;border-radius:3px}button,.action{font:600 14px system-ui;background:var(--paper);color:var(--ink);padding:14px 20px;width:100%;border:0;cursor:pointer;text-align:center;text-decoration:none;display:block;margin-top:16px}button:disabled{opacity:.5;cursor:wait}input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #e0b765;outline-offset:3px}.foot{color:var(--muted);font-size:11px;text-align:center;border-top:1px solid var(--line);padding-top:24px;margin:24px 0 0}.error{color:#fac7b7;font-size:13px;min-height:0;margin:8px 0}.recovery{overflow-wrap:anywhere;background:#0d100e;padding:14px;font-size:12px;border:1px solid var(--line);user-select:all}.quiet{font-size:12px;color:var(--muted)}[hidden]{display:none!important}a{color:var(--paper)}</style></head><body><main><div class="brand">PALACE &amp; FACET</div><div class="eyebrow">Exclusive client presentation / '+title+'</div><h1 id="heading">Your private preview.</h1><p id="intro">Explore the complete website, prepared exclusively for '+title+'. Enter the preview password provided by the owner.</p><form id="form"><label for="password">Preview password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="128"><div id="confirmArea" hidden><label for="confirm">Confirm password · 12+ characters</label><input id="confirm" type="password" autocomplete="new-password" maxlength="128"></div><p id="error" class="error" role="alert"></p><button id="submit" type="submit">Enter private preview</button></form><section id="success" hidden><p>Your private access is active. Share the team sign-in link and your chosen password only with trusted team members.</p><p><strong>Keep your owner recovery link private.</strong> Save it now; it lets you reset the team password without sharing your personal recovery access.</p><div id="recovery" class="recovery"></div><button id="copy" type="button">Copy owner recovery link</button><p class="quiet">Team link: <span id="team"></span></p><a class="action" href="/">Explore the website</a></section><p class="foot">Confidential preview · Designed by Palace &amp; Facet</p></main><script nonce="'+nonce+'">(()=>{const $=id=>document.getElementById(id);const params=new URLSearchParams(location.hash.slice(1));let token=params.get("invite")||params.get("recover")||"";let mode=params.has("invite")?"claim":params.has("recover")?"reset":"login";if(token)history.replaceState(null,"",location.pathname);if(mode!=="login"){$("heading").textContent=mode==="claim"?"Welcome to your new digital experience.":"Reset your preview password.";$("intro").textContent=mode==="claim"?"Create a private preview password of at least 12 characters. Your access lasts 30 days after activation; share the password only with trusted team members.":"Choose a new team preview password.";$("confirmArea").hidden=false;$("confirm").required=true;$("password").autocomplete="new-password";$("password").minLength=12;$("submit").textContent=mode==="claim"?"Activate private access":"Update preview password"}$("team").textContent=location.origin+"/_preview/";$("form").addEventListener("submit",async e=>{e.preventDefault();$("error").textContent="";const password=$("password").value;if(mode!=="login"&&password!==$("confirm").value){$("error").textContent="Passwords do not match.";return}$("submit").disabled=true;try{const res=await fetch("/_preview/"+mode,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password,token}),credentials:"same-origin",cache:"no-store"});const data=await res.json();if(!res.ok)throw Error(data.message||"Unable to continue.");if(data.recovery){token="";$("password").value="";$("confirm").value="";$("form").hidden=true;$("intro").hidden=true;$("success").hidden=false;$("heading").textContent="Your website awaits.";$("recovery").textContent=location.origin+"/_preview/#recover="+data.recovery}else location.replace("/")}catch(err){$("error").textContent=err.message||"Unable to connect. Please try again."}finally{$("submit").disabled=false}});$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("recovery").textContent);$("copy").textContent="Copied"}catch{$("copy").textContent="Select the recovery link to copy"}})})();</script></body></html>';
 return {statusCode:200,headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"},body:html};
}
exports.handler=async event=>{
 try{
  const h=event.headers||{}, method=event.requestContext?.http?.method, path=event.rawPath||'';
  if(!eq(h['x-pf-origin'],ORIGIN))return json(403,{message:'Access denied.'});
  if(method==='GET' && (path==='/_preview/'||path==='/_preview'))return page();
  if(method!=='POST'||!['/_preview/claim','/_preview/login','/_preview/reset'].includes(path))return json(404,{message:'Not found.'});
  if(h.origin!=='https://'+HOST||!h['content-type']?.startsWith('application/json'))return json(403,{message:'Access denied.'});
  if((event.body||'').length>4096)return json(400,{message:'Invalid request.'});
  if(await limited(event))return json(429,{message:'Too many attempts. Please try again later.'});
  let body;try{body=JSON.parse(event.body||'{}')}catch{return json(400,{message:'Invalid request.'})}
  const password=body.password,token=body.token, s=await state(), t=now();
  if(!s||str(s,'mode')!=='private')return json(410,{message:'This preview is no longer active. Please contact Palace & Facet.'});
  if(path.endsWith('/claim')||path.endsWith('/reset')){
    const claim=path.endsWith('/claim'), field=claim?'inviteHash':'recoveryHash';
    if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token)||!eq(digest(token),str(s,field))||(claim?num(s,'inviteExpires')<=t:num(s,'previewExpires')<=t))return json(403,{message:'The link is invalid, expired or already used. Request a new invitation.'});
    if(!validPassword(password))return json(400,{message:'Choose a password of at least 12 characters and no more than 128.'});
    const salt=random(),hash=await derive(password,salt),recovery=random(),expiry=claim?t+num(s,'previewDays')*86400:num(s,'previewExpires');
    if(expiry<=t)return json(410,{message:'The preview has expired.'});
    try{
      await db.send(new UpdateItemCommand({TableName:TABLE,Key:pk,ConditionExpression:'#mode = :private AND #field = :token AND #exp > :now',UpdateExpression:'SET passwordSalt=:salt, passwordHash=:hash, recoveryHash=:recover, previewExpires=:expiry, claimedAt=:now REMOVE inviteHash, inviteExpires',ExpressionAttributeNames:{'#mode':'mode','#field':field,'#exp':claim?'inviteExpires':'previewExpires'},ExpressionAttributeValues:{':private':{S:'private'},':token':{S:digest(token)},':salt':{S:salt},':hash':{S:hash},':recover':{S:digest(recovery)},':expiry':{N:String(expiry)},':now':{N:String(t)}}}));
    }catch(e){if(e.name==='ConditionalCheckFailedException')return json(403,{message:'This link has already been used or expired.'});throw e;}
    return json(200,{recovery},await cookies(Math.min(expiry,t+3600)));
  }
  if(num(s,'previewExpires')<=t||!str(s,'passwordHash'))return json(403,{message:'The preview is unactivated or expired.'});
  if(!validPassword(password))return json(401,{message:'Incorrect preview password.'});
  const val=await derive(password,str(s,'passwordSalt'));
  if(!eq(val,str(s,'passwordHash')))return json(401,{message:'Incorrect preview password.'});
  return json(200,{ok:true},await cookies(Math.min(num(s,'previewExpires'),t+3600)));
 }catch(e){console.error('preview request failed:',e.name||'Error');return json(500,{message:'Temporarily unavailable. Please try again.'})}
};