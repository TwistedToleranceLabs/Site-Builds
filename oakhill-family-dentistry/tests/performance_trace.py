import pathlib,json,argparse
from playwright.sync_api import sync_playwright
observer="""window.qa={lcp:0,cls:0,shifts:[],long:0};new PerformanceObserver(l=>{for(const e of l.getEntries())window.qa.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries()){if(!e.hadRecentInput){window.qa.cls+=e.value;window.qa.shifts.push({ts:Math.round(e.startTime),value:e.value,sources:e.sources.map(s=>({el:s.node?.tagName+' '+s.node?.className,prev:[s.previousRect.x,s.previousRect.y,s.previousRect.width,s.previousRect.height],now:[s.currentRect.x,s.currentRect.y,s.currentRect.width,s.currentRect.height]}))})}}}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())window.qa.long+=e.duration}).observe({type:'longtask',buffered:true})"""
def measure(url,output):
 results=[]
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome',headless=True)
  for file in ['index.html','services.html','team.html','new-patients.html','book.html']*3:
   ctx=b.new_context(viewport={'width':375,'height':812},device_scale_factor=1,reduced_motion='reduce')
   ctx.add_init_script(observer);pg=ctx.new_page();cdp=ctx.new_cdp_session(pg);cdp.send('Network.enable');cdp.send('Network.setCacheDisabled',{'cacheDisabled':True});cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':93750,'connectionType':'cellular3g'})
   pg.goto(url+file,wait_until='load',timeout=65000);pg.wait_for_timeout(1000)
   r=pg.evaluate("""()=>{let n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource');return {...window.qa,load:Math.round(n.loadEventEnd),dom:Math.round(n.domContentLoadedEventEnd),bytes:r.reduce((a,x)=>a+x.encodedBodySize,0),req:r.map(x=>[x.name.split('/').pop(),x.encodedBodySize,Math.round(x.startTime),Math.round(x.responseEnd)]),h1:document.querySelector('h1').getBoundingClientRect().height}}""");r['file']=file;results.append(r);print(file,r['load'],r['lcp'],round(r['cls'],4),r['bytes'],flush=True);print('SHIFTS',json.dumps(r['shifts'],ensure_ascii=True)[:2500],flush=True);print('RESOURCES',json.dumps(r['req']),flush=True);ctx.close();output.write_text(json.dumps(results,indent=2),encoding='utf-8')
  b.close()
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--url',required=True);parser.add_argument('--output',type=pathlib.Path,required=True);args=parser.parse_args();args.output.parent.mkdir(parents=True,exist_ok=True);measure(args.url.rstrip('/')+'/',args.output)
