(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,walk=root.classList.contains('walk');
const track=$('.track'),stage=$('.stage'),front=$('.front'),leaf=$('.leaf'),shop=$('.shop'),cv=$('.room'),hang=$('.front .open');
const aisles=$$('.aisle'),links=$$('#ladder a'),nav=$('.signs'),btn=$('.signs button'),veil=$('.veil');
const ids=links.map(a=>a.hash.slice(1));

/* scroll beats, in screens: arrive, linger, walk on */
const ARR=1.65,DWELL=.35,GO=.95,GAP=1.65,FIRST=2,N=aisles.length;
const restAt=i=>i?ARR+DWELL/2+(i-1)*(DWELL+GO):0;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
let W,H,VH,cx,vy,Hf,Hc,step,Smax,holeT,cur=-1,ajar=0,last=-1;

function measure(){
  W=stage.clientWidth;VH=stage.clientHeight;H=$('.box').clientHeight;cx=W/2;vy=H*.46;
  root.style.setProperty('--vy',vy+'px');
  const u=$('.unit',aisles[0]);Hf=aisles[0].offsetHeight-parseFloat(getComputedStyle(aisles[0]).paddingBottom)+15-vy;
  Hc=vy+H*.06;
  aisles.forEach(a=>{const s=$('.sign',a);s.style.setProperty('--chain',(s.offsetTop+H*.06)+'px')});
  /* the next display should stand clear of this one, a little way down the store */
  const w=u.offsetWidth;step=(w/2+(W<700?w*.12:w*.27))*(1+GAP);
  const hw=leaf.offsetWidth/2;holeT=leaf.offsetTop;
  Smax=Math.max(cx/hw,vy/(vy-holeT),(VH-vy)/(holeT+leaf.offsetHeight-vy))*1.04;
  const d=Math.min(devicePixelRatio||1,1.5);cv.width=W*d;cv.height=VH*d;cv.getContext('2d').setTransform(d,0,0,d,0,0);
  last=-1;draw();
}

function room(cam,X){
  const g=cv.getContext('2d'),far=9,fY=vy+Hf/far,cY=vy-Hc/far;
  let q=g.createLinearGradient(0,0,0,cY);q.addColorStop(0,'#c3cdd6');q.addColorStop(1,'#e6ebef');g.fillStyle=q;g.fillRect(0,0,W,cY);
  g.fillStyle='#edf1f3';g.fillRect(0,cY,W,fY-cY);
  q=g.createLinearGradient(0,fY,0,VH);q.addColorStop(0,'#e4e5e1');q.addColorStop(1,'#cdccc4');g.fillStyle=q;g.fillRect(0,fY,W,VH-fY);
  const near=.45,T=Math.max(110,W*.11),dz=T/900,px=(x,z)=>cx+(x-X)/z;
  /* tile seams */
  g.lineWidth=1;g.strokeStyle='rgba(98,102,100,.22)';g.beginPath();
  const n0=Math.floor((X-cx*far)/T),n1=Math.ceil((X+cx*far)/T);
  for(let n=n0;n<=n1;n++){const x=n*T,a=px(x,near),b=px(x,far);if((a<-W&&b<0)||(a>2*W&&b>W))continue;g.moveTo(a,vy+Hf/near);g.lineTo(b,fY)}
  g.stroke();
  for(let k=Math.ceil((cam+near)/dz);k*dz-cam<far;k++){const z=k*dz-cam;g.strokeStyle=`rgba(98,102,100,${.24*Math.min(1,1.6/z)})`;g.beginPath();g.moveTo(0,vy+Hf/z);g.lineTo(W,vy+Hf/z);g.stroke()}
  /* tube lights overhead, and their shine on the floor */
  const LX=Math.max(420,W*.5),LL=.8,LZ=1.3,hw=LX*.055;
  for(let k=Math.ceil((cam+far)/LZ);k>=Math.floor((cam+near)/LZ)-1;k--){
    let a=k*LZ-cam,b=a+LL;if(b<near)continue;a=Math.max(a,near);if(a>=far)continue;b=Math.min(b,far);
    for(let m=Math.floor((X-cx*b)/LX)-1;m<=Math.ceil((X+cx*b)/LX)+1;m++){
      const x=(m+.5)*LX,quad=(w,y)=>{g.beginPath();g.moveTo(px(x-w,a),vy+y/a);g.lineTo(px(x+w,a),vy+y/a);g.lineTo(px(x+w,b),vy+y/b);g.lineTo(px(x-w,b),vy+y/b);g.fill()};
      g.fillStyle='rgba(120,136,152,.35)';quad(hw*1.25,-Hc);g.fillStyle='#fff';quad(hw,-Hc);
      g.fillStyle='rgba(255,255,255,.13)';for(const w of[3.2,2.3,1.5,.8])quad(hw*w,Hf);
    }}
  /* the far end melts into light */
  q=g.createLinearGradient(0,vy-H*.16,0,vy+H*.16);q.addColorStop(0,'rgba(238,241,243,0)');q.addColorStop(.5,'rgba(238,241,243,.95)');q.addColorStop(1,'rgba(238,241,243,0)');g.fillStyle=q;g.fillRect(0,vy-H*.16,W,H*.32);
}

function draw(){
  if(!walk)return;
  const t=clamp((scrollY-track.offsetTop)/VH,0,20),key=t+ajar*100;
  if(key===last)return;last=key;
  let cam=0,X=0,near=0;
  if(t<ARR){cam=FIRST*ease(clamp((t-.3)/(ARR-.3)));near=t>ARR*.62?1:0}
  else{const u=t-ARR,i=Math.min(N-1,Math.floor(u/(DWELL+GO))),r=u-i*(DWELL+GO),e=i<N-1?ease(clamp((r-DWELL)/GO)):0;
    cam=FIRST+GAP*(i+e);X=step*(i+1-Math.pow(1-e,2.1));near=i+1+(e>.5?1:0)}
  /* the front door */
  const on=t<ARR;front.style.visibility=on?'visible':'hidden';
  if(on){const g=clamp((t-.42)/(ARR-.6)),S=Math.exp(Math.log(Smax)*Math.pow(g,1.35)),o=1-clamp((S-1.9)/1.1);
    front.style.transform=`scale(${S})`;front.style.opacity=1-clamp((g-.93)/.07);
    leaf.style.transform=`perspective(${H*2.4}px) rotateY(${-Math.max(ajar*31,88*ease(clamp(t/.6)))}deg)`;
    hang.style.opacity=1-clamp((t-.3)/.2);shop.style.opacity=leaf.style.opacity=o;front.style.pointerEvents=t<.4?'auto':'none'}
  aisles.forEach((a,i)=>{
    const z=1+FIRST+GAP*i-cam,s=1/Math.max(z,.72),dx=(step*i-X)*s,vis=z>.2&&z<4.4&&Math.abs(dx)<cx+a.dataset.w*s/2;
    a.style.visibility=vis?'visible':'hidden';if(!vis)return;
    a.style.zIndex=10-i;a.style.opacity=clamp((4.4-z)/.9);
    a.style.transform=`translate(${dx}px,0) scale(${s})`;
    a.classList.toggle('near',s>.8&&s<1.2)});
  room(cam,X);mark(near);
}
function mark(i){
  if(walk&&scrollY>track.offsetTop+track.offsetHeight-VH*.55)i=N+1;
  if(i===cur)return;cur=i;links.forEach((l,k)=>{l.classList.toggle('on',k===i);k===i?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current')});
}

/* going somewhere on purpose */
let anim=0;const stop=()=>{cancelAnimationFrame(anim);anim=0};
['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,stop,{passive:true}));
const yOf=i=>i>N?$('#counter').offsetTop:walk?track.offsetTop+restAt(i)*VH:$('#'+ids[i]).offsetTop;
function go(i,quick,then=()=>{}){
  stop();const y=yOf(i),a=scrollY,d=y-a;
  if(!walk||quick){scrollTo(0,y);last=-1;draw();then();return}
  if(Math.abs(d)>VH*1.9){veil.classList.add('up');setTimeout(()=>{scrollTo(0,y);last=-1;draw();then();setTimeout(()=>veil.classList.remove('up'),60)},210);return}
  const T=1100+Math.abs(d)/VH*700,t0=performance.now();
  const f=n=>{const p=clamp((n-t0)/T);scrollTo(0,a+d*(p<.5?2*p*p:1-2*(1-p)*(1-p)));if(p<1)anim=requestAnimationFrame(f);else then()};anim=requestAnimationFrame(f);
}
const shut=()=>{nav.classList.remove('open-l');btn.setAttribute('aria-expanded','false')};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a){const i=ids.indexOf(a.hash.slice(1));if(i>=0){e.preventDefault();shut();const h=$('#'+ids[i]);go(i,a.classList.contains('skip'),()=>{h.tabIndex=-1;h.focus({preventScroll:true})});history.replaceState(null,'',a.hash)}return}
  if(e.target.closest('.signs button')){const o=nav.classList.toggle('open-l');btn.setAttribute('aria-expanded',o)}else if(!e.target.closest('.signs'))shut();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open-l')){shut();btn.focus()}});
/* tabbing to a phone link walks you to its aisle */
document.addEventListener('focusin',e=>{if(!walk||!e.target.matches(':focus-visible'))return;const a=e.target.closest('.aisle,.front');if(!a||e.target===a)return;stage.scrollTop=0;const i=+(a.dataset.i||0);if(cur!==i||!a.matches('.near,.front'))go(i,true)});

leaf.addEventListener('click',()=>go(1));

/* open or closed, by the clock in Newnan */
function clock(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',weekday:'short'}).formatToParts(new Date).map(x=>[x.type,x.value]));
  const m=+p.hour*60+ +p.minute,D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),n=+p.year*1e8+p.month*1e6+p.day*1e4+p.hour*100+ +p.minute;
  const hrs=[null,[450,1050],[450,1050],[450,1050],[450,1050],[450,1050],[480,840]],c=x=>`${Math.floor(x/60)>12?Math.floor(x/60)-12:Math.floor(x/60)}${x%60?':'+x%60:''}`;
  const name=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  let a,b;const h=hrs[D];
  if(n>=202612241200&&n<202612280730){a='Closed for Christmas';b='Open Monday at 7:30'}
  else if(n>=202612311200&&n<202701040730){a='Closed for New Year\u2019s';b='Open Monday at 7:30'}
  else if(h&&m>=h[0]&&m<h[1]){const early=n>=202612240000&&n<202612241200||n>=202612310000&&n<202612311200;a='Open now';b=early?'until noon today':'until '+c(h[1])+' today'}
  else{a='Closed now';if(h&&m<h[0])b=`Open today at ${c(h[0])}`;else{let k=(D+1)%7;if(!hrs[k])k=1;b=`Open ${name[k]} at ${c(hrs[k][0])}`}}
  $('.open b').textContent=a;$('.open span').textContent=b;
  if(n>=202701040730)$('.holiday').remove();
  $$('.hours dl>div')[D===0?2:D===6?1:0].classList.add('today');
}
try{clock()}catch(e){}

if(walk){
  const size=()=>{const i=cur;aisles.forEach(a=>a.dataset.w=$('.unit',a).offsetWidth+40);measure();return i};
  let w0=innerWidth,h0=innerHeight;size();
  addEventListener('scroll',()=>requestAnimationFrame(draw),{passive:true});
  addEventListener('resize',()=>{if(innerWidth===w0&&Math.abs(innerHeight-h0)<130&&W<700)return;w0=innerWidth;h0=innerHeight;const p=scrollY/VH;size();if(p<restAt(N)+1)scrollTo(0,p*VH);last=-1;draw()});
  document.fonts&&document.fonts.ready.then(size);
  const land=()=>{const i=ids.indexOf(location.hash.slice(1));if(i>0)go(i,true)};addEventListener('load',land);addEventListener('hashchange',land);
  /* the door stands a little open once you have looked at it */
  setTimeout(()=>{const t0=performance.now(),f=n=>{const p=clamp((n-t0)/1700);ajar=1-Math.pow(1-p,3);draw();if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)},700);
}else{
  const f=()=>{let k=0;ids.forEach((d,i)=>{if($('#'+d).getBoundingClientRect().top<innerHeight*.45)k=i});mark(k)};addEventListener('scroll',f,{passive:true});f();
}
})();
