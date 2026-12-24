(function(){
var root=document.documentElement,still=root.classList.contains('still'),$=function(i){return document.getElementById(i)},each=function(l,f){[].forEach.call(l,f)};
var hero=$('hero'),garage=$('garage'),load=$('load'),rig=$('rig'),sus=rig.querySelector('.sus'),coon=rig.querySelector('.coon'),all=$('all'),live=$('live'),stuff=$('stuff'),note=$('note');
var W=670,H=750,COL=67,BEST='couch tree boxes tv mattress dresser bike treadmill toilet fridge lamp'.split(' '),items=[].slice.call(garage.querySelectorAll('.item')),order=[],busy=false,flying=0;
items.forEach(function(b){var s=b.style;b.home={x:s.getPropertyValue('--x'),y:+s.getPropertyValue('--y'),w:+s.getPropertyValue('--ow'),h:+s.getPropertyValue('--oh'),z:s.zIndex};b.r=+b.dataset.r});
var tv=items.filter(function(b){return b.dataset.k=='tv'})[0],dresser=items.filter(function(b){return b.dataset.k=='dresser'})[0];
var set=function(b,o){for(var k in o)b.style.setProperty(k,o[k])};
/* stack the trailer: each thing settles in the lowest spot it fits */
var pack=function(){var h=[];for(var i=0;i<COL;i++)h[i]=0;
  order.forEach(function(b){var w=b.r?b.home.h:b.home.w,t=b.r?b.home.w:b.home.h,n=Math.min(COL,Math.ceil(w/10)),best=1e9,at=0;
    for(var i=0;i+n<=COL;i++){var y=0,gap=0,j;for(j=i;j<i+n;j++)y=Math.max(y,h[j]);for(j=i;j<i+n;j++)gap+=y-h[j];var c=y*3+gap*.4+i*.02;if(c<best){best=c;at=i}}
    var top=0;for(i=at;i<at+n;i++)top=Math.max(top,h[i]);for(i=at;i<at+n;i++)h[i]=top+t-5;
    set(b,{'--w':w,'--h':t,'--x':at*10+(n*10-w)/2,'--y':H-top-t})})};
var center=function(b){var r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
var unit=function(p){return p==load?load.clientWidth/W:garage.clientWidth/734};
var move=function(b,to){
  var from=b.parentNode,c0=center(b),u0=unit(from),u1=unit(to),r0=from==load?b.r:0;
  to.appendChild(b);b.style.setProperty('--r2',(to==load?b.r:0)+'deg');b.style.zIndex=to==load?'':b.home.z;b.classList.toggle('on',to==load);
  if(to==garage)set(b,{'--w':b.home.w,'--h':b.home.h,'--x':b.home.x,'--y':b.home.y});pack();
  b.setAttribute('aria-label',(to==load?'Put back ':'Load ')+b.dataset.n);
  if(still||!b.animate){landed(b,to);return}
  b.style.transition='none';var pr=to.getBoundingClientRect(),c1=center(b),w=b.offsetWidth,h=b.offsetHeight,K=[],n=18,dist=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]),lift=Math.min(c0[1],c1[1])-90-dist*.12;lift=Math.min(c0[1],c1[1])-lift;
  for(var i=0;i<=n;i++){var t=i/n,x=c0[0]+(c1[0]-c0[0])*t,y=c0[1]+(c1[1]-c0[1])*t-4*lift*t*(1-t)*.62;K.push({transform:'translate('+(x-pr.left-w/2)+'px,'+(y-pr.top-h/2)+'px) scale('+(u0/u1+(1-u0/u1)*t)+')'})}
  b.classList.add('fly');rig.style.zIndex=to==garage?'':5;garage.style.zIndex=to==garage?5:'';flying++;watch=b;
  var ms=560+dist*.18,a=b.animate(K,{duration:ms,easing:'cubic-bezier(.35,.1,.7,.9)'});
  b.firstElementChild.animate([{transform:'translate(-50%,-50%) rotate('+r0+'deg)'},{transform:'translate(-50%,-50%) rotate('+(to==load?b.r-14:0)+'deg)',offset:.8},{transform:'translate(-50%,-50%) rotate('+(to==load?b.r:0)+'deg)'}],{duration:ms});
  setTimeout(function(){b.classList.add('sink')},ms*.84);a.onfinish=function(){b.classList.remove('fly','sink');b.style.transition='';flying--;if(watch==b)watch=null;landed(b,to)}};
var watch=null,yt;
var cheer=function(el,ms){el.classList.remove('yay');void el.getBoundingClientRect();el.classList.add('yay');clearTimeout(el.t);el.t=setTimeout(function(){el.classList.remove('yay')},ms||900)};
var landed=function(b,to){var lamp=order.some(function(o){return o.dataset.k=='lamp'&&!o.classList.contains('fly')});coon.classList.toggle('shade',lamp);
  if(to==load){sus.classList.remove('dip');void sus.offsetWidth;sus.style.animation='none';sus.offsetWidth;sus.style.animation='';sus.classList.add('dip');cheer(coon)}
  hero.classList.toggle('empty',order.length==items.length);if(order.length==items.length&&!busy)all.textContent='Haul it away'};
var tidy=function(){/* the TV sits on the dresser until the dresser goes */
  if(order.indexOf(tv)<0)tv.style.setProperty('--y',order.indexOf(dresser)<0?tv.home.y:384)};
var words=function(){hero.classList.toggle('busy',order.length>0);var l=order.map(function(b){return b.dataset.s}),t=l.length?l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]:'some things I need gone';stuff.textContent=t;all.textContent=order.length==items.length?'Haul it away':order.length?'Take the rest':'Take all of it'};
var toggle=function(b){var i=order.indexOf(b),up=i<0;if(up)order.push(b);else order.splice(i,1);move(b,up?load:garage);tidy();words();live.textContent=(up?b.dataset.n+' is on the trailer. ':b.dataset.n+' is back in the garage. ').replace(/^t/,'T')+order.length+' of '+items.length+' loaded.'};
garage.addEventListener('click',pick);load.addEventListener('click',pick);
function pick(e){var b=e.target.closest('.item');if(!b||busy||b.classList.contains('fly'))return;var kb=e.detail===0;toggle(b);if(kb){var n=garage.querySelector('.item');(n||all).focus({preventScroll:true})}}
all.hidden=false;
all.addEventListener('click',function(){if(busy)return;var t=all.textContent;
  if(t=='Do it again'){note.hidden=true;order=[];items.forEach(function(b){garage.appendChild(b);b.classList.remove('on');b.style.setProperty('--r2','0deg');b.style.zIndex=b.home.z;set(b,{'--w':b.home.w,'--h':b.home.h,'--x':b.home.x,'--y':b.home.y});b.setAttribute('aria-label','Load '+b.dataset.n)});coon.classList.remove('shade','yay');rig.classList.remove('gone');rig.style.animation='none';rig.offsetWidth;rig.style.animation='';hero.classList.remove('empty');words();return}
  if(t=='Haul it away'){if(flying)return;busy=true;clearTimeout(coon.t);coon.classList.add('yay');rig.classList.add('gone');live.textContent='The trailer drives away. The garage is empty.';setTimeout(function(){note.hidden=false;busy=false;all.textContent='Do it again'},still?0:1500);return}
  busy=true;var left=items.filter(function(b){return order.indexOf(b)<0}).sort(function(a,b){return BEST.indexOf(a.dataset.k)-BEST.indexOf(b.dataset.k)});left.forEach(function(b,i){setTimeout(function(){toggle(b);all.textContent='Take the rest';if(i==left.length-1)setTimeout(function(){busy=false;words()},still?0:1000)},still?0:i*190)})});
/* on phones the pavement starts where the garage ends */
var ground=function(){if(innerWidth<1000)hero.style.setProperty('--gy',garage.offsetTop+garage.offsetHeight*.985+'px')};ground();addEventListener('resize',ground);addEventListener('load',ground);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ground);
/* raccoons look at whatever is moving */
var coons=[coon,document.querySelector('.coon.ph')],mx=null,my;
var look=function(c,x,y){var r=c.querySelector('.hd').getBoundingClientRect(),dx=x-r.left-r.width/2,dy=y-r.top-r.height/2,d=Math.hypot(dx,dy)||1,m=Math.min(7,d/22);c.querySelector('.pu').style.transform='translate('+dx/d*m+'px,'+dy/d*m+'px)'};
if(!still){addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;coons.forEach(function(c){if(!(watch&&c==coon))look(c,mx,my)})},{passive:true});
  (function f(){if(watch){var p=center(watch);look(coon,p[0],p[1])}requestAnimationFrame(f)})();
  /* one nudge, so nobody misses the garage */
  setTimeout(function(){if(!order.length){var c=items.filter(function(b){return b.dataset.k=='couch'})[0];c.firstElementChild.animate([0,-4,4,-4,4,-2,0].map(function(a){return{transform:'translate(-50%,-50%) rotate('+a+'deg)'}}),{duration:620});var p=center(c);look(coon,p[0],p[1])}},2700)}
var crate=$('crate');crate.addEventListener('click',function(){crate.classList.add('out');cheer(crate.querySelector('.coon'),1100)});
if(window.IntersectionObserver&&!still){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add(e.target==crate?'out':'in');io.unobserve(e.target)}})},{threshold:.35});io.observe(crate);each(document.querySelectorAll('.lane'),function(l){io.observe(l)})}else{crate.classList.add('out');each(document.querySelectorAll('.lane'),function(l){l.classList.add('in')})}
/* the blanks in the script are only as wide as their answers */
var cx=document.createElement('canvas').getContext('2d'),fit=function(){each(document.querySelectorAll('.script select,.script input'),function(s){var c=getComputedStyle(s);cx.font=c.fontWeight+' '+c.fontSize+' '+c.fontFamily;s.style.width=Math.ceil(cx.measureText(s.value||'your town').width)+(s.tagName=='SELECT'?50:26)+'px'})};
fit();each(document.querySelectorAll('.script select,.script input'),function(s){s.addEventListener('input',fit)});addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
words();
})();
