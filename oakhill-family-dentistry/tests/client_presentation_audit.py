import pathlib,tempfile,sys,json,time,threading,functools,http.server,argparse
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait,Select
sys.stdout.reconfigure(encoding='utf-8',errors='replace')
parser=argparse.ArgumentParser();parser.add_argument('--url',default='');parser.add_argument('--output',required=True);args=parser.parse_args()
p=pathlib.Path(__file__).resolve().parent.parent;qa=pathlib.Path(args.output);qa.mkdir(parents=True,exist_ok=True)
downloads=qa/'downloads';downloads.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
http=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(p)))
threading.Thread(target=http.serve_forever,daemon=True).start();base=args.url.rstrip('/')+'/' if args.url else f'http://127.0.0.1:{http.server_port}/'
opt=Options();opt.add_argument('--headless=new');opt.add_argument('--window-size=1440,900');opt.add_experimental_option('prefs',{'download.default_directory':str(downloads.resolve()),'download.prompt_for_download':False});opt.set_capability('goog:loggingPrefs',{'browser':'ALL','performance':'ALL'})
d=webdriver.Chrome(options=opt);d.set_page_load_timeout(25)
d.execute_cdp_cmd('Network.enable',{});d.execute_cdp_cmd('Network.setBlockedURLs',{'urls':['*lambda-url.us-east-2.on.aws/*']})
results={'layouts':[],'interactions':[]}
def visit(page,w,h,reduced=False):
 d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':w,'height':h,'deviceScaleFactor':1,'mobile':w<768})
 d.execute_cdp_cmd('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'reduce' if reduced else 'no-preference'}]})
 d.get(base+page);WebDriverWait(d,12).until(lambda x:x.execute_script('return document.readyState')=='complete');time.sleep(.35)
def E(css):return d.find_element(By.CSS_SELECTOR,css)
def js_click(css): d.execute_script('arguments[0].click()',E(css))
def click(css):e=E(css);d.execute_script('arguments[0].scrollIntoView({block:"center"})',e);e.click()
def rec(case,fn):
 try:res=fn();row={'case':case,'pass':bool(res.pop('pass',True)),'result':res}
 except Exception as e:row={'case':case,'pass':False,'error':str(e)[:300]}
 results['interactions'].append(row);print('TEST',json.dumps(row,ensure_ascii=False),flush=True)
try:
 for w,h in [(1440,900),(900,900),(375,812),(320,700)]:
  for page in ['index.html','services.html','team.html','new-patients.html','book.html']:
   try:
    visit(page,w,h)
    row=d.execute_script('''return {viewport:innerWidth,doc:document.documentElement.scrollWidth,broken:[...document.images].filter(x=>x.complete&&x.naturalWidth===0).map(x=>x.src),hiddenDock:[...document.querySelectorAll(".quick-dock")].every(x=>x.inert),headerHeight:document.querySelector(".site-header").getBoundingClientRect().height,noteTop:document.querySelector(".preview-note").getBoundingClientRect().top,fieldCount:document.querySelectorAll("[data-demo-contact][readonly]").length}''')
    row.update(page=page,width=w,errors=[x['message'][:250] for x in d.get_log('browser') if x['level']=='SEVERE' and 'favicon' not in x['message']][:5])
    row['pass']=row['doc']<=row['viewport'] and not row['broken'] and row['hiddenDock'] and not row['errors'] and row['noteTop']>=row['headerHeight']-1
    if w in (1440,375):d.save_screenshot(str(qa/f'{page}-{w}.png'))
   except Exception as ex:row={'page':page,'width':w,'pass':False,'error':str(ex)[:250]}
   results['layouts'].append(row);print('LAYOUT',json.dumps(row,ensure_ascii=False),flush=True)
 visit('index.html',1440,900,True)
 def restorative():
  js_click('[data-pillar-tab="restorative"]');E('[data-ce-cta]').click();time.sleep(.15)
  val=d.execute_script('return document.querySelector("#booking-modal input[name=visitType]:checked")?.value')
  focus=d.execute_script('return document.activeElement.matches("input[name=visitType]:checked")')
  js_click('#modal-close')
  restored=d.execute_script('return document.activeElement.matches("[data-ce-cta]")')
  return {'selected':val,'focusOnOpen':focus,'focusRestored':restored,'pass':val=='Restorative / Crown / Filling' and focus and restored}
 rec('restorative preset, modal focus and restore',restorative)
 def children():
  for e in d.find_elements(By.CSS_SELECTOR,'[data-smile-index]'):d.execute_script('arguments[0].click()',e)
  text=E('[data-kid-count]').text
  return {'text':text,'pass':'5 of 5 challenges completed' in text.lower()}
 rec('child activity',children)
 def certificate():
  before=set(downloads.glob('*.png'))
  name=E('#kid-cert-name');name.send_keys('Maya')
  click('[data-kid-cert-btn]')
  WebDriverWait(d,10).until(lambda _: E('[data-cert-preview]').get_attribute('src').startswith('data:image/png'))
  png=WebDriverWait(d,12).until(lambda _: next(iter(set(downloads.glob('*.png'))-before),None))
  from struct import unpack
  raw=png.read_bytes()
  w,h=unpack('>II',raw[16:24])
  return {'validPNG':raw[:8]==bytes.fromhex('89504e470d0a1a0a'),'dimensions':[w,h],'download':png.name,'pass':raw[:8]==bytes.fromhex('89504e470d0a1a0a') and w>=800 and h>=500}
 rec('download actual child activity certificate',certificate)
 def insurance():
  e=E('#insurer-search');e.send_keys('Aetna')
  return {'text':E('#insurer-status').text,'pass':'listed match' in E('#insurer-status').text and 'verified' not in E('#insurer-status').text}
 rec('insurance directory wording and filter',insurance)
 def membership():
  before=E('[data-calc-total]').text;js_click('[data-plan="adult"][data-step="1"]')
  after=E('[data-calc-total]').text
  return {'before':before,'after':after,'benefits':E('[data-calc-savings]').text,'pass':'1,795' in after and 'Confirm' in E('[data-calc-savings]').text}
 rec('membership pricing',membership)
 def gallery():
  js_click('[data-ba-case="case2"]');js_click('[data-ba-bridge-btn]')
  return {'case':E('[data-ba-title]').text,'pass':E('[data-ba-bridge-img]').is_displayed()}
 rec('gallery retained',gallery)
 def concierge():
  d.execute_script('window.scrollTo(0,600)');time.sleep(.15);js_click('#concierge-fab')
  q=E('#concierge-input');q.send_keys('My child has severe tooth pain and needs emergency help');js_click('#concierge-form button[type=submit]')
  en=E('#concierge-log').text
  q.send_keys('아이가 심한 치아 통증이 있어요');js_click('#concierge-form button[type=submit]')
  ko=E('#concierge-log').text
  js_click('#concierge-close')
  return {'enUrgent':'urgent dental' in en.lower(),'koUrgent':'응급 상황' in ko,'noUserEcho':'My child' not in en,'pass':'urgent dental' in en.lower() and '응급 상황' in ko and 'My child' not in en}
 rec('urgent-first English and Korean concierge',concierge)
 def tech():
  js_click('[data-tech-mode="glo"]');badge=E('#tech-hud-badge').text
  return {'badge':badge,'pass':'GLO' in badge}
 rec('reduced-motion technology mode switching',tech)
 def demo():
  visit('book.html',375,812,True)
  form=E('[data-booking-form]');submit=form.find_element(By.CSS_SELECTOR,'button[type=submit]')
  assert all(e.get_attribute("value") for e in form.find_elements(By.CSS_SELECTOR,"[data-demo-contact]"))
  d.execute_script('arguments[0].value="bad";',form.find_element(By.CSS_SELECTOR,'[name=fullName]'))
  d.execute_script('arguments[0].click()',submit);box=E('[data-form-confirm]');first=box.text
  box.find_element(By.CSS_SELECTOR,'button').click()
  Select(form.find_element(By.CSS_SELECTOR,'[name=preferredTime]')).select_by_visible_text('Afternoon')
  d.get_log("performance")
  click('[data-booking-form] button[type=submit]');success=box.text
  ref=box.find_element(By.CSS_SELECTOR,'.receipt-ref strong').text
  focus=d.execute_script('return document.activeElement.matches("[data-form-confirm]")')
  d.save_screenshot(str(qa/'booking-receipt-mobile.png'))
  box.find_element(By.CSS_SELECTOR,'button').click();click('[data-booking-form] button[type=submit]');repeat=box.find_element(By.CSS_SELECTOR,'.receipt-ref strong').text
  logs=[json.loads(x['message'])['message'] for x in d.get_log("performance")]
  reqs=[x['params']['request'] for x in logs if x.get('method')=='Network.requestWillBeSent']
  transmitted=[x.get('url','') for x in reqs if x.get('method')=='POST' or any(v in x.get('url','') for v in ['lambda-url','preview%40example','770-555-0100','Sample%20Patient'])]
  return {'guard':first,'success':success,'idempotent':ref==repeat,'focused':focus,'unexpectedRequests':transmitted,'pass':'Restore the sample contact details' in first and 'Your request preview is ready' in success and 'No appointment has been scheduled' in success and 'Afternoon' in success and ref==repeat and focus and not transmitted}
 rec('pre-filled booking, tamper guard, receipt and edit',demo)
 def urgent():
  visit('book.html',375,812,True)
  js_click('input[name=visitType][value="Emergency / Tooth Pain"]')
  guidance=E('[data-urgent-guidance]')
  return {'visible':guidance.is_displayed(),'link':guidance.find_element(By.CSS_SELECTOR,'a').get_attribute('href'),'pass':guidance.is_displayed() and guidance.find_element(By.CSS_SELECTOR,'a').get_attribute('href')=='tel:7702518767'}
 rec('urgent request call-first guidance',urgent)
 def all_forms():
  counts=[]
  for page in ['index.html','services.html','team.html','new-patients.html','book.html']:
   visit(page,1440,900,True)
   forms=d.find_elements(By.CSS_SELECTOR,'[data-booking-form]')
   for form in forms:
    if form.find_element(By.XPATH,'..').get_attribute('class')=='modal-panel':
     click('[data-open-booking]')
    assert form.is_displayed()
    assert all(x.get_attribute('readonly') and x.get_attribute('value') for x in form.find_elements(By.CSS_SELECTOR,'[data-demo-contact]'))
    Select(form.find_element(By.CSS_SELECTOR,'[name=preferredTime]')).select_by_visible_text('Morning')
    submit=form.find_element(By.CSS_SELECTOR,'button[type=submit]')
    d.execute_script('arguments[0].scrollIntoView({block:"center"})',submit);submit.click()
    box=form.find_element(By.XPATH,'..').find_element(By.CSS_SELECTOR,'[data-form-confirm]')
    assert 'Your request preview is ready' in box.text and 'Morning' in box.text and form.get_attribute('hidden')
    counts.append(page)
    if page=='index.html' and box.find_element(By.XPATH,'..').get_attribute('class')=='modal-panel':
     d.save_screenshot(str(qa/'booking-receipt-desktop.png'))
    if box.find_element(By.XPATH,'..').get_attribute('class')=='modal-panel':
     js_click('#modal-close')
     click('[data-open-booking]')
     assert form.is_displayed() and not box.is_displayed()
     js_click('#modal-close')
  return {'forms':counts,'pass':len(counts)==6}
 rec('all six forms and modal reopening',all_forms)
 def keyboard():
  visit('index.html',1440,900,True);click('[data-open-booking]')
  modal=E('#booking-modal');close=E('#modal-close')
  close.send_keys(Keys.SHIFT,Keys.TAB);time.sleep(.15)
  inside=d.execute_script('return document.getElementById("booking-modal").contains(document.activeElement)')
  d.find_element(By.TAG_NAME,'body').send_keys(Keys.ESCAPE)
  restored=d.execute_script('return document.activeElement.matches("[data-open-booking]")')
  return {'focusInside':inside,'restored':restored,'pass':inside and restored and modal.get_attribute('inert') is not None}
 rec('keyboard modal focus containment and escape',keyboard)
 def mobile_menu():
  visit('index.html',375,812,True);opener=E('[data-mobile-open]');opener.click();time.sleep(.1)
  state=d.execute_script('return [document.getElementById("mobile-nav").inert,document.activeElement.outerHTML.slice(0,120)]')
  d.find_element(By.TAG_NAME,'body').send_keys(Keys.ESCAPE)
  closed=d.execute_script('return document.getElementById("mobile-nav").inert')
  return {'onOpen':state,'closed':closed,'pass':not state[0] and closed}
 rec('mobile navigation open/escape',mobile_menu)
finally:
 d.quit();http.shutdown()
 (qa/'results.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf-8')
 print('QA results saved',qa,flush=True)

assert all(x['pass'] for x in results['layouts']+results['interactions'])
print('RELEASE QA',sum(x['pass'] for x in results['layouts']),len(results['layouts']),sum(x['pass'] for x in results['interactions']),len(results['interactions']),flush=True)
