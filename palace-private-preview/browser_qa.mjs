import {spawn} from 'node:child_process';import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const url=process.env.QA_INVITE,pw=process.env.QA_PASSWORD,host=new URL(url).origin,profile=mkdtempSync(join(tmpdir(),'pf-preview-'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const test=(ok,label)=>{if(!ok)throw Error('FAIL '+label);console.log('PASS '+label)};
let browser,ws;
try{
 browser=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--disable-extensions','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1440,900','about:blank'],{windowsHide:true,stdio:'ignore'});
 let port;for(let i=0;i<75&&!port;i++){try{port=readFileSync(join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]}catch{await sleep(200)}}if(!port)throw Error('Chrome unavailable');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let seq=0;const pending=new Map(),errors=[],failed=[];
 const cdp=(method,params={})=>new Promise((r,j)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);j(Error('CDP timeout '+method))},30000);pending.set(id,[r,j,timer]);ws.send(JSON.stringify({id,method,params}))});
 ws.onmessage=e=>{const x=JSON.parse(e.data);if(x.id){const p=pending.get(x.id);if(p){clearTimeout(p[2]);pending.delete(x.id);x.error?p[1](Error(x.error.message)):p[0](x.result)}}else if(x.method==='Runtime.exceptionThrown'){errors.push(x.params.exceptionDetails.text)}else if(x.method==='Network.responseReceived'&&x.params.response.url.startsWith(host)&&x.params.response.status>=400){failed.push([x.params.response.status,new URL(x.params.response.url).pathname])}};
 const ev=async expression=>(await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
 const wait=async expression=>{for(let i=0;i<100;i++){try{if(await ev(expression))return}catch{}await sleep(250)}throw Error('Browser condition timed out')};
 await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Page.enable');
 await cdp('Page.navigate',{url});await wait("document.getElementById('confirmArea')&&!document.getElementById('confirmArea').hidden");
 test(await ev("location.hash===''"),'Invitation token removed from browser address after loading');
 for(const width of [390,1440]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await sleep(200);test(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'Invitation gate fits '+width+'px');}
 const screenshot=await cdp('Page.captureScreenshot',{format:'png'});writeFileSync('preview-gate-desktop.png',Buffer.from(screenshot.data,'base64'));
 await ev("document.getElementById('password').value="+JSON.stringify(pw)+";document.getElementById('confirm').value="+JSON.stringify(pw)+";document.getElementById('form').requestSubmit();true");
 await wait("document.getElementById('success')&&!document.getElementById('success').hidden");
 test(await ev("document.getElementById('recovery').textContent.includes('#recover=')"),'Owner receives a private recovery link in browser');
 await ev("document.querySelector('#success a.action').click();true");
 await sleep(2000); console.log("Landing status "+JSON.stringify(await ev("({path:location.pathname,title:document.title,body:document.body?.innerText?.slice(0,150)})"))); await wait("location.pathname===\"/\"&&document.body&&document.title.toLowerCase().includes(\"true condition\")");
 test(await ev("location.pathname==='/'&&document.title.includes('True Condition')"),'Browser enters full original website');
 for(let i=0;i<=6;i++){await ev('scrollTo(0,document.documentElement.scrollHeight*'+(i/6)+');true');await sleep(400)}
 test(await ev('document.querySelectorAll("script[src]").length>0'),'Website scripts are present');
 console.log('Site-origin HTTP errors: '+JSON.stringify(failed));
 console.log('Browser exception count: '+errors.length);
 test(failed.length===0,'No protected site resource HTTP errors in browser');
 test(errors.length===0,'No browser JavaScript exceptions');
 await cdp('Page.navigate',{url:host+'/faq.html'});await wait("document.body&&document.title.toLowerCase().includes('true condition')");
 test(await ev("location.pathname==='/faq.html'"),'FAQ opens after privacy cutover');
}finally{try{ws?.close()}catch{}try{browser?.kill()}catch{}await sleep(300);try{rmSync(profile,{recursive:true,force:true})}catch{}}
