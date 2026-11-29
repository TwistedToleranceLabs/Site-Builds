"""V2 concept acceptance: real-browser layout, axe, interaction and no-data checks."""
from pathlib import Path
import argparse,threading,functools,http.server,json,time
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--url',default='')
parser.add_argument('--output',required=True,type=Path)
parser.add_argument('--axe',required=True,type=Path)
parser.add_argument('--engines',default='chrome,edge,firefox,webkit')
parser.add_argument('--root',default=None,type=Path)
parser.add_argument('--flows-only',action='store_true')
args=parser.parse_args();out=args.output;out.mkdir(parents=True,exist_ok=True)
ROOT=args.root or Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=None
if args.url:BASE=args.url.rstrip('/')+'/'
else:
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start();BASE=f'http://127.0.0.1:{server.server_port}/'
AXE=args.axe.read_text(encoding='utf-8')
PAGES=['index.html','services.html','team.html','new-patients.html','book.html']
results={'engines':{},'layouts':[],'flows':[],'accessibility':[]}
def dump():(out/'browser.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf-8')
def scan(pg,state):
    pg.add_script_tag(content=AXE)
    violations=pg.evaluate("""async()=>{let r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html.slice(0,250)}))}))}""")
    results['accessibility'].append({'state':state,'violations':violations})
    print('AXE',state,[(v['id'],len(v['nodes'])) for v in violations],flush=True)
def goto(pg,file):
    pg.goto(BASE+file,wait_until='load',timeout=30000)
    pg.wait_for_timeout(150)
def vis(pg,selector):return pg.locator(selector+':visible').first
def click(pg,selector):vis(pg,selector).click(timeout=8000)
def check_text(loc,expected):
    assert expected.lower() in loc.inner_text(timeout=6000).lower(),(expected,loc.inner_text()[:300])
def flow_suite(b,engine):
    ctxs={};posts=[]
    def context(mobile):
        if mobile not in ctxs:
            c=b.new_context(viewport={'width':375,'height':812} if mobile else {'width':1440,'height':900},reduced_motion='reduce',has_touch=mobile,accept_downloads=True)
            c.on('request',lambda r:posts.append([r.method,r.url]) if r.method not in ('GET','HEAD','OPTIONS') else None)
            c.route('**/*',lambda r:r.abort() if r.request.method not in ('GET','HEAD','OPTIONS') else r.continue_())
            ctxs[mobile]=c
        return ctxs[mobile]
    def test(name,file,fn,mobile=False):
        pg=context(mobile).new_page();row={'engine':engine,'test':name,'pass':False}
        pg.set_default_timeout(8000)
        try:
            goto(pg,file);fn(pg)
            assert not posts,posts
            row['pass']=True
        except Exception as e:row['error']=str(e)[:900]
        print('FLOW',json.dumps(row,ensure_ascii=False),flush=True);results['flows'].append(row);pg.close()
    def modal(pg):
        click(pg,'[data-open-booking]');m=pg.locator('#booking-modal');assert m.is_visible()
        if engine=='chrome':scan(pg,'mobile booking modal')
        assert pg.locator('main').evaluate('(el)=>el.inert'), 'background not inert'
        # Select emergency first: the prompt must route to the office instead of promising urgent slots.
        m.locator('label:has(input[value*="Emergency"])').click()
        u=m.locator('[data-booking-urgent]')
        assert u.is_visible();assert u.locator('a[href^="tel:"]').count()>=1
        m.locator('label:has(input[value*="Restorative"])').click()
        m.locator('[data-step-next]').click()
        contacts=m.locator('[data-demo-contact]');assert contacts.count()==3
        assert all(x.get_attribute('readonly') is not None and x.input_value() for x in contacts.all())
        contacts.first.evaluate("(el)=>{el.value='Synthetic tamper test'}")
        m.locator('button[type=submit]').click();assert m.locator('[data-sample-guard]').is_visible()
        m.locator('[data-restore-sample]').click();m.locator('button[type=submit]').click()
        receipt=m.locator('[data-booking-receipt]');assert receipt.is_visible()
        check_text(receipt,'Your request preview is ready');check_text(receipt,'No appointment has been scheduled');check_text(receipt,'DEMO')
        if engine=='chrome':scan(pg,'mobile booking receipt');pg.screenshot(path=str(out/'receipt-mobile.png'))
        m.locator('[data-edit-request]').click();assert m.locator('[data-step-pane="1"]').is_visible() or m.locator('[data-step-pane="2"]').is_visible()
        pg.keyboard.press('Escape');m.wait_for(state='hidden',timeout=4000)
        assert not pg.locator('main').evaluate('(el)=>el.inert')
    test('safe modal, urgent path, tamper guard, edit & Escape','index.html',modal,True)
    def inline(pg):
        form=pg.locator('[data-inline-booking]');assert form.get_attribute('method')=='dialog'
        contacts=form.locator('[data-demo-contact]');assert contacts.count()==3
        assert all(x.get_attribute('readonly') is not None for x in contacts.all())
        form.locator('select[name=visitType]').select_option(value='Clear Aligners / Braces')
        form.locator('button[type=submit]').click()
        r=pg.locator('[data-booking-receipt]:visible');assert r.count()==1
        check_text(r,'No appointment has been scheduled');check_text(r,'DEMO')
        assert '?' not in pg.url
        r.locator('[data-edit-request]').click();assert form.is_visible()
        if engine=='chrome':scan(pg,'inline booking form edited')
    test('standalone booking preview, no POST or GET data','book.html',inline)
    def drawer(pg):
        click(pg,'[data-mobile-open]');d=pg.locator('#mobile-drawer');assert d.is_visible()
        assert d.evaluate("(el)=>el.contains(document.activeElement)")
        assert pg.locator('main').evaluate('(el)=>el.inert')
        if engine=='chrome':scan(pg,'mobile menu open')
        pg.keyboard.press('Escape');d.wait_for(state='hidden',timeout=4000)
        assert pg.locator('[data-mobile-open]').evaluate('(el)=>document.activeElement===el')
    test('mobile drawer focus, inert background and Escape','index.html',drawer,True)
    def tech(pg):
        click(pg,'[data-tech-mode="scanner"]');assert pg.locator('[data-tech-mode="scanner"]').get_attribute('aria-pressed')=='true'
        pg.locator('#aligner-progress').press('Home')
        label=pg.locator('#aligner-month-label').inner_text()
        assert label and 'Month' not in label
        click(pg,'[data-tech-mode="glo"]');check_text(pg.locator('#tech-hud-badge'),'GLO')
    test('homepage zero-WebGL learning studio','index.html',tech)
    test('repaired Services learning studio','services.html',tech)
    def insurance(pg):
        inp=pg.locator('#insurer-search');inp.fill('Aetna')
        check_text(pg.locator('#insurer-list'),'Aetna');check_text(pg.locator('#insurer-status'),'listed')
        inp.fill('zz_not_a_listed_plan');check_text(pg.locator('#insurer-status'),'no')
        assert pg.locator('#insurer-list').get_attribute('tabindex')=='0'
        inp.fill('')
        total=pg.locator('[data-calc-total]');before=total.inner_text()
        pg.locator('[data-plan="adult"][data-step="1"]').click();assert before!=total.inner_text()
        assert '1,795' in total.inner_text(),total.inner_text()
    test('insurance filter and verified membership totals','index.html',insurance)
    def gallery(pg):
        g=pg.locator('[data-ba-gallery]').first
        g.locator('[data-ba-case="case2"]').click();check_text(g.locator('[data-ba-title]'),'Maryland')
        assert 'case2' in g.locator('[data-ba-before-img]').get_attribute('src')
        g.locator('[data-ba-range]').press('Home')
        g.locator('[data-ba-bridge-btn]').click();assert g.locator('[data-ba-bridge-img]').is_visible()
    test('before-after comparison and bridge detail','services.html',gallery)
    def child(pg):
        for x in pg.locator('[data-smile-index]').all():x.click()
        check_text(pg.locator('[data-kid-count]'),'5 of 5')
        with pg.expect_download(timeout=12000) as dl:click(pg,'[data-kid-cert-btn]')
        download=dl.value;path=out/f'{engine}-certificate.png';download.save_as(str(path))
        assert path.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a')
    test('child education and actual certificate download','index.html',child)
    def team(pg):
        counter=pg.locator('[data-team-counter]');before=counter.inner_text()
        click(pg,'[data-team-next]');assert before!=counter.inner_text()
        assert 'concept' in pg.locator('#team-showcase').inner_text().lower() or 'illustrative' in pg.locator('#team-showcase').inner_text().lower()
    test('team slider and illustrative-role disclosure','index.html',team)
    def concierge(pg):
        pg.evaluate('window.scrollTo(0,850)');pg.wait_for_timeout(150)
        click(pg,'#concierge-fab')
        panel=pg.locator('#concierge-panel');assert panel.is_visible()
        if engine=='chrome':scan(pg,'concierge open')
        inp=pg.locator('#concierge-input');inp.fill('Emergency implant pain and insurance')
        panel.locator('button[type=submit]').click()
        log=pg.locator('#concierge-log');check_text(log,'770-251-8767')
        assert 'Emergency implant pain and insurance' not in log.inner_text()
        panel.locator('[data-concierge-lang="ko"]').click();inp.fill('응급 통증 보험')
        panel.locator('button[type=submit]').click()
        check_text(log,'770-251-8767');assert '응급 통증 보험' not in log.inner_text()
        click(pg,'#concierge-close')
    test('urgent-first English/Korean concierge, no user echo','index.html',concierge)
    if engine=='chrome':
        def parent(pg):
            pg.get_by_role('button',name='Request visit: Children’s visit').click()
            assert pg.locator('#booking-modal input[name=visitType]:checked').input_value()=="Children's Visit"
            pg.keyboard.press('Escape')
        test('modeled journey: parent to child visit','index.html',parent)
        def senior(pg):
            pg.locator('.patient-actions a[href="new-patients.html#insurance"]').click()
            pg.locator('#insurer-search').fill('Medicare')
            check_text(pg.locator('#insurer-list'),'Medicare')
        test('modeled journey: senior to insurance and payment','index.html',senior)
        def anxious(pg):
            a=pg.locator('.patient-actions a[href^="tel:"]');assert a.is_visible() and '7702518767' in a.get_attribute('href')
            click(pg,'.patient-actions [data-open-concierge]');pg.locator('#concierge-input').fill('tooth pain and insurance')
            pg.locator('#concierge-form button[type=submit]').click();check_text(pg.locator('#concierge-log'),'770-251-8767')
        test('modeled journey: anxious or urgent patient','index.html',anxious,True)
        def cosmetic(pg):
            pg.locator('button.service-top-action[data-service="Cosmetic / Veneers"]').click()
            assert pg.locator('#booking-modal input[name=visitType]:checked').input_value()=='Cosmetic / Veneers'
        test('modeled journey: cosmetic option to correct request','index.html',cosmetic)
        def korean(pg):
            click(pg,'[data-mobile-open]');pg.locator('#mobile-drawer a[href="new-patients.html#korean-care"]').click()
            assert pg.locator('#korean-care').is_visible()
            assert pg.locator('#korean-care a[href*="Korean"]').count()>0 or '한국어' in pg.locator('#korean-care').inner_text()
        test('modeled journey: Korean-speaking patient','index.html',korean,True)
        def owner(pg):
            n=pg.locator('.preview-notice');check_text(n,'design preview')
            assert n.locator('a[href^="https://www.oakhillfamilydmd.com"]').count()>0
            assert pg.locator('[data-inline-booking] textarea').count()==0
            assert all(x.get_attribute('readonly') is not None for x in pg.locator('[data-demo-contact]').all())
        test('modeled journey: owner and concept boundaries','book.html',owner)
        ctx=b.new_context(viewport={'width':1440,'height':900},reduced_motion='no-preference')
        pg=ctx.new_page();errors=[];external=[]
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.on('request',lambda r:external.append(r.url) if 'cdn.jsdelivr.net' in r.url or 'fonts.googleapis.com' in r.url else None)
        row={'engine':engine,'test':'native motion, reduced dependency and core interaction','pass':False}
        try:
            goto(pg,'index.html');pg.wait_for_timeout(1800);pg.evaluate('window.scrollTo(0,980)');pg.wait_for_timeout(300)
            click(pg,'header [data-open-booking]');assert pg.locator('#booking-modal').is_visible()
            pg.keyboard.press('Escape');assert not errors and not external,(errors,external)
            row['pass']=True
        except Exception as e:row['error']=str(e)[:900]
        results['flows'].append(row);print('FLOW',json.dumps(row),flush=True);ctx.close()
    for c in ctxs.values():c.close()
with sync_playwright() as pw:
    for name in args.engines.split(','):
        print('ENGINE',name,flush=True)
        try:
            b=(pw.chromium.launch(channel='chrome' if name=='chrome' else 'msedge',headless=True) if name in ('chrome','edge') else getattr(pw,name).launch(headless=True))
            results['engines'][name]={'version':b.version,'status':'tested'}
            if not args.flows_only:
                widths=[(1440,900),(375,812)]+([(900,900),(320,812)] if name=='chrome' else [])
                for w,h in widths:
                    ctx=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=w<700)
                    for file in PAGES:
                        pg=ctx.new_page();err=[];failed=[]
                        pg.on('pageerror',lambda e:err.append(str(e)[:350]))
                        pg.on('requestfailed',lambda r:failed.append([r.url,r.failure]))
                        row={'engine':name,'file':file,'width':w,'pass':False}
                        try:
                            goto(pg,file)
                            row.update(pg.evaluate("""()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,h1:document.querySelectorAll('h1').length,broken:[...document.images].filter(x=>x.complete&&!x.naturalWidth).map(x=>x.src),notice:document.body.innerText.includes('Design preview')||document.body.innerText.includes('DESIGN PREVIEW')||document.body.innerText.includes('Design Preview')})"""))
                            row.update(errors=err,failed=failed)
                            row['pass']=row['scroll']<=w and row['h1']==1 and not row['broken'] and not err and not failed and row['notice']
                            if name=='chrome' and w in (1440,375):
                                scan(pg,f'{file}@{w}');pg.screenshot(path=str(out/f'{name}-{file}-{w}.png'))
                        except Exception as e:row['error']=str(e)[:450]
                        print('LAYOUT',json.dumps(row,ensure_ascii=False),flush=True);results['layouts'].append(row);pg.close()
                    ctx.close()
            flow_suite(b,name);b.close()
        except Exception as e:results['engines'][name]={'status':'error','error':str(e)[:600]};print('ENGINE ERROR',name,e,flush=True)
        dump()
if server:server.shutdown()
assert all(r['pass'] for r in results['layouts']+results['flows']),'Layout or flow failed; inspect JSON'
assert all(not r['violations'] for r in results['accessibility']),'Axe findings; inspect JSON'
assert all(r['status']=='tested' for r in results['engines'].values())
print('ACCEPTANCE PASS',len(results['layouts']),len(results['flows']),len(results['accessibility']),flush=True)
