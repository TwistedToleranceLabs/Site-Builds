"""Oak Hill V1 concept acceptance: actual browser engines, axe, and lab performance.
Run in a dedicated environment: pip install playwright==1.56.0; playwright install firefox webkit;
npm install --prefix <qa-tools> axe-core@4.10.3. Chrome and Edge must be installed.
Example: python tests/final_acceptance.py --url https://d3i4ib07ulepol.cloudfront.net/ --axe <axe.min.js> --output <dir>.
"""
import argparse,json,time,threading,http.server,functools,pathlib,sys,statistics
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8",errors="replace")
parser=argparse.ArgumentParser();parser.add_argument("--url",default="");parser.add_argument("--axe",required=True);parser.add_argument("--output",required=True);parser.add_argument("--mode",choices=["all","browser","performance"],default="all");parser.add_argument("--engines",default="chrome,edge,firefox,webkit");args=parser.parse_args()
ROOT=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(args.output);OUT.mkdir(parents=True,exist_ok=True)
PAGES=["index.html","services.html","team.html","new-patients.html","book.html"]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
class Server(http.server.ThreadingHTTPServer):
 def handle_error(self,*args):pass
server=Server(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=args.url.rstrip("/")+"/" if args.url else f"http://127.0.0.1:{server.server_port}/"
def dump(name,value):
 (OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2),encoding="utf-8")
def launch(p,engine):
 if engine in ("chrome","edge"):
  return p.chromium.launch(channel="chrome" if engine=="chrome" else "msedge",headless=True)
 return getattr(p,engine).launch(headless=True)
def page_events(page):
 errors=[];bad=[]
 page.on("pageerror",lambda e:errors.append(str(e)[:250]))
 page.on("response",lambda r:bad.append([r.status,r.url]) if r.status>=400 and r.url.startswith(BASE) else None)
 return errors,bad
def check_page(page,file,width,height):
 errors,bad=page_events(page)
 page.goto(BASE+file,wait_until="load",timeout=35000);page.wait_for_timeout(400)
 info=page.evaluate("""() => ({w:innerWidth,scrollWidth:document.documentElement.scrollWidth, h1:document.querySelectorAll('h1').length, broken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src')), logo:document.querySelector('.brand-name')?.getBoundingClientRect().width, note:document.querySelector('.preview-note')?.innerText})""")
 info.update(file=file,width=width,height=height,errors=errors,failed=bad)
 info["pass"]=info["scrollWidth"]<=info["w"]+1 and info["h1"]==1 and not info["broken"] and not errors and not bad
 return info
def axe_scan(page,label):
 page.add_script_tag(path=args.axe)
 r=page.evaluate("""async () => await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})""")
 violations=[]
 for rule in r["violations"]:
  violations.append({"id":rule["id"],"impact":rule["impact"],"help":rule["help"],"nodes":[{"target":n["target"],"failure":n.get("failureSummary",""),"html":n["html"][:440]} for n in rule["nodes"]]})
 return {"state":label,"violations":violations,"incomplete":[{"id":x["id"],"count":len(x["nodes"])} for x in r["incomplete"]],"pass_count":len(r["passes"])}
def test_flow(browser,engine):
 ctx=browser.new_context(viewport={"width":375,"height":812},reduced_motion="reduce",has_touch=True)
 ctx.set_default_timeout(10000);page=ctx.new_page();out=[]
 def record(name,fn):
  try:row={"engine":engine,"test":name,"pass":bool(fn())}
  except Exception as e:row={"engine":engine,"test":name,"pass":False,"error":str(e)[:260]}
  out.append(row);print("FLOW",json.dumps(row,ensure_ascii=False),flush=True)
 def booking():
  page.goto(BASE+"book.html",wait_until="load")
  fm=page.locator("[data-booking-form]")
  fm.locator("label.form-chip").filter(has_text="Urgent care").click()
  assert fm.locator("[data-urgent-guidance]").is_visible()
  fm.locator('select[name="preferredTime"]').select_option(label="Afternoon")
  fm.locator("button[type=submit]").click()
  receipt=page.locator("[data-form-confirm]")
  assert receipt.is_visible() and "Afternoon" in receipt.inner_text()
  token=receipt.locator(".receipt-ref strong").inner_text()
  receipt.get_by_role("button",name="Edit request").click()
  fm.locator("button[type=submit]").click()
  assert receipt.locator(".receipt-ref strong").inner_text()==token
  page.screenshot(path=str(OUT/f"{engine}-receipt-mobile.png"))
  return True
 record("appointment, urgent guidance, editable receipt",booking)
 def menu():
  page.goto(BASE+"index.html",wait_until="load");page.locator("[data-mobile-open]").click()
  assert page.locator("#mobile-nav").is_visible()
  page.keyboard.press("Escape");return page.locator("#mobile-nav").get_attribute("aria-hidden")=="true"
 record("mobile drawer and Escape",menu)
 def modal():
  page.locator("header [data-open-booking]").click()
  assert page.locator("#booking-modal").get_attribute("aria-hidden")=="false"
  page.keyboard.press("Escape");return page.locator("#booking-modal").get_attribute("aria-hidden")=="true"
 record("appointment modal and Escape",modal)
 def insurance():
  page.goto(BASE+"new-patients.html",wait_until="load")
  page.locator("#insurer-search").fill("Aetna")
  return "listed match" in page.locator("#insurer-status").inner_text().lower()
 record("insurance filter",insurance)
 def gallery():
  page.goto(BASE+"services.html",wait_until="load")
  page.locator('[data-ba-case="case2"]').click()
  page.locator("[data-ba-bridge-btn]").click()
  assert page.locator("[data-ba-bridge-img]").is_visible()
  page.locator("[data-ba-bridge-img]").scroll_into_view_if_needed()
  page.wait_for_function("() => [...document.querySelectorAll('[data-ba-before-img],[data-ba-after-img],[data-ba-bridge-img]')].every(i=>i.complete&&i.naturalWidth>0)",timeout=10000)
  assert "case2" in page.locator("[data-ba-before-img]").get_attribute("src")
  assert "case2" in page.locator("[data-ba-after-img]").get_attribute("src")
  page.locator('[data-ba-case="case1"]').click()
  page.wait_for_function("() => [...document.querySelectorAll('[data-ba-before-img],[data-ba-after-img]')].every(i=>i.complete&&i.naturalWidth>0)",timeout=10000)
  return not page.locator("[data-ba-bridge-img]").is_visible()
 record("case comparison",gallery)
 def tech():
  page.goto(BASE+"services.html",wait_until="load")
  page.locator('[data-tech-mode="glo"]').click()
  assert "GLO" in page.locator("#tech-hud-badge").inner_text()
  page.wait_for_function("() => !document.querySelector('.tech-loading')",timeout=15000)
  return "GLO" in page.locator("#tech-hud-badge").inner_text()
 record("deferred 3D education with mode switching",tech)
 ctx.close();return out
def review_journeys(browser):
 ctx=browser.new_context(viewport={"width":375,"height":812},reduced_motion="reduce",has_touch=True)
 ctx.set_default_timeout(10000);pg=ctx.new_page();rows=[]
 def test(name,fn):
  try:r={"journey":name,"pass":bool(fn())}
  except Exception as e:r={"journey":name,"pass":False,"error":str(e)[:250]}
  rows.append(r);print("JOURNEY",json.dumps(r,ensure_ascii=False),flush=True)
 def parent():
  pg.goto(BASE+"index.html")
  pg.locator("#kids-adventure").get_by_role("button",name="Book a Child's Visit").click()
  checked=pg.locator("#booking-modal input[name=visitType]:checked")
  return checked.get_attribute("value")=="Family Cleaning & Exam"
 test("parent: child-friendly education to relevant appointment",parent)
 def senior():
  pg.goto(BASE+"index.html");pg.get_by_role("link",name="Coverage and costs Explore payment options Insurance, membership and financing").click()
  pg.wait_for_url("**/new-patients.html#insurance")
  pg.locator("#insurer-search").fill("Medicare")
  return "listed match" in pg.locator("#insurer-status").inner_text().lower()
 test("senior/insured patient: coverage shortcut to insurance directory",senior)
 def anxious():
  pg.goto(BASE+"services.html");pg.get_by_role("button",name="Discuss an Urgent Visit").click()
  return pg.locator("#booking-modal [data-urgent-guidance]").is_visible() and pg.locator("#booking-modal [data-urgent-guidance] a").get_attribute("href")=="tel:7702518767"
 test("nervous or urgent patient: call-first path",anxious)
 def cosmetic():
  pg.goto(BASE+"services.html");pg.get_by_role("button",name="Request Whitening").click()
  return pg.locator("#booking-modal input[name=visitType]:checked").get_attribute("value")=="$449 GLO Whitening"
 test("cosmetic patient: treatment to correct request",cosmetic)
 def korean():
  pg.goto(BASE+"team.html");pg.locator("[data-mobile-open]").click()
  pg.locator("#mobile-nav a[lang=ko]").click()
  pg.wait_for_url("**/index.html#korean-care")
  return pg.locator("#korean-care a").count()>0
 test("Korean-speaking patient: mobile navigation to language support",korean)
 def owner():
  pg.goto(BASE+"book.html")
  return pg.locator(".preview-note").is_visible() and pg.locator("input[name=fullName]").get_attribute("readonly") is not None and "current practice" in pg.locator(".preview-note").inner_text().lower()
 test("practice owner: clear concept boundaries and safe sample data",owner)
 ctx.close()
 return rows

def run_browsers(p):
 results={"layouts":[],"flows":[],"accessibility":[],"engines":{},"journeys":[]}
 for name in args.engines.split(","):
  try:
   browser=launch(p,name);print("ENGINE",name,browser.version,flush=True)
   results["engines"][name]={"version":browser.version,"status":"tested"}
   for w,h in [(1440,900),(375,812)]+([(900,900),(320,700)] if name=="chrome" else []):
    ctx=browser.new_context(viewport={"width":w,"height":h},reduced_motion="reduce",has_touch=w<500)
    for file in PAGES:
     pg=ctx.new_page()
     try:
      row=check_page(pg,file,w,h);row["engine"]=name
      if name=="chrome" and w in (1440,375):
       state=axe_scan(pg,f"{file}@{w}");results["accessibility"].append(state)
       print("AXE",state["state"],[(x["id"],len(x["nodes"])) for x in state["violations"]],flush=True)
      if (file in ("index.html","book.html")):
       pg.screenshot(path=str(OUT/f"{name}-{file}-{w}.png"))
     except Exception as e:row={"engine":name,"file":file,"width":w,"pass":False,"error":str(e)[:400]}
     results["layouts"].append(row);print("LAYOUT",json.dumps(row,ensure_ascii=False),flush=True);pg.close()
    ctx.close()
   results["flows"].extend(test_flow(browser,name))
   if name=="chrome":
    results["journeys"]=review_journeys(browser)
    ctx=browser.new_context(viewport={"width":375,"height":812},reduced_motion="reduce",has_touch=True)
    pg=ctx.new_page();pg.goto(BASE+"index.html",wait_until="load")
    pg.locator("[data-mobile-open]").click();state=axe_scan(pg,"mobile menu open")
    results["accessibility"].append(state);print("AXE",state["state"],[(x["id"],len(x["nodes"])) for x in state["violations"]],flush=True);pg.keyboard.press("Escape")
    pg.locator("header [data-open-booking]").click();state=axe_scan(pg,"mobile booking modal open")
    results["accessibility"].append(state);print("AXE",state["state"],[(x["id"],len(x["nodes"])) for x in state["violations"]],flush=True)
    pg.locator("#booking-modal button[type=submit]").click();state=axe_scan(pg,"mobile booking receipt")
    results["accessibility"].append(state);print("AXE",state["state"],[(x["id"],len(x["nodes"])) for x in state["violations"]],flush=True)
    ax=ctx.new_cdp_session(pg).send("Accessibility.getFullAXTree")["nodes"]
    roles=[x.get("role",{}).get("value") for x in ax if not x.get("ignored")]
    names=[x.get("name",{}).get("value") for x in ax if not x.get("ignored")]
    results["semantic_receipt"]={"dialog":roles.count("dialog"),"receipt_heading":any(isinstance(n,str) and "Your request preview is ready" in n for n in names),"background_inert":pg.locator("main").evaluate("(el)=>el.inert")}
    pg.keyboard.press("Escape")
    ctx.close()
    ctx=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="reduce")
    pg=ctx.new_page();pg.goto(BASE+"index.html",wait_until="load")
    pg.evaluate("window.scrollTo(0, 900)")
    pg.locator("#concierge-fab").click(timeout=8000)
    state=axe_scan(pg,"desktop concierge open");results["accessibility"].append(state);print("AXE",state["state"],[(x["id"],len(x["nodes"])) for x in state["violations"]],flush=True)
    ctx.close()
    for block_cdn in (False,True):
     ctx=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="no-preference")
     if block_cdn:ctx.route("https://cdn.jsdelivr.net/**",lambda route:route.abort())
     pg=ctx.new_page();third_party=[];pg.on("request",lambda r:third_party.append(r.url) if "cdn.jsdelivr.net" in r.url else None);pg.goto(BASE+"index.html",wait_until="load")
     pg.locator("header [data-open-booking]:visible").first.click(timeout=8000)
     pg.locator("#booking-modal button[type=submit]").click()
     pg.locator("#booking-modal").get_by_text("Your request preview is ready").wait_for(timeout=8000)
     pg.keyboard.press("Escape")
     pg.wait_for_timeout(2500)
     pg.evaluate("window.scrollTo(0, 900)")
     pg.wait_for_function("() => document.querySelector('.site-header').classList.contains('is-scrolled')")
     pg.wait_for_function("() => document.querySelector('.quick-dock').classList.contains('is-visible')")
     if pg.locator(".circle-interlude").count():
      pg.locator(".circle-interlude").scroll_into_view_if_needed()
      pg.wait_for_function("() => !!document.querySelector('.circle-expand-bg')?.style.transform",timeout=8000)
     row={"engine":"chrome","test":"native motion, no animation-network dependency, booking"+(" and animation CDN blocked" if block_cdn else ""),"pass":not third_party and not pg.evaluate("!!window.gsap || !!window.Lenis"),"third_party_animation_requests":third_party}
     results["flows"].append(row);print("FLOW",json.dumps(row),flush=True);ctx.close()
   browser.close()
  except Exception as e:
   results["engines"][name]={"status":"error","error":str(e)[:450]};print("ENGINE ERROR",name,str(e)[:450],flush=True)
  dump("browser.json",results)
 return results
def run_perf(p):
 browser=launch(p,"chrome");rows=[]
 # 1.6 Mbps download, 0.75 Mbps upload, 150 ms latency; cold cache, mobile viewport; no CPU throttle.
 for file in PAGES*3:
  ctx=browser.new_context(viewport={"width":375,"height":812},device_scale_factor=1,reduced_motion="reduce")
  ctx.add_init_script("""window.__qa={lcp:0,cls:0,longTasks:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__qa.lcp=e.startTime}).observe({type:"largest-contentful-paint",buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries()){if(!e.hadRecentInput)window.__qa.cls+=e.value}}).observe({type:"layout-shift",buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())window.__qa.longTasks+=e.duration}).observe({type:"longtask",buffered:true})}catch(e){}""")
  pg=ctx.new_page();cdp=ctx.new_cdp_session(pg);cdp.send("Network.enable");cdp.send("Network.setCacheDisabled",{"cacheDisabled":True})
  cdp.send("Network.emulateNetworkConditions",{"offline":False,"latency":150,"downloadThroughput":200000,"uploadThroughput":93750,"connectionType":"cellular3g"})
  try:
   pg.goto(BASE+file,wait_until="load",timeout=65000);pg.wait_for_timeout(1000)
   v=pg.evaluate("""()=>{let n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource');return {lcp:Math.round(window.__qa.lcp),cls:Math.round(window.__qa.cls*10000)/10000,longTasks:Math.round(window.__qa.longTasks),domContentLoaded:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),requests:r.length,encodedBytes:r.reduce((a,x)=>a+x.encodedBodySize,0),ownBytes:r.filter(x=>x.name.startsWith(location.origin)).reduce((a,x)=>a+x.encodedBodySize,0),imageBytes:r.filter(x=>x.initiatorType==='img').reduce((a,x)=>a+x.encodedBodySize,0)}}""")
   v["file"]=file
  except Exception as e:v={"file":file,"error":str(e)[:400]}
  rows.append(v);print("PERF",json.dumps(v),flush=True);ctx.close();dump("performance.json",rows)
 browser.close();return rows
try:
 with sync_playwright() as p:
  if args.mode in ("all","browser"):run_browsers(p)
  if args.mode in ("all","performance"):run_perf(p)
finally:server.shutdown()
