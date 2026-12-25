(function(){
var root=document.documentElement,$=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var track=$('.track'),stage=$('.stage'),world=$('.world'),hoist=$('.hoist'),lift=$('.lift'),car=$('.car'),dial=$('.dial'),slab=$('.cab img');
var floors=$$('.floor'),keys=$$('.panel li a'),go=$$('[data-go]'),names=['L','1','2','3','4','5','R'],stones=['e','a','b','d','e','c','c'];
var calm=matchMedia('(prefers-reduced-motion:reduce)'),riding=false,cam=[],land=[],step=0,H=0,top0=0;
var pos=0,vel=0,view=0,vv=0,last=0,here=-1,raf=0,idle=0,scrolledAt=0,trip=null;

// ---------- sizes ----------
function fits(){return !calm.matches&&innerHeight>=520}
function measure(){
  var on=fits();
  if(on!==riding){riding=on;root.classList.toggle('ride',on);world.style.transform='';track.style.height='';here=-1}
  if(!on){mark(nearest());return}
  H=stage.clientHeight;step=Math.round(H*.9);track.style.height=step*6+H+'px';top0=track.offsetTop;
  var up=0;cam=[];land=[];
  floors.forEach(function(f,i){cam[i]=up;land[i]=up;up+=f.offsetHeight});
  if(innerWidth>700)cam[6]=up-H;else cam[6]=up-(H-124);
  land[6]=up-floors[6].offsetHeight+$('.roof .beam').offsetHeight;hoist.style.height=land[6]+$('.head').offsetHeight-10+'px';
  wake();
}
// ---------- riding ----------
// The car dwells at each floor; between floors it follows the scroll. When scrolling stops it settles at the nearest one.
function wanted(now){
  if(trip)return trip.p+(trip.i-trip.p)*trip.e;
  var s=Math.max(0,Math.min(6,(scrollY-top0)/step));
  if(now-scrolledAt>260)return Math.round(s);
  var i=Math.floor(s),f=(s-i-.2)/.6;f=f<0?0:f>1?1:f;return i+f*f*(3-2*f);
}
function mixAt(a,p){p=Math.max(0,Math.min(6,p));var i=Math.min(5,Math.floor(p));return a[i]+(a[i+1]-a[i])*(p-i)}
function tick(now){
  var dt=Math.min(.034,(now-last)/1000||.016);last=now;
  if(trip){var t=Math.min(1,(now-trip.t)/trip.d),e=.5-Math.cos(Math.PI*t)/2;trip.e=e;scrollTo(0,trip.a+(trip.b-trip.a)*e);if(t>=1)done()}
  var goal=wanted(now);
  for(var k=0;k<2;k++){var h=dt/2;
    vel+=((goal-pos)*70-vel*13.5)*h;pos+=vel*h;            // the car: heavy, settles with one small dip
    vv+=((pos-view)*190-vv*27)*h;view+=vv*h;var lag=pos-view;if(lag>.2||lag<-.2){view=pos-(lag>0?.2:-.2);vv=vel}}               // your eye, a moment behind it
  draw();
  var still=!trip&&Math.abs(goal-pos)<.0006&&Math.abs(vel)<.003&&Math.abs(pos-view)<.0006&&now-scrolledAt>300;
  if(still){pos=view=goal;vel=vv=0;draw();raf=0}else raf=requestAnimationFrame(tick);
}
function done(){trip=null;keys.forEach(function(k){k.classList.remove('called')})}
function wake(){if(!raf&&riding){last=performance.now();raf=requestAnimationFrame(tick)}}
function draw(){
  var y=mixAt(cam,view)-Math.max(0,top0-scrollY),near=Math.round(pos),off=Math.abs(pos-near),open=off<.012&&Math.abs(vel)<.12;
  world.style.transform='translate3d(0,'+y.toFixed(2)+'px,0)';
  lift.style.transform='translate3d(0,'+(-mixAt(land,pos)).toFixed(2)+'px,0)';
  car.classList.toggle('open',open);stage.classList.toggle('moving',Math.abs(vel)>.35);
  if(dial.textContent!==names[near])dial.textContent=names[near];
  // the slab changes only while the doors are shut
  if(!open&&off>.12){var s='img/stone-'+stones[Math.max(0,Math.min(6,pos+(vel>=0?.88:.12)|0))]+'.webp';if(slab.getAttribute('src')!==s)slab.src=s}
  mark(near);
}
function mark(n){
  if(n===here)return;here=n;
  keys.forEach(function(k,i){i===n?k.setAttribute('aria-current','true'):k.removeAttribute('aria-current')});
  floors.forEach(function(f,i){f.classList.toggle('here',i===n);f.classList.toggle('far',Math.abs(i-n)>1)});
  if(n===6)floors[6].classList.add('lit');
}
function nearest(){var m=innerHeight*.45,b=0;floors.forEach(function(f,i){if(f.getBoundingClientRect().top<m)b=i});return b}
function ride(i,quick){
  if(!riding){floors[i].scrollIntoView();mark(i);return}
  var b=top0+step*i;if(i===0&&!quick)b=0;
  var d=Math.abs(b-scrollY)/step;if(d<.01&&!quick)return;
  if(quick){scrollTo(0,b);scrolledAt=0;pos=view=i;vel=vv=0;draw();wake();return}
  done();keys[i].classList.add('called');trip={a:scrollY,b:b,p:pos,i:i,e:0,t:performance.now(),d:700+480*d};wake();
}
go.forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();ride(+a.dataset.go);history.replaceState(null,'',a.hash)})});
$('.panel ul').addEventListener('keydown',function(e){var i=keys.indexOf(document.activeElement),d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(!d||i<0)return;e.preventDefault();i=Math.max(0,Math.min(6,i+d));keys[i].focus({preventScroll:true});ride(i)});
addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input'))return;var i=names.indexOf(e.key.toUpperCase());if(i>=0)ride(i)});
addEventListener('scroll',function(){scrolledAt=performance.now();if(riding)wake();else mark(nearest())},{passive:true});
['wheel','touchstart'].forEach(function(t){addEventListener(t,function(){if(trip)done()},{passive:true})});
// tabbing to something on another floor takes you there
world.addEventListener('focusin',function(e){var f=e.target.closest('.floor');if(riding&&f&&e.target.matches(':focus-visible')&&+f.dataset.stop!==here)ride(+f.dataset.stop)});

// ---------- try a stone ----------
var tray=$('.counter');
$$('.stones input').forEach(function(r){r.addEventListener('change',function(){
  if(r.value==='a'){tray.textContent='';return}
  var im=new Image;im.alt='';
  im.onload=function(){if(!r.checked)return;var old=tray.lastChild;tray.appendChild(im);if(old)setTimeout(function(){old.remove()},420)};
  im.src='img/counter-'+r.value+'.webp'})});

// ---------- start ----------
addEventListener('load',function(){$$('.world img[loading]').forEach(function(i){i.loading='eager'})});
addEventListener('resize',measure);calm.addEventListener('change',measure);
if('scrollRestoration' in history&&location.hash)history.scrollRestoration='manual';
measure();
var start=location.hash&&floors.findIndex(function(f){return '#'+f.id===location.hash});
if(start>0){ride(start,true);addEventListener('load',function(){setTimeout(function(){ride(start,true)},60)})}
else if(riding){pos=view=Math.round(Math.max(0,Math.min(6,(scrollY-top0)/step)));draw()}
})();
