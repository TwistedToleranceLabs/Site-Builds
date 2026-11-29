"""Oak Hill V3 preview acceptance: real-browser journeys, privacy, a11y, responsive layout and cold mobile speed."""
from pathlib import Path
from urllib.parse import urlparse
import argparse,threading,functools,http.server,json,time,statistics,sys,re
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--url',default='')
parser.add_argument('--output',required=True,type=Path)
parser.add_argument('--axe',default=None,type=Path)
parser.add_argument('--engines',default='chrome,edge,firefox,webkit')
parser.add_argument('--root','--target-dir',dest='root',default=None,type=Path)
parser.add_argument('--mode',choices=['browser','performance','all'],default='browser')
parser.add_argument('--flows-only',action='store_true')
parser.add_argument('--runs',type=int,default=3)
parser.add_argument('--other-runs',type=int,default=1)
args=parser.parse_args()
out=args.output;out.mkdir(parents=True,exist_ok=True)
ROOT=args.root or Path(__file__).resolve().parents[1]
if args.mode!='performance' and not args.axe:parser.error('--axe is required for browser acceptance')
AXE=args.axe.read_text(encoding='utf-8') if args.axe else ''
PAGES=['index.html','services.html','team.html','new-patients.html','book.html']
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=None
if args.url:BASE=args.url.rstrip('/')+'/'
else:
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start();BASE=f'http://127.0.0.1:{server.server_port}/'
results={'base':BASE,'engines':{},'layouts':[],'flows':[],'accessibility':[],'performance':[]}
def summary():
    counts={k:len(results[k]) for k in ('layouts','flows','accessibility','performance')}
    failures={k:sum(not r['pass'] for r in results[k]) for k in ('layouts','flows','performance')}
    failures['accessibility']=sum(bool(r['violations']) for r in results['accessibility'])
    failures['engines']=sum(r['status']!='tested' for r in results['engines'].values())
    return {'counts':counts,'failures':failures,'passed':not any(failures.values())}
def dump():
    results.update(summary())
    (out/'browser.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf-8')
    if results['performance']:(out/'performance.json').write_text(json.dumps(results['performance'],indent=2),encoding='utf-8')
def scan(pg,state):
    if not AXE:return
    if not pg.evaluate('typeof axe!=="undefined"'):pg.add_script_tag(content=AXE)
    violations=pg.evaluate("""async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html.slice(0,250)}))}))}""")
    results['accessibility'].append({'state':state,'violations':violations})
    print('AXE',state,[(v['id'],len(v['nodes'])) for v in violations],flush=True)
def goto(pg,file):
    pg.goto(BASE+file,wait_until='load',timeout=35000)
    pg.wait_for_timeout(150)
def vis(pg,selector):return pg.locator(selector+':visible').first
def click(pg,selector):vis(pg,selector).click(timeout=8000)
def check_text(loc,expected):
    t=loc.inner_text(timeout=6000)
    assert expected.lower() in t.lower(),(expected,t[:300])
def one_of(text,phrases):assert any(p.lower() in text.lower() for p in phrases),(phrases,text[:300])
def logrow(label,row):
    print(label,json.dumps(row,ensure_ascii=False),flush=True)
def track(pg):
    errors=[];failed=[];external=[]
    pg.on('pageerror',lambda e:errors.append(str(e)[:500]))
    pg.on('console',lambda msg:errors.append(msg.text[:350]) if msg.type=='error' else None)
    pg.on('requestfailed',lambda req:failed.append([req.url,req.failure]) if req.failure not in ('net::ERR_ABORTED','NS_BINDING_ABORTED','Cancelled','Request cancelled') else None)
    pg.on('response',lambda res:failed.append([res.url,res.status]) if res.status>=400 else None)
    pg.on('request',lambda req:external.append(req.url) if urlparse(req.url).scheme in ('http','https') and urlparse(req.url).netloc!=urlparse(BASE).netloc else None)
    return errors,failed,external

def flow_suite(b,engine):
    ctxs={};transmissions=[]
    def context(mobile):
        if mobile not in ctxs:
            c=b.new_context(viewport={'width':375,'height':812} if mobile else {'width':1440,'height':900},reduced_motion='reduce',has_touch=mobile,accept_downloads=True)
            def protect(r):
                req=r.request
                # No appointment link, concierge query or synthetic contact details may leave the browser.
                if req.method not in ('GET','HEAD','OPTIONS') or re.search(r'(?:fullName|visitType|email|phone|notes|symptoms|DEMO-)',req.url,re.I):
                    transmissions.append([req.method,req.url]);r.abort()
                else:r.continue_()
            c.route('**/*',protect)
            # Service workers are intentionally unsupported for the isolated preview.
            ctxs[mobile]=c
        return ctxs[mobile]
    def test(name,file,fn,mobile=False):
        pg=context(mobile).new_page();row={'engine':engine,'test':name,'pass':False}
        pg.set_default_timeout(8000)
        errors,failed,external=track(pg);old=len(transmissions)
        try:
            goto(pg,file);fn(pg)
            assert len(transmissions)==old,transmissions[old:]
            assert not errors,errors;assert not failed,failed
            assert not external,external
            row['pass']=True
        except Exception as e:
            row['error']=str(e)[:1200]
            try:pg.screenshot(path=str(out/f'failure-{engine}-{len(results["flows"])}.png'))
            except Exception:pass
        row.update(errors=errors,failed=failed,external=external,transmissions=transmissions[old:])
        results['flows'].append(row);logrow('FLOW',row);pg.close()
    def modal(pg):
        click(pg,'[data-open-booking]');m=pg.locator('#booking-modal');assert m.is_visible()
        if engine=='chrome':scan(pg,'mobile booking modal')
        assert pg.locator('main').evaluate('(el)=>el.inert'),'background not inert'
        emergency=m.locator('label:has(input[name=visitType][value*="Emergency"])').first
        emergency.click()
        u=m.locator('[data-booking-urgent]');assert u.is_visible();assert u.locator('a[href^="tel:"]').count()>=1
        m.locator('label:has(input[name=visitType][value*="Cleaning"])').click()
        m.locator('select[name=language]').select_option(value='Korean (한국어)')
        click(pg,'#booking-modal [data-step-next]')
        contacts=m.locator('[data-demo-contact]')
        assert contacts.count()==3
        assert all(x.get_attribute('readonly') is not None and x.input_value() for x in contacts.all())
        m.locator('select[name=preferredDay]').select_option(value='Thursday (7 AM – 3 PM)')
        m.locator('select[name=preferredTime]').select_option(value='Morning')
        contacts.first.evaluate("(el)=>{el.value='Synthetic tamper test'}")
        m.locator('button[type=submit]').click()
        assert m.locator('[data-sample-guard]').is_visible()
        m.locator('[data-restore-sample]').click();m.locator('button[type=submit]').click()
        receipt=m.locator('[data-booking-receipt]');assert receipt.is_visible()
        check_text(receipt,'DEMO');check_text(receipt,'실제 예약은 이루어지지 않았으며 어떤 정보도 전송되지 않았습니다.')
        assert re.search(r'DEMO-[A-F0-9]{8}',receipt.inner_text()),receipt.inner_text()
        if engine=='chrome':
            scan(pg,'mobile receipt')
            pg.screenshot(path=str(out/'receipt-mobile.png'))
        m.locator('[data-edit-request]').click()
        assert m.locator('[data-booking-step="1"]').is_visible() or m.locator('[data-booking-step="2"]').is_visible()
        pg.keyboard.press('Escape');m.wait_for(state='hidden',timeout=4000)
        assert not pg.locator('main').evaluate('(el)=>el.inert')
    test('safe modal, urgent path, Korean preference, tamper guard, edit & Escape','index.html',modal,True)
    def inline(pg):
        form=pg.locator('[data-inline-booking]');assert form.get_attribute('method')=='dialog'
        contacts=form.locator('[data-demo-contact]');assert contacts.count()==3
        assert all(x.get_attribute('readonly') is not None for x in contacts.all())
        form.locator('select[name=visitType]').select_option(value='Clear Aligners / Braces')
        form.locator('button[type=submit]').click()
        r=pg.locator('[data-booking-receipt]:visible');assert r.count()==1
        check_text(r,'No appointment');check_text(r,'DEMO')
        assert '?' not in pg.url
        r.locator('[data-edit-request]').click();assert form.is_visible()
        if engine=='chrome':scan(pg,'inline booking form edited')
    test('standalone booking and no-form-submission privacy','book.html',inline)
    def bookheader(pg):
        click(pg,'header [data-open-booking]')
        assert pg.locator('[data-inline-booking]').is_visible()
        assert pg.evaluate("""()=>{let el=document.querySelector('[data-inline-booking]');let r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}""")
    test('booking page header CTA goes to demo, not dead end','book.html',bookheader)
    def drawer(pg):
        click(pg,'[data-mobile-open]');d=pg.locator('#mobile-drawer');assert d.is_visible()
        assert d.evaluate('(el)=>el.contains(document.activeElement)')
        assert pg.locator('main').evaluate('(el)=>el.inert')
        if engine=='chrome':scan(pg,'mobile menu open')
        pg.keyboard.press('Shift+Tab')
        assert d.evaluate('(el)=>el.contains(document.activeElement)')
        pg.keyboard.press('Escape');d.wait_for(state='hidden',timeout=4000)
        assert pg.locator('[data-mobile-open]').evaluate('(el)=>document.activeElement===el')
        click(pg,'[data-mobile-open]')
        d.locator('a[href="services.html"]').click();pg.wait_for_url('**/services.html',timeout=6000)
    test('mobile drawer navigation, focus containment & Escape','index.html',drawer,True)
    def hero(pg):
        slides=pg.locator('.hero-slide');dots=pg.locator('[data-hero-dot]')
        assert slides.count()==dots.count()>=3
        i=pg.locator('.hero-slide.is-active').get_attribute('data-slide') or pg.locator('.hero-slide.is-active img').get_attribute('src')
        click(pg,'[data-hero-next]')
        img=pg.locator('.hero-slide.is-active img')
        pg.wait_for_function("""()=>{const i=document.querySelector('.hero-slide.is-active img');return i&&i.complete&&i.naturalWidth>0}""")
        assert (img.locator('..').get_attribute('data-slide') or img.get_attribute('src'))!=i
        assert pg.locator('[data-hero-dot][aria-pressed="true"]').count()==1
        dots.nth(dots.count()-1).click();assert dots.nth(dots.count()-1).get_attribute('aria-pressed')=='true'
        pg.wait_for_function("""()=>{const i=document.querySelector('.hero-slide.is-active img');return i&&i.complete&&i.naturalWidth>0}""")
        before=pg.locator('.hero-slide.is-active img').get_attribute('src')
        pg.wait_for_timeout(700)
        assert before==pg.locator('.hero-slide.is-active img').get_attribute('src')
    test('photo carousel controls, deferred images and reduced-motion stability','index.html',hero)
    def stages(pg):
        toggles=pg.locator('[data-stage-toggle]');assert toggles.count()>=5
        toggles.nth(2).click();assert toggles.nth(2).get_attribute('aria-expanded')=='true'
        assert toggles.first.get_attribute('aria-expanded')=='false'
        toggles.nth(2).press('Enter');assert toggles.nth(2).get_attribute('aria-expanded')=='false'
    test('keyboard-accessible Ages & Stages accordion','index.html',stages)
    def tabs(pg):
        t=pg.locator('[data-studio-tab="kids"]');t.focus();pg.keyboard.press('ArrowRight')
        assert pg.locator('[data-studio-tab="before-after"]').get_attribute('aria-selected')=='true'
        assert pg.locator('[data-studio-pane="before-after"]').is_visible()
        pg.keyboard.press('End')
        assert pg.locator('[data-studio-tab="aligners"]').get_attribute('aria-selected')=='true'
        assert pg.locator('[data-studio-pane="aligners"]').is_visible()
        r=pg.locator('#v3-aligner-range');r.press('Home');v=pg.locator('#v3-aligner-label').inner_text()
        assert v and not re.search(r'Month [1-6]|[789][0-9]%|99%|SureSmile',v,re.I),v
        r.press('End');v2=pg.locator('#v3-aligner-label').inner_text()
        assert v2!=v and not re.search(r'Month [1-6]|[789][0-9]%|99%|SureSmile',v2,re.I),v2
        if engine=='chrome':scan(pg,'aligner studio active')
    test('studio tabs keyboard navigation and educational non-predictive aligner','index.html',tabs)
    def child(pg):
        assert pg.locator('#kid-cert-name').count()==0,'personal name collected by explorer'
        for x in pg.locator('[data-station]').all():x.click()
        one_of(pg.locator('#kids-stars-status').inner_text(),['4','four'])
        assert pg.locator('[data-kid-star].is-lit').count()==4
        with pg.expect_download(timeout=15000) as dl:click(pg,'#download-kid-cert')
        path=out/f'{engine}-smile-certificate.png';dl.value.save_as(str(path))
        assert path.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a')
        if engine=='chrome':scan(pg,'child studio complete')
    test('four kids explorer stations, privacy and real PNG download','index.html',child)
    def gallery(pg):
        if pg.locator('[data-studio-tab="before-after"]').count():click(pg,'[data-studio-tab="before-after"]')
        g=vis(pg,'[data-ba-gallery]')
        g.locator('[data-ba-case="case2"]').click()
        check_text(g.locator('[data-ba-caption]'),'Maryland')
        pg.wait_for_function("""()=>{let g=document.querySelector('[data-ba-gallery]');let i=g.querySelector('[data-ba-before-img]');return i.complete&&i.naturalWidth>0&&i.src.includes('case2')}""")
        g.locator('[data-ba-range]').press('Home');assert g.locator('[data-ba-range]').input_value()=='0'
        g.locator('[data-ba-range]').press('End');assert g.locator('[data-ba-range]').input_value()=='100'
        g.locator('[data-ba-bridge-toggle]').click();assert g.locator('[data-ba-bridge-box]').is_visible()
        pg.wait_for_function("""()=>{let i=document.querySelector('[data-ba-bridge-box] img');return i.complete&&i.naturalWidth>0}""")
        if engine=='chrome':scan(pg,'gallery bridge '+('home' if 'index' in pg.url else 'services'))
        g.locator('[data-ba-case="case1"]').click()
        assert not g.locator('[data-ba-bridge-box]').is_visible()
    test('homepage case comparison and bridge image','index.html',gallery)
    test('services case comparison and bridge image','services.html',gallery)
    def finance(pg):
        inp=pg.locator('[data-ins-search]');inp.fill('Aetna')
        check_text(pg.locator('[data-ins-list]'),'Aetna')
        inp.fill('zz_not_a_listed_plan');one_of(pg.locator('[data-ins-status]').inner_text(),['no match','no listed','no results','not listed','no carriers','contact','not found','call'])
        inp.fill('')
        root=pg.locator('[data-membership-calc]')
        root.locator('[data-tier="adult"]').click();before=root.locator('[data-annual-price]').inner_text();root.locator('[data-member-plus]').click()
        after=root.locator('[data-annual-price]').inner_text()
        price=lambda x:int(re.sub(r'[^0-9]','',x.split('/')[0]))
        assert price(after)-price(before)==399,(before,after)
        root.locator('[data-tier="child"]').click();child=root.locator('[data-annual-price]').inner_text()
        root.locator('[data-tier="perio"]').click();perio=root.locator('[data-annual-price]').inner_text()
        assert price(child)==price(perio) and price(perio)%299==0,(child,perio)
        assert 'Est.' not in root.locator('[data-annual-save]').inner_text()
    test('insurance search and separate exact annual membership pricing','index.html',finance)
    test('standalone patient financial tools','new-patients.html',finance)
    def team(pg):
        cnt=pg.locator('[data-team-index]');before=cnt.inner_text();click(pg,'[data-team-next]');assert before!=cnt.inner_text()
        pg.wait_for_function("""()=>{const i=document.querySelector('[data-team-photo]');return i.complete&&i.naturalWidth>0}""")
        one_of(pg.locator('[data-team-slider]').inner_text(),['concept','illustrative','roles','illustration'])
        click(pg,'[data-team-prev]');assert before==cnt.inner_text()
    test('team carousel and transparent role imagery','index.html',team)
    def concierge(pg):
        if pg.locator('#concierge-fab').is_visible():click(pg,'#concierge-fab')
        else:
            click(pg,'[data-mobile-open]');click(pg,'#mobile-drawer [data-open-concierge]')
        panel=pg.locator('#concierge-panel');assert panel.is_visible()
        if engine=='chrome':scan(pg,'concierge English open')
        inp=pg.locator('#concierge-input');log=pg.locator('#concierge-log')
        def query(q,wants):
            inp.fill(q);panel.locator('button[type=submit]').click()
            one_of(log.locator('.concierge-msg--bot').last.inner_text(),wants)
            assert q not in log.inner_text(),'raw query mirrored to transcript'
            assert not inp.input_value(),'query not cleared'
        query('I cannot breathe and want an implant appointment',['911','9-1-1'])
        assert log.locator('.concierge-msg--bot').last.locator('button').count()==0
        query('Emergency implant tooth pain and insurance',['770-251-8767'])
        panel.locator('[data-concierge-lang="ko"]').click()
        assert panel.get_attribute('lang')=='ko' or log.get_attribute('lang')=='ko' or log.locator('.concierge-msg--bot').last.get_attribute('lang')=='ko'
        if engine=='chrome':scan(pg,'concierge Korean open')
        query('숨을 쉴 수 없어요 예약',['911','9-1-1'])
        assert log.locator('.concierge-msg--bot').last.locator('button').count()==0
        query('응급 통증 보험',['770-251-8767'])
        query('한국어 진료 문의',['한국어','진'])
        assert pg.locator('#concierge-mic').count()==0
        pg.keyboard.press('Escape');panel.wait_for(state='hidden',timeout=4000)
    test('English and Korean urgent priority, local privacy and accessibility','index.html',concierge,True)
    def korean_booking(pg):
        form=pg.locator('[data-inline-booking]')
        assert form.locator('select[name=language]').input_value()=='Korean (한국어)'
        form.locator('button[type=submit]').click()
        r=pg.locator('[data-booking-receipt]:visible')
        check_text(r,'실제 예약은 이루어지지 않았으며 어떤 정보도 전송되지 않았습니다.')
        assert r.get_attribute('lang')=='ko'
    test('Korean booking deep link and localized sample receipt','book.html?lang=ko#booking-demo',korean_booking,True)
    def reduced_motion(pg):
        assert pg.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        click(pg,'[data-open-booking]');pg.keyboard.press('Escape')
    test('reduced-motion booking keyboard interaction','services.html',reduced_motion)
    # JS-disabled safety: no personal entry, no native form submission fallback.
    ctx=b.new_context(java_script_enabled=False,viewport={'width':375,'height':812})
    pg=ctx.new_page()
    row={'engine':engine,'test':'safe without scripting','pass':False}
    try:
        goto(pg,'book.html');form=pg.locator('[data-inline-booking]')
        assert form.get_attribute('method')=='dialog'
        assert form.locator('button[type=submit]').is_disabled()
        for field in form.locator('[data-demo-contact]').all():assert field.get_attribute('readonly') is not None
        row['pass']=True
    except Exception as e:row['error']=str(e)[:1200]
    results['flows'].append(row);logrow('FLOW',row);ctx.close()
    if transmissions:print('BLOCKED TRANSMISSIONS',transmissions,flush=True)
    for c in ctxs.values():c.close()

def browser_test(pw):
    for name in args.engines.split(','):
        print('ENGINE',name,flush=True)
        try:
            if name in ('chrome','edge'):b=pw.chromium.launch(channel='chrome' if name=='chrome' else 'msedge',headless=True)
            else:b=getattr(pw,name).launch(headless=True)
            results['engines'][name]={'version':b.version,'status':'tested'}
            if not args.flows_only:
                widths=[(1440,900),(375,812)]+([(900,900),(768,900),(320,812)] if name in ('chrome','chromium') else [])
                for w,h in widths:
                    ctx=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=w<700)
                    for file in PAGES:
                        pg=ctx.new_page()
                        errors,failed,external=track(pg)
                        row={'engine':name,'file':file,'width':w,'pass':False}
                        try:
                            goto(pg,file)
                            # Eager/deferred media: verify only images with populated sources in their current state.
                            row.update(pg.evaluate("""()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,h1:document.querySelectorAll('h1').length,broken:[...document.images].filter(x=>x.getAttribute('src')&&x.complete&&!x.naturalWidth).map(x=>x.src),notice:/design preview|concept preview|appointment demonstration|demonstration only/i.test(document.body.innerText),robots:document.querySelector('meta[name=robots]')?.content||'',deadAnchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.getAttribute('href')!=='#'&&!document.getElementById(a.hash.slice(1))).map(a=>a.getAttribute('href'))})"""))
                            row.update(errors=errors,failed=failed,external=external)
                            row['pass']=row['scroll']<=w and row['h1']==1 and not row['broken'] and not errors and not failed and not external and row['notice'] and 'noindex' in row['robots'] and not row['deadAnchors']
                            if name in ('chrome','chromium'):
                                pg.screenshot(path=str(out/f'{name}-{file}-{w}.png'))
                                if w in (1440,375):scan(pg,f'{file}@{w}')
                        except Exception as e:row['error']=str(e)[:650]
                        logrow('LAYOUT',row);results['layouts'].append(row);pg.close()
                    ctx.close()
            flow_suite(b,name);b.close()
        except Exception as e:
            results['engines'][name]={'status':'error','error':str(e)[:1000]};print('ENGINE ERROR',name,e,flush=True)
        dump()

def performance(pw):
    # Exactly the audit's throttle: 1.6 Mb/s down, .75 Mb/s up, 150 ms RTT; no CPU throttle or cache.
    try:b=pw.chromium.launch(channel='chrome',headless=True)
    except Exception:b=pw.chromium.launch(headless=True)
    for file in PAGES:
        measurements=[]
        target_runs=args.runs if file=='index.html' else args.other_runs
        for run in range(target_runs):
            ctx=b.new_context(viewport={'width':375,'height':812},device_scale_factor=1,has_touch=True,reduced_motion='reduce')
            pg=ctx.new_page();pg.add_init_script("""(()=>{window.__qaPerf={lcp:0,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__qaPerf.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});let session=0,first=0,last=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){if(last&&e.startTime-last<1000&&e.startTime-first<5000)session+=e.value;else{session=e.value;first=e.startTime}last=e.startTime;window.__qaPerf.cls=Math.max(window.__qaPerf.cls,session)}}).observe({type:'layout-shift',buffered:true})}catch(e){}})()""")
            cdp=ctx.new_cdp_session(pg)
            cdp.send('Network.enable');cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
            cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1600000/8,'uploadThroughput':750000/8,'connectionType':'cellular3g'})
            r={'run':run+1}
            try:
                pg.goto(BASE+file,wait_until='load',timeout=60000)
                pg.wait_for_timeout(600)
                r.update(pg.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0],e=performance.getEntriesByType('resource');return{load_ms:Math.round(n.loadEventEnd),dom_ms:Math.round(n.domContentLoadedEventEnd),lcp_ms:Math.round(window.__qaPerf.lcp),cls:window.__qaPerf.cls,resource_bytes:e.reduce((t,x)=>t+x.encodedBodySize,0),decoded_bytes:e.reduce((t,x)=>t+x.decodedBodySize,0),transfer_bytes:e.reduce((t,x)=>t+x.transferSize,0),image_bytes:e.filter(x=>x.initiatorType==='img').reduce((t,x)=>t+x.encodedBodySize,0),requests:e.length,resources:e.map(x=>({url:x.name,bytes:x.encodedBodySize,ms:Math.round(x.duration)}))}}"""))
            except Exception as e:r['error']=str(e)[:800]
            measurements.append(r);logrow('PERF '+file,{k:v for k,v in r.items() if k!='resources'})
            ctx.close()
        good=[m for m in measurements if 'error' not in m]
        medians={k:statistics.median([m[k] for m in good]) for k in ('load_ms','dom_ms','lcp_ms','cls','resource_bytes','decoded_bytes','transfer_bytes','image_bytes','requests')} if good else {}
        row={'file':file,'runs':measurements,'median':medians,'pass':len(good)==target_runs and 0<medians.get('lcp_ms',0)<=2500 and medians.get('cls',1)<=0.1}
        results['performance'].append(row);logrow('PERF MEDIAN '+file,{'median':medians,'pass':row['pass']});dump()
    b.close()

try:
    with sync_playwright() as pw:
        if args.mode in ('browser','all'):browser_test(pw)
        if args.mode in ('performance','all'):performance(pw)
finally:
    if server:server.shutdown()
    dump()
print('ACCEPTANCE',json.dumps(summary()),flush=True)
sys.exit(0 if summary()['passed'] else 1)
