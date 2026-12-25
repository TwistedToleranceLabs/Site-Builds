/* The camera. Scroll walks it down the street; choosing a lot flies it straight there. */
(function(){
  var d=document,H=d.documentElement,$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
  var wide=matchMedia('(min-width:900px) and (min-aspect-ratio:5/4)'),move=H.classList.contains('move');
  var secs=$('main>section'),links=$('.plan a[href^="#"]'),T=Math.tan(Math.PI/6);

  /* ---- lamps: wait for both pictures, never longer than two and a half seconds ---- */
  if(H.classList.contains('dusk')){
    var t0=setTimeout(lampsOn,2500),pics=[];
    if(wide.matches){pics.push($('.street')[0]);var im=new Image();im.src='img/street-dusk.webp';pics.push(im)}else pics=$('.corner .pic');
    Promise.all(pics.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(function(){clearTimeout(t0);setTimeout(lampsOn,350)});
  }
  function lampsOn(){if(H.classList.contains('on'))return;H.classList.add('on');setTimeout(function(){H.classList.remove('dusk','on')},2600)}

  /* ---- phones: roofs lift when a lot arrives, and the bar knows where you are ---- */
  function mark(i){links.forEach(function(a,k){k===i-1?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})}
  if(window.IntersectionObserver){
    var io=new IntersectionObserver(function(es){if(wide.matches)return;es.forEach(function(e){if(e.isIntersecting)e.target.classList.add('up')})},{threshold:.55});
    $('.l3 .view,.l4 .view').forEach(function(v){io.observe(v)});
    var here=new IntersectionObserver(function(es){if(go)return;es.forEach(function(e){if(e.isIntersecting)mark(secs.indexOf(e.target))})},{rootMargin:'-45% 0px -50%'});
    secs.forEach(function(s){here.observe(s)});
  }else $('.view').forEach(function(v){v.classList.add('up')});

  /* ---- wide screens ---- */
  var go=false,world=$('.world')[0],stage=$('.stage')[0],sheet=$('.sheet')[0],live=$('.live')[0],tags=$('.tags')[0],notes=$('.note');
  var R0=[-24,-13],REL=[-19,-9.6,14.5,10.4],CEN=[[8.66,0],[18.403,5.625],[27.496,11.125],[38.971,17.9]];
  var KEY=[],vw,vh,cur,p=0,target=0,flight=null,raf=0,last=0,lift=[0,0,0,0,0],L={},tops=[],loaded=0;
  var clamp=function(v){return v<0?0:v>1?1:v},ease=function(t){t=clamp(t);return t*t*(3-2*t)},mix=function(a,b,t){return a+(b-a)*t};

  function fit(){ // where the camera stands for each stop
    vw=H.clientWidth;vh=stage.clientHeight;var s0=Math.min(vw/57.6,vh/34.8),s=Math.min(vw*.0292,vh*.0485);
    KEY=[{x:19.8,y:10.5,s:s0,ax:.5,ay:.5,c:vh/2-.288675*vw+s0*11.8}];
    CEN.forEach(function(c,i){KEY.push({x:c[0],y:c[1],s:i===3?s*.94:s,ax:i===3?.665:.655,ay:.445,c:vh*.22})});
    KEY.push({x:41.5,y:17.6,s:Math.min(vw*.0205,vh*.036),ax:.835,ay:.235,c:-vw*.42*T});
    H.style.setProperty('--k',s0/40);
    tops=secs.map(function(x){return x.offsetTop-secs[0].offsetTop})}
  function build(){ // sharp pictures of each lot, laid over the same spot in the street
    var hi=window.devicePixelRatio>1.4?'@2x':'';
    [1,2,3,4].forEach(function(i){var c=CEN[i-1],up=i>2?-12.6:REL[1],put=function(n){var m=new Image();m.alt='';m.decoding='async';m.style.cssText='left:'+(c[0]+REL[0]-R0[0])*40+'px;top:'+(c[1]+up-R0[1])*40+'px;width:'+(REL[2]-REL[0])*40+'px;height:'+(REL[3]-up)*40+'px;opacity:0';m.dataset.src='img/'+n+i+hi+'.webp';live.appendChild(m);return m};
      L[i]={pic:put('lot')};if(i>2)L[i].roof=put('roof')})}
  function load(i){var l=L[i];if(!l)return;[l.pic,l.roof].forEach(function(m){if(m&&m.dataset.src){var u=m.dataset.src;delete m.dataset.src;m.onload=function(){m.ok=1;wake()};m.src=u}})}
  function pose(q){var i=Math.min(4,Math.floor(q)),t=q-i,a=KEY[i],b=KEY[i+1];return t?blend(a,b,t):a}
  function blend(a,b,t){var s=Math.exp(mix(Math.log(a.s),Math.log(b.s),t)),w=Math.abs(1/a.s-1/b.s)<1e-5?t:(1/s-1/a.s)/(1/b.s-1/a.s);
    return{x:mix(a.x,b.x,w),y:mix(a.y,b.y,w),s:s,ax:mix(a.ax,b.ax,t),ay:mix(a.ay,b.ay,t),c:mix(a.c,b.c,t)}}
  function read(){ // scroll position to a place on the street: rest at each lot, walk in between
    var y=window.pageYOffset,i=0;while(i<5&&y>=tops[i+1]-1)i++;if(i>=5)return 5;
    var hold=i?vh*.42:vh*.06,span=tops[i+1]-tops[i]-hold;return i+ease((y-tops[i]-hold)/span)}
  function draw(){
    var c=cur;world.style.transform='translate('+(c.ax*vw-(c.x-R0[0])*c.s).toFixed(2)+'px,'+(c.ay*vh-(c.y-R0[1])*c.s).toFixed(2)+'px) scale('+(c.s/40).toFixed(5)+')';
    sheet.style.transform='translateY('+c.c.toFixed(1)+'px) skewY(30deg)';
    for(var i=1;i<5;i++){var l=L[i],n=l.pic.ok&&(!l.roof||l.roof.ok);l.pic.style.opacity=n?ease((1-Math.abs(p-i))/.3):0;
      if(l.roof){var u=lift[i];l.roof.style.opacity=n&&Math.abs(p-i)<1?1-ease((u-.4)/.6):0;l.roof.style.transform='translateY('+(-150*u).toFixed(1)+'px)'}}
    notes.forEach(function(e){var X=c.ax*vw+(e.dataset.x-c.x)*c.s,Y=c.ay*vh+(e.dataset.y-c.y)*c.s;e.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px)'})}
  function tick(now){raf=0;var dt=Math.min(.05,(now-last)/1000||.016);last=now;var busy=false;
    target=read();
    if(flight){flight.t+=dt/flight.d;p=target;if(flight.t>=1){flight=null;cur=pose(p)}else{var e=flight.t;e=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;cur=blend(flight.from,pose(p),e);busy=true}}
    else{p+=(target-p)*(1-Math.exp(-dt*9));if(Math.abs(target-p)<.0006)p=target;else busy=true;cur=pose(p)}
    for(var i=3;i<5;i++){var want=flight&&flight.t<.55?0:ease(1.25-Math.abs(p-i)/.4);var g=want-lift[i];if(Math.abs(g)>.002){lift[i]+=g*(1-Math.exp(-dt*4.2));busy=true}else lift[i]=want}
    var n=Math.round(p),near=Math.abs(p-n)<(p>1&&p<4?.49:.24)&&!(flight&&flight.t<.62);
    secs.forEach(function(s,i){s.classList.toggle('on',near&&i===n)});
    notes.forEach(function(e){e.classList.toggle('on',near&&!flight&&+e.dataset.l===n&&Math.abs(p-n)<.06&&(n<3||lift[n]>.93))});
    H.classList.toggle('walk',p>.5);H.classList.toggle('last',p>4.6);mark(n);
    [Math.floor(p),Math.ceil(p),Math.ceil(p)+1].forEach(load);
    draw();if(busy)wake()}
  function wake(){if(go&&!raf){raf=requestAnimationFrame(tick)}}
  function fly(i,focus){var from=cur;window.scrollTo({top:tops[i],behavior:'instant'});load(i);if(from){var k=KEY[i],far=Math.hypot(from.x-k.x,from.y-k.y);flight={from:from,t:0,d:.75+Math.min(.75,far*.025)}}last=performance.now();
    if(focus){var h=$('h1,h2',secs[i])[0];if(h)h.focus({preventScroll:true})}wake()}

  function set(){var want=wide.matches&&move&&innerHeight>=480;
    if(want===go){if(go){fit();p=read();flight=null;cur=pose(p);wake()}return}
    go=want;H.classList.toggle('go',go);
    if(go){if(!L[1])build();fit();p=read();cur=pose(p);last=performance.now();wake();setTimeout(function(){load(1)},1500)}
    else{world.removeAttribute('style');sheet.removeAttribute('style');secs.forEach(function(s){s.classList.remove('on')})}}
  addEventListener('scroll',wake,{passive:true});addEventListener('resize',set);addEventListener('load',set);
  if(wide.addEventListener)wide.addEventListener('change',set);
  d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;
    var id=a.getAttribute('href').slice(1);if(!go){if(!move||id==='h1')return;return}
    var i=id==='h1'?0:secs.findIndex(function(s){return s.id===id});if(i<0)return;e.preventDefault();history.pushState(null,'','#'+(id==='h1'?'corner':id));fly(i,true)});
  addEventListener('popstate',function(){if(!go)return;var i=secs.findIndex(function(s){return'#'+s.id===location.hash});fly(i<0?0:i,false)});
  d.addEventListener('focusin',function(e){if(!go)return;var s=e.target.closest('main>section');if(!s)return;var i=secs.indexOf(s);if(i>=0&&Math.round(read())!==i)fly(i,false)});
  // tag and lot light up together
  $('.hits g').forEach(function(h){var t=$('.tags a[href="#'+h.dataset.lot+'"]')[0];if(!t)return;var f=function(on){return function(){var x=on&&p<.3;h.classList.toggle('hot',x);t.classList.toggle('hot',x)}};
    [h,t].forEach(function(x){x.addEventListener('mouseenter',f(true));x.addEventListener('mouseleave',f(false))});h.addEventListener('click',function(){t.click()});t.addEventListener('focus',f(true));t.addEventListener('blur',f(false))});
  set();
})();
