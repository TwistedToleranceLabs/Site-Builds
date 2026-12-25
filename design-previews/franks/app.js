(()=>{
const D=document,R=D.documentElement,$=s=>D.querySelector(s),$$=s=>[...D.querySelectorAll(s)];
const folder=$('.folder'),cover=$('.cover'),opener=$('.opener'),story=$('.p-story'),find=$('.p-find'),rest=$('.rest'),where=$('.where'),parts=$('.parts');
const wide=matchMedia('(min-width:1280px)'),still=matchMedia('(prefers-reduced-motion:reduce)');
let state=R.classList.contains('open')?'open':'shut',live=[],topSince=0,shutAt=0;

/* on a phone the back of the cover carries what is printed below the first fold */
const back=$('.back');
const print=()=>{if(wide.matches||back.firstChild)return;const c=$('.top').cloneNode(true);c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));back.append(c)};

/* ---- opening. t runs 0 to 1 over the whole movement ---- */
const span=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const soft=x=>x*x*x*(x*(6*x-15)+10);
// a hand lifts it, its own weight takes it over, it lands and gives once
const swing=x=>{if(x<.84){const v=x/.84;return 1-(.58*soft(v)+.42*v*v*v)}const w=(x-.84)/.16;return .017*Math.sin(Math.PI*w)*(1-w*.4)};
const track=(el,ms,fn,o)=>{if(!el)return;const n=56,k=[];for(let i=0;i<=n;i++)k.push(fn(i/n));const a=el.animate(k,{duration:ms,fill:'both',easing:'linear',...o});live.push(a)};
const sin=a=>Math.sin(a*Math.PI/180);
function build(){
  live=[];
  if(wide.matches){
    const ms=2100,h=story.offsetHeight,fit=Math.min(1,(innerHeight-104)/h);
    const L=t=>180*swing(span(t,.03,.68)),Rr=t=>180*swing(span(t,.36,1));
    track(folder,ms,t=>{const e=soft(span(t,0,.6));return{transform:`scale(${fit+(1-fit)*e}) rotate(${-1.6*(1-e)}deg)`}});
    const l=t=>({transform:`translateZ(${6*Math.min(1,L(t)/20)}px) rotateY(${L(t)}deg)`});
    track(cover,ms,l);track(story,ms,l);
    track(find,ms,t=>({transform:`translateZ(${2*Math.min(1,Rr(t)/20)}px) rotateY(${-Rr(t)}deg)`}));
    track($('.face'),ms,t=>({opacity:.62*sin(L(t))}),{pseudoElement:'::after'});
    track($('.p-story .sheet'),ms,t=>({opacity:.5*sin(L(t))}),{pseudoElement:'::after'});
    track($('.p-find .sheet'),ms,t=>({opacity:.22*sin(Rr(t))}),{pseudoElement:'::after'});
    track($('.lie-l'),ms,t=>({transform:`scaleX(${Math.max(0,Math.cos(L(t)*Math.PI/180))})`}));
    track($('.lie-r'),ms,t=>({transform:`scaleX(${Math.max(0,Math.cos(Rr(t)*Math.PI/180))})`}));
    // the lower half comes down with the middle and out with each side
    const cs=a=>50/1.5*(1-Math.max(0,Math.cos(a*Math.PI/180)));
    track(rest,ms,t=>({opacity:t<.3?0:1,clipPath:`inset(0 ${cs(Rr(t))}% ${100*(1-soft(span(t,.3,.62)))}% ${cs(L(t))}%)`}));
  }else{
    const ms=1450,A=t=>-180*(1-swing(span(t,.02,1)));
    track(cover,ms,t=>({transform:`rotateX(${A(t)}deg)`}));
    track($('.face'),ms,t=>({opacity:.3*sin(-A(t))}),{pseudoElement:'::after'});
    track(rest,ms,t=>({opacity:span(t,.5,.7)}));
  }
}
const mark=()=>{const o=state=='open'||state=='opening';opener.setAttribute('aria-expanded',o);topSince=performance.now()};
function settle(open){
  state=open?'open':'shut';R.classList.toggle('open',open);live.forEach(a=>a.cancel());live=[];shutAt=performance.now();mark();
  if(!open)menuParts(false);
}
function go(open){
  if(open?/open/.test(state):/shut/.test(state))return;
  print();
  if(still.matches){settle(open);return}
  const running=live.length;
  if(!running){R.classList.remove('open');build();if(!open)live.forEach(a=>{a.currentTime=a.effect.getTiming().duration})}
  state=open?'opening':'shutting';mark();
  live.forEach(a=>{a.playbackRate=open?1:-1.25;a.play()});
  const mine=live;Promise.all(mine.map(a=>a.finished)).then(()=>{if(live===mine&&state==(open?'opening':'shutting'))settle(open)}).catch(()=>{});
}
function shut(){
  const done=()=>{go(false);opener.focus({preventScroll:true})};
  menuParts(false);
  if(scrollY>4){scrollTo({top:0,behavior:still.matches?'auto':'smooth'});const t0=performance.now();const w=()=>scrollY<4||performance.now()-t0>1600?(scrollTo({top:0,behavior:'instant'}),done()):requestAnimationFrame(w);w()}
  else done();
}
opener.addEventListener('click',()=>{go(true);const h=$('#story h2');h.tabIndex=-1;h.focus({preventScroll:true})});
$('.shut').addEventListener('click',shut);
$('.home').addEventListener('click',e=>{e.preventDefault();shut()});
addEventListener('scroll',()=>{if(scrollY<3)topSince=performance.now();if(scrollY>3&&state=='shut'&&performance.now()-shutAt>250)go(true)},{passive:true});
// already at the top and still pulling up: close it again
let up=0,upT=0;
addEventListener('wheel',e=>{
  if(e.deltaY>0){up=0;if(state=='shut')go(true);return}
  const n=performance.now();if(state!='open'||scrollY>2||n-topSince<450){up=0;return}
  up=n-upT>400?-e.deltaY:up-e.deltaY;upT=n;if(up>180){up=0;go(false)}
},{passive:true});
let ty=null;
addEventListener('touchstart',e=>{ty=e.touches.length==1&&scrollY<2?e.touches[0].clientY:null},{passive:true});
addEventListener('touchmove',e=>{if(ty===null)return;const d=e.touches[0].clientY-ty;if(state=='shut'&&d<-14){ty=null;go(true)}else if(state=='open'&&d>110&&scrollY<2){ty=null;go(false)}},{passive:true});
D.addEventListener('keydown',e=>{
  if(e.key!='Escape')return;
  if(parts.classList.contains('on')){menuParts(false);where.focus()}else if(/open/.test(state))shut()
});
$('.inside').addEventListener('focusin',()=>{if(state=='shut')go(true)});
D.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a&&a.hash.length>1&&a.hash!='#top'){menuParts(false);if(state!='open'){live.forEach(x=>x.cancel());live=[];settle(true)}}
  else if(!e.target.closest('.fold'))menuParts(false);
});
addEventListener('hashchange',()=>{if(location.hash.length>1&&location.hash!='#top'&&state!='open')settle(true)});
wide.addEventListener('change',()=>{if(live.length)settle(/open/.test(state))});
function menuParts(on){parts.classList.toggle('on',on);where.setAttribute('aria-expanded',on)}
where.addEventListener('click',()=>menuParts(!parts.classList.contains('on')));
if(scrollY>40&&state=='shut')settle(true);
else if(state=='shut'&&!still.matches)// one small lift, so people see it is a cover
  setTimeout(()=>{if(state!='shut')return;const w=wide.matches,f=a=>w?`translateZ(6px) rotateY(${180-a}deg)`:`rotateX(${-a}deg)`;
    print();const a=cover.animate([{transform:f(0)},{transform:f(w?13:9),offset:.42,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:f(0),offset:.8},{transform:f(1),offset:.88},{transform:f(0)}],{duration:1150,easing:'cubic-bezier(.3,0,.3,1)'});
    const stop=setInterval(()=>{if(state!='shut'){a.cancel();clearInterval(stop)}},30);a.onfinish=()=>clearInterval(stop)},2300);
if(!wide.matches)setTimeout(print,400);

/* ---- where am I ---- */
const links=$$('.parts a'),seen=new Map();
const io=new IntersectionObserver(es=>{es.forEach(e=>seen.set(e.target.id,e.isIntersecting));if(wide.matches)links.forEach(a=>{const on=seen.get(a.hash.slice(1))&&a.closest('.parts');a.toggleAttribute('aria-current',!!on)})},{rootMargin:'-30% 0px -60%'});

/* ---- grease pencil ---- */
const picks=new Map(),list=$('.list'),chip=$('.picked');
const loops=['M9 27C3 14 26 4 54 5S98 12 96 24 66 43 40 42 3 35 6 20 34 2 62 4','M88 10C70 2 26 2 10 13S4 38 34 42 95 40 97 24 72 3 44 5','M20 41C2 38 0 18 22 9S88 2 96 18 78 43 48 43 8 40 5 26'];
$$('.inside .pick').forEach((s,i)=>{
  const b=D.createElement('button'),name=s.textContent;b.type='button';b.className='pick';b.setAttribute('aria-pressed','false');
  b.innerHTML=`${s.innerHTML}<svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${loops[i%3]}"/></svg>`;
  s.replaceWith(b);b.addEventListener('click',()=>{picks.has(name)?picks.delete(name):picks.set(name,b);draw()});
});
function draw(){
  $$('.inside button.pick').forEach(b=>b.setAttribute('aria-pressed',picks.has(b.textContent)));
  const n=picks.size;chip.hidden=!n;chip.textContent=n+' circled';$('.how').hidden=!!n;$('.sum').hidden=$('.wipe').hidden=!n;
  $('.slip h2').textContent=n?'Read us this':'What’ll it be?';
  list.replaceChildren(...[...picks].map(([name])=>{const li=D.createElement('li'),x=D.createElement('button');li.append(name,x);x.type='button';x.textContent='×';x.setAttribute('aria-label','Take off '+name);x.onclick=()=>{picks.delete(name);draw();(list.querySelector('button')||chip).focus?.({preventScroll:true})};return li}));
}
$('.wipe').addEventListener('click',()=>{picks.clear();draw()});
})();
