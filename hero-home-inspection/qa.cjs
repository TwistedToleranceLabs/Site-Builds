const { chromium }=require('playwright');
const path=require('path'),assert=require('assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const checks=[];const errors=[];const url='file://'+path.resolve(__dirname,'index.html');
for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:768,height:1024}]){
 const page=await browser.newPage({viewport,reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(String(e)));await page.goto(url);await page.waitForLoadState('load');
 assert.equal(await page.title(),'HERO Home Inspection — Confidence Lives Here.');
 const dims=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,images:[...document.images].every(x=>x.complete&&x.naturalWidth>0)}));assert.equal(dims.images,true);assert.ok(dims.scroll<=dims.w+1,JSON.stringify(dims));
 await page.screenshot({path:path.resolve(__dirname,'../hero-'+viewport.width+'.png'),fullPage:viewport.width===1440});
 // audience
 await page.locator('[data-aud="commercial"]').click();assert.match(await page.locator('#aud-title').innerText(),/Understand the Asset/);
 await page.locator('#aud-cta').click();assert.equal(await page.locator('#inspection-type').inputValue(),'Commercial Building Inspection');await page.locator('#previewBooking').click();assert.match(await page.locator('#bookingNotice').innerText(),/did not place a booking/);await page.locator('.dialog-close').click();
 await page.locator('.zone-button[data-zone="plumbing"]').click();assert.match(await page.locator('#zone-title').innerText(),/Plumbing/);
 await page.locator('[data-filter="specialty"]').click();assert.equal(await page.locator('.service-card').count(),2);assert.match(await page.locator('#servicesGrid').innerText(),/\$200/);assert.match(await page.locator('#servicesGrid').innerText(),/\$350/);
 await page.locator('[data-filter="partner"]').click();assert.equal(await page.locator('.service-card').count(),4);await page.locator('[data-filter="all"]').click();assert.equal(await page.locator('.service-card').count(),11);
 await page.locator('[data-finding="outlet"]').click();assert.match(await page.locator('#findingTitle').innerText(),/Outlet/);
 await page.locator('.faq-list summary').first().click();assert.equal(await page.locator('.faq-list details').first().getAttribute('open'),'');
 await page.locator('[data-action="guide"]').click();const downloadPromise=page.waitForEvent('download');await page.locator('#downloadGuide').click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'HERO-inspection-day-checklist.txt');await page.locator('.dialog-close').click();
 if(viewport.width===390){await page.locator('.menu').click();assert.equal(await page.locator('.menu').getAttribute('aria-expanded'),'true');await page.locator('#navLinks a').first().click();assert.equal(await page.locator('.menu').getAttribute('aria-expanded'),'false')}
 checks.push({viewport:viewport.width,overflow:dims.scroll-dims.w,assets:'pass',audience:'pass',booking:'safe demo',zone:'pass',services:'pass',reports:'pass',faq:'pass',guide:'pass'});await page.close()
}
assert.equal(errors.length,0,errors.join('\n'));await browser.close();console.log(JSON.stringify({checks,errors},null,2));})();
