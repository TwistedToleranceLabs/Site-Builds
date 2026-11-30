// Crystal Palace / HERO: deterministic buyer-journey and responsive review.
// 40 modelled scenario checks; these are not human user research or conversion scores.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const root=process.argv[2]||__dirname;
const hosted=process.argv.includes('--hosted');
const access=hosted?JSON.parse(fs.readFileSync(0,'utf8')):null;
const output=process.env.HERO_QA_DIR||path.join(os.tmpdir(),'hero-v11-qa-'+Date.now());fs.mkdirSync(output,{recursive:true});
const chromium=process.env.CHROME_PATH||(process.platform==='win32'?'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe':'/usr/bin/chromium');
const browserProfile=fs.mkdtempSync(path.join(os.tmpdir(),'hero-v11-'));
const browser=spawn(chromium,['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+browserProfile,'about:blank'],{stdio:'ignore'});
const matrix=()=> {
  const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],text=s=>q(s)?.textContent.trim()||'',click=s=>{const el=q(s);if(!el)throw Error('Missing '+s);el.click()},visible=s=>{const el=q(s);return el&&getComputedStyle(el).display!=='none'&&el.getBoundingClientRect().width>0},test=(name,fn)=>{try{const pass=!!fn();return {name,pass}}catch(e){return {name,pass:false,error:e.message}}};
  const cases=[],check=(n,f)=>cases.push(test(n,f)),close=()=>{if(q('#dialog').open)click('.dialog-close')},aud=(key)=>{click('[data-aud="'+key+'"]');return q('[data-aud="'+key+'"]').getAttribute('aria-selected')==='true'},filter=(key)=>{click('[data-filter="'+key+'"]');return qa('.service-card').length},zone=(key)=>{click('.zone-button[data-zone="'+key+'"]');return q('.hotspot[data-zone="'+key+'"]').getAttribute('aria-pressed')==='true'},finding=(key)=>{click('[data-finding="'+key+'"]');return q('[data-finding="'+key+'"]').getAttribute('aria-selected')==='true'},choose=(name)=>{const s=q('#inspection-type');s.value=name;s.dispatchEvent(new Event('change',{bubbles:true}));return text('#bookingSummary')},book=()=>{click('#previewBooking');return text('#bookingNotice').includes('did not place a booking')},selectService=(name)=>{const b=qa('[data-service]').find(x=>x.dataset.service===name);if(!b)throw Error('Service missing '+name);b.click();return q('#inspection-type').value===name},faq=(needle)=>{const d=qa('.faq-list details').find(x=>x.querySelector('summary').textContent.includes(needle));if(!d)return false;d.open=true;return d.open&&d.querySelector('p').textContent.length>30};
  check('01 First-time buyer: business identity and headline',()=>text('h1').replace(/\s+/g,' ')==='ConfidenceLives Here.'||text('h1').replace(/\s+/g,' ').includes('Confidence Lives Here.'));
  check('02 Newnan buyer: property-analysis label and local geographic context',()=>text('.art-coordinate').includes('HERO / PROPERTY ANALYSIS')&&text('.hero-copy .eyebrow').includes('Newnan'));
  check('03 Deadline buyer: schedule directly from hero',()=>{click('.hero-actions [data-action="schedule"]');const ok=q('#dialog').open&&q('#inspection-type').value==='Home Inspection';close();return ok});
  check('04 Price-sensitive buyer: one-click service and fee jump',()=>q('.hero-actions a').getAttribute('href')==='#services'&&q('.hero-actions a').textContent.includes('Service & Fees'));
  check('05 First-time buyer: personalized journey',()=>aud('buyer')&&text('#aud-title').includes('Love the House.'));
  check('06 Home buyer: appointment type and safe demo',()=>{aud('buyer');click('#aud-cta');const ok=q('#inspection-type').value==='Home Inspection'&&book();close();return ok});
  check('07 Safety-conscious buyer: electrical visual scope',()=>zone('electrical')&&text('#zone-title')==='Electrical Systems'&&text('#zone-value').includes('electrician'));
  check('08 Attic-minded buyer: inspect atlas ventilation',()=>zone('attic')&&text('#zone-title')==='Attic & Ventilation');
  check('09 Accessibility-minded buyer: tab keyboard navigation',()=>{aud('buyer');q('[data-aud="buyer"]').focus();q('[data-aud="buyer"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));return q('[data-aud="owner"]').getAttribute('aria-selected')==='true'&&document.activeElement===q('[data-aud="owner"]')});
  check('10 Buyer preparing for inspection: guide opens',()=>{click('[data-action="guide"]');let ok=q('#dialog').open&&!!q('#downloadGuide')&&q('#dialogBody ol').children.length===5;close();return ok&&q('#downloadHomebuyerTips')?.getAttribute('href')==='homebuyer-tips.pdf'&&q('#downloadHomebuyerTips')?.download==='HERO-Tips-for-Homebuyers.pdf'});
  check('11 Seller: pre-listing journey',()=>aud('owner')&&text('#aud-title').includes('Care for What Matters'));
  check('12 Seller: preselected inspection quote',()=>{aud('owner');click('#aud-cta');let ok=q('#inspection-type').value==='Seller Inspection'&&text('#bookingSummary').includes('Quote based on property size');close();return ok});
  check('13 Existing homeowner: roof scope',()=>zone('roof')&&text('#zone-title')==='Roof & Drainage');
  check('14 Foundation concern: accessible scope and specialist follow-up',()=>zone('foundation')&&text('#zone-title')==='Foundation & Structure'&&text('#zone-value').includes('specialist'));
  check('15 Water concern: visible plumbing and follow-up',()=>zone('plumbing')&&text('#zone-title')==='Plumbing & Water');
  check('16 HVAC owner: zone controls synchronize',()=>zone('hvac')&&text('#zone-title')==='Heating & Cooling');
  check('17 Specialty testing shopper: archived prices',()=>filter('specialty')===2&&text('#servicesGrid').includes('$200')&&text('#servicesGrid').includes('$350')&&text('.pricing-note')==='Fees shown reflect the standard HERO Service Menu: Radon $200 and Mold $350. Size-based services require a quote; Third-party fees are separate.');
  check('18 Mold-testing homeowner: selected service and archived amount',()=>{filter('specialty');let ok=selectService('Mold Inspection')&&text('#bookingSummary').includes('$350')&&text('#bookingSummary').includes('archived');close();return ok});
  check('19 Radon homeowner: quote preview',()=>{filter('specialty');let ok=selectService('Radon Gas Testing')&&text('#bookingSummary').includes('$200')&&book();close();return ok});
  check('20 Pool/septic owner: independent provider distinction',()=>{filter('partner');return qa('.service-card').length===4&&text('#servicesGrid').includes('Third party')});
  check('21 Realtor: dedicated professional journey',()=>aud('agent')&&text('#aud-title').includes('A Smoother Journey'));
  check('22 Realtor: coordinate appointment without submitting',()=>{aud('agent');click('#aud-cta');const ok=q('#inspection-type').value==='Home Inspection'&&book();close();return ok});
  check('23 Agent educating clients: roof sample and clear next step',()=>finding('roof')&&text('#findingTitle')==='Flashing Condition'&&text('#findingNext').includes('roofing professional'));
  check('24 Agent reading report: electrical sample and next step',()=>finding('outlet')&&text('#findingTitle')==='Outlet Condition'&&text('#findingNext').includes('electrician'));
  check('25 Agent reading report: plumbing sample and next step',()=>finding('water')&&text('#findingTitle')==='Visible Plumbing Connection'&&text('#findingNext').includes('plumbing'));
  check('26 Report user: keyboard tab navigation',()=>{finding('roof');q('[data-finding="roof"]').focus();q('[data-finding="roof"]').dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));return q('[data-finding="water"]').getAttribute('aria-selected')==='true'});
  check('27 Returning client: report access does not collect sensitive information',()=>{click('.report-actions [data-action="report"]');const ok=q('#dialog').open&&text('#dialogBody').includes('Spectora')&&qa('#dialog input').length===0;close();return ok});
  check('28 Due-diligence buyer: example distinguished from actual report',()=>text('.report-demo').includes('fictional findings')&&text('.finding-footer')==='Educational concept only');
  check('29 Agent: inspection pass/fail FAQ',()=>faq('Pass Or Fail'));
  check('30 Agent: report delivery FAQ',()=>faq('Receive My Report'));
  check('31 Commercial investor: dedicated journey',()=>aud('commercial')&&text('#aud-title').includes('Understand the Asset'));
  check('32 Commercial investor: appointment type and selection summary',()=>{aud('commercial');click('#aud-cta');const ok=q('#inspection-type').value==='Commercial Building Inspection'&&text('#bookingSummary').includes('Quote based');close();return ok});
  check('33 New build buyer: four size-based core services plus roof',()=>filter('core')===5&&text('#servicesGrid').includes('New Construction Inspection'));
  check('34 Commercial owner: exact service and scope',()=>{filter('core');const ok=selectService('Commercial Building Inspection')&&text('#bookingSummary').includes('Commercial Building Inspection')&&book();close();return ok});
  check('35 Uncertain buyer: switch booking service and reset generic CTA',()=>{click('.hero-actions [data-action="schedule"]');const home=q('#inspection-type').value==='Home Inspection';const result=choose('Pool & Spa Inspection');close();return home&&result.includes('Independent provider')});
  check('36 Quote-oriented buyer: discover all eleven services and results announcement',()=>filter('all')===11&&text('#serviceResults').includes('11 services'));
  check('37 Local prospect: actionable phone/email and confirmed footer hours',()=>q('.footer a[href="tel:+16789537460"]')&&q('.footer a[href="mailto:herohomeinspection@gmail.com"]')&&text('.footer').includes('Hours: Mon–Sat, 8 AM–7 PM'));
  check('38 Reputation shopper: Facebook connection',()=>q('.footer a[href="https://www.facebook.com/heroinspector/"]')?.rel.includes('noopener')&&text('.social-link').includes('Connect on Facebook'));
  check('39 Brand-sensitive visitor: corrected slogan and report heading',()=>text('.hero-meta').includes('Above, Below & Beyond. — Reimagined.')&&text('.report h2').includes('A Clearly Labeled Map.')&&text('.footer').includes('Above, Below & Beyond. — Reimagined.')&&text('.nav-side [data-action=report]')==='Client Reports'&&text('.nav-side [data-action=schedule]')==='Schedule Inspection'&&text('.hero-actions [data-action=schedule]')==='Schedule An Inspection'&&text('.hero-actions a')==='Explore Service & Fees');
  check('40 Mobile / keyboard visitor: menu or desktop navigation and Escape',()=>{if(innerWidth<=940){click('.menu');let open=q('.menu').getAttribute('aria-expanded')==='true'&&visible('.nav-links');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return open&&q('.menu').getAttribute('aria-expanded')==='false'}return visible('.nav-links')&&qa('.nav-links a').length===5});
  // Reset for screenshot and return measured evidence.
  close();filter('all');aud('buyer');zone('roof');finding('roof');qa('.faq-list details').forEach(x=>x.open=false);window.scrollTo(0,0);
  return {cases,passed:cases.filter(c=>c.pass).length,failed:cases.filter(c=>!c.pass),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,images:qa('img').every(x=>x.complete&&x.naturalWidth>0),release:q('meta[name="hero-release"]')?.content,noindex:q('meta[name="robots"]')?.content,duplicateIds:qa('[id]').map(x=>x.id).filter((x,i,a)=>a.indexOf(x)!==i),brokenAnchors:qa('a[href^="#"]').filter(x=>x.hash&&!document.getElementById(x.hash.slice(1))).map(x=>x.hash),unlabelledButtons:qa('button').filter(x=>!x.textContent.trim()&&!x.getAttribute('aria-label')).length};
};
(async()=>{
 try{
  const active=path.join(browserProfile,'DevToolsActivePort');for(let i=0;i<120&&!fs.existsSync(active);i++)await sleep(100);let port=fs.readFileSync(active,'utf8').split(/\r?\n/)[0];
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json')).json();const ws=new WebSocket(tabs.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r);ws.addEventListener('error',j)});
  let id=0,pending=new Map(),errors=[];ws.addEventListener('message',async e=>{const m=JSON.parse(typeof e.data==='string'?e.data:await e.data.text());if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.j(m.error):p.r(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text)});
  const c=(method,params={})=>new Promise((r,j)=>{const i=++id;pending.set(i,{r,j});ws.send(JSON.stringify({id:i,method,params}))});const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
  await c('Page.enable');await c('Runtime.enable');await c('Network.enable');
  if(hosted){if(access.host!=='https://d2q74woqll4vjc.cloudfront.net')throw Error('Wrong preview host');await c('Network.setCookies',{cookies:access.cookies.map(x=>({name:x.name,value:x.value,url:access.host+'/',secure:true,httpOnly:true,path:'/'}))});}
  const url=hosted?access.host+'/index.html':pathToFileURL(path.join(root,'index.html')).href;
  let results=[];
  for(const width of [320,360,390,768,1024,1258,1440]){
    await c('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:1013,deviceScaleFactor:1,mobile:false});await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await c('Page.navigate',{url});
    let ready=false;for(let i=0;i<100;i++){await sleep(100);if(await js("document.readyState==='complete' && document.querySelectorAll('.service-card').length===11")){ready=true;break}}if(!ready)throw Error('Site load failed at '+width);
    const r=await js('('+matrix.toString()+')()');results.push({width,...r});
    if([390,1258,1440].includes(width)){await sleep(120);const image=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,'hero-'+width+'.png'),Buffer.from(image.data,'base64'));}
    console.log('Width '+width+': '+r.passed+'/40, overflow '+r.overflow+', release '+r.release,JSON.stringify(r.failed));
  }
  // Actual download on desktop, separate from the simulated guide-discovery check.
  await c('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:output});
  await js("document.querySelector('[data-action=guide]').click();document.querySelector('#downloadGuide').click();true");
  const guide=path.join(output,'HERO-inspection-day-checklist.txt');for(let i=0;i<30&&!fs.existsSync(guide);i++)await sleep(100);
  const guideDownloaded=fs.existsSync(guide)&&fs.readFileSync(guide,'utf8').includes('Confirm transaction deadline');
  await js("document.querySelector('#dialog').close();document.querySelector('#downloadHomebuyerTips').click();true");
  const pdf=path.join(output,'HERO-Tips-for-Homebuyers.pdf');for(let i=0;i<80&&!fs.existsSync(pdf);i++)await sleep(100);
  const pdfDownloaded=fs.existsSync(pdf)&&require('node:crypto').createHash('sha256').update(fs.readFileSync(pdf)).digest('hex')==='e01dbe7168cbb8a2c5638d18b013d9b525392653ac395268336e436b70729969';
  const report={kind:'Modeled buyer-journey verification; not human conversion research',target:hosted?'hosted':'local',results,guideDownloaded,pdfDownloaded,errors};
  fs.writeFileSync(path.join(output,'review-matrix-report.json'),JSON.stringify(report,null,2));
  const passed=results.every(r=>r.passed===40&&r.overflow<=1&&r.images&&r.release==='flagship-v1.1'&&r.noindex.includes('noindex')&&!r.duplicateIds.length&&!r.brokenAnchors.length&&!r.unlabelledButtons)&&guideDownloaded&&pdfDownloaded&&!errors.length;
  console.log(JSON.stringify({passed,checks:results.reduce((n,r)=>n+r.passed,0),expected:280,guideDownloaded,pdfDownloaded,errors,output,failures:results.flatMap(r=>r.failed.map(x=>({width:r.width,...x})))}));
  ws.close();if(!passed)process.exitCode=1;
 }finally{browser.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
