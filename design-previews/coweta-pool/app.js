(function(){
var root=document.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(i){return document.getElementById(i)},all=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var month=new Date().toLocaleString('en-US',{month:'long'}),home=root.dataset.side,busy=false;
var note=function(){var s=root.dataset.side;$('note').textContent=s==home?(s=='fire'?'It\u2019s '+month+', so the fire\u2019s lit.':'It\u2019s '+month+', so the pool\u2019s open.'):(s=='pool'?'Good time to plan one for summer.':'Good time to get ready for winter.')};
var marks=function(){all('[data-to]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.to==root.dataset.side)})};
note();marks();
/* which section is on screen, so the page keeps your place when it turns over */
var place=function(){var v=all('[data-sec]').filter(function(s){return s.offsetParent!==null}),i=0;v.forEach(function(s,n){if(s.getBoundingClientRect().top<innerHeight*.4)i=n});return{i:i,n:v.length}};
var turn=function(to){
  if(busy||to==root.dataset.side)return;
  var swap=function(){var p=place(),hero=p.i==0,last=p.i==p.n-1,y=scrollY,off=last?all('#shop')[0].getBoundingClientRect().top:0;
    root.dataset.side=to;note();marks();
    root.style.scrollBehavior='auto';
    var v=all('[data-sec]').filter(function(s){return s.offsetParent!==null});
    if(hero)scrollTo(0,y);else if(last)scrollBy(0,$('shop').getBoundingClientRect().top-off);else scrollTo(0,v[Math.min(p.i,v.length-2)].getBoundingClientRect().top+scrollY-90);
    root.style.scrollBehavior='';perch();if(window.newtReset)newtReset()};
  if(rm||!$('flood').animate){swap();return}
  busy=true;var f=$('flood');f.className='flood '+(to=='pool'?'w':'f');f.style.visibility='visible';
  var g=f.firstElementChild;
  g.animate([{transform:'translateY(88%)'},{transform:'translateY(-16.7%)'}],{duration:760,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'}).onfinish=function(){
    swap();
    f.animate([{opacity:1},{opacity:0}],{duration:420,delay:60,easing:'ease-out',fill:'backwards'}).onfinish=function(){f.style.visibility='hidden';busy=false};
  };
};
all('[data-to]').forEach(function(b){b.addEventListener('click',function(){turn(b.dataset.to)})});
/* on a phone the newt lies on top of the switch */
var perch=function(){document.querySelector('.bask').style.setProperty('--sw',(document.querySelector('.big-switch').offsetTop-58)+'px')};perch();addEventListener('resize',perch);addEventListener('load',perch);if(document.fonts)document.fonts.ready.then(perch);
/* small switch appears once the big one has scrolled off */
var bs=document.querySelector('.big-switch');
if(window.IntersectionObserver)new IntersectionObserver(function(e){$('top').classList.toggle('past',!e[0].isIntersecting)},{rootMargin:'-90px 0px 0px'}).observe(bs);
/* questions become tabs */
all('[data-tabs]').forEach(function(w,wi){
  var A=all('.ans',w),L=document.createElement('div'),P=document.createElement('div');L.className='tablist';L.setAttribute('role','tablist');L.setAttribute('aria-orientation','vertical');P.className='panels';
  var B=A.map(function(a,i){var b=document.createElement('button');b.type='button';b.id='t'+wi+i;b.setAttribute('role','tab');b.innerHTML=a.querySelector('h3').innerHTML;b.setAttribute('aria-controls','p'+wi+i);a.id='p'+wi+i;a.setAttribute('role','tabpanel');a.setAttribute('aria-labelledby',b.id);
    b.onclick=function(){pick(i)};L.appendChild(b);P.appendChild(a);return b});
  var pick=function(i,f){B.forEach(function(b,n){b.setAttribute('aria-selected',n==i);b.tabIndex=n==i?0:-1;A[n].hidden=n!=i});if(f)B[i].focus()};
  L.addEventListener('keydown',function(e){var i=B.indexOf(document.activeElement),k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();pick((i+k+B.length)%B.length,1)}});
  w.appendChild(L);w.appendChild(P);w.classList.add('on');pick(0)});
/* ---- the newt ---- */
var bask=$('bask');
var wake;bask.addEventListener('click',function(){bask.classList.toggle('up');clearTimeout(wake);wake=setTimeout(function(){bask.classList.remove('up')},2600)});
bask.addEventListener('pointerenter',function(){bask.classList.add('up')});bask.addEventListener('pointerleave',function(){clearTimeout(wake);wake=setTimeout(function(){bask.classList.remove('up')},900)});
var pu=document.querySelector('.pu');
addEventListener('pointermove',function(e){if(rm)return;var b=$('peek').getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;var a=Math.atan2(e.clientY-b.top-20,e.clientX-b.left-b.width/2);pu.setAttribute('transform','translate('+Math.cos(a)*4+' '+Math.sin(a)*4+')')},{passive:true});
var svg=$('swim'),hero=$('hero'),NS='http://www.w3.org/2000/svg',N=26,seg,pts,W,H,S,box,tx,ty,ph=0,ptr=0,last=0,vis=true,t0=0;
var mk=function(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);svg.appendChild(e);return e};
var rip=[0,1,2,3].map(function(){return mk('circle',{fill:'none',stroke:'#7fd3e6','stroke-width':3,opacity:0})}),ripI=0;
var shade=mk('path',{fill:'#063a52',opacity:.32});var legs=[0,1,2,3].map(function(){return{a:mk('path',{fill:'none',stroke:'#e9a51c','stroke-linecap':'round','stroke-linejoin':'round'}),f:mk('path',{fill:'none',stroke:'#e9a51c','stroke-linecap':'round'})}});
var body=mk('path',{fill:'#ffc83d'}),fin=mk('path',{fill:'none',stroke:'#e9a51c','stroke-linecap':'round'});
var spots=[0,1,2,3,4,5,6,7,8].map(function(){return mk('circle',{fill:'#d9340f',stroke:'#7a1c06'})});
var eyes=[0,1].map(function(){return{b:mk('circle',{fill:'#ffc83d'}),w:mk('circle',{fill:'#fff'}),p:mk('circle',{fill:'#2b1408'}),g:mk('circle',{fill:'#fff'})}}),nos=[0,1].map(function(){return mk('circle',{fill:'#7a4a08'})}),mouth=mk('path',{fill:'none',stroke:'#7a4a08','stroke-linecap':'round'});
/* half-width of the body from nose to tail tip */
var prof=[[0,8],[.04,17],[.09,22],[.15,20],[.2,14],[.27,18],[.36,21],[.45,18],[.52,12],[.62,9],[.8,7],[.93,4],[1,1]];
var wid=function(t){for(var i=1;i<prof.length;i++)if(t<=prof[i][0]){var a=prof[i-1],b=prof[i],k=(t-a[0])/(b[0]-a[0]);k=k*k*(3-2*k);return a[1]+(b[1]-a[1])*k}return 1};
var size=function(){var r=hero.getBoundingClientRect();W=r.width;H=r.height;S=W<560?.62:W<1000?.8:1.08;seg=13*S;
  box=W<=820?{x0:40,x1:W-40,y0:H-Math.min(380,W*.9),y1:H-26}:{x0:W*.47,x1:W-40,y0:50,y1:H-50}};
window.newtReset=function(){size();pts=[];for(var i=0;i<N;i++)pts.push({x:box.x0+(box.x1-box.x0)*.2+(N-i)*seg*.6-120*S,y:box.y1-30});aim()};
var aim=function(){tx=box.x0+Math.random()*(box.x1-box.x0);ty=box.y0+Math.random()*(box.y1-box.y0);t0=0};
var draw=function(){
  var L=[],R=[],dir=[],i,p,q,a,w,O=[];
  for(i=0;i<N;i++){p=pts[Math.max(0,i-1)];q=pts[Math.min(N-1,i+1)];dir.push(Math.atan2(p.y-q.y,p.x-q.x));
    var sw=Math.sin(ph-i*.42)*Math.min(1,i/9)*(i>12?11:5)*S;O.push({x:pts[i].x-Math.sin(dir[i])*sw,y:pts[i].y+Math.cos(dir[i])*sw})}
  for(i=0;i<N;i++){a=dir[i];w=wid(i/(N-1))*S;L.push([O[i].x-Math.sin(a)*w,O[i].y+Math.cos(a)*w]);R.push([O[i].x+Math.sin(a)*w,O[i].y-Math.cos(a)*w])}
  var nose=[O[0].x+Math.cos(dir[0])*9*S,O[0].y+Math.sin(dir[0])*9*S],P=[nose].concat(L,R.reverse()),d='';
  for(i=0;i<P.length;i++){var c=P[i],n=P[(i+1)%P.length],m=[(c[0]+n[0])/2,(c[1]+n[1])/2];d+=i?'Q'+c.map(f1)+' '+m.map(f1):'M'+m.map(f1)}
  d+='Q'+P[0].map(f1)+' '+[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2].map(f1)+'Z';body.setAttribute('d',d);shade.setAttribute('d',d);shade.setAttribute('transform','translate('+16*S+' '+26*S+')');
  d='';for(i=14;i<N-1;i++)d+=(i==14?'M':'L')+f1(O[i].x)+' '+f1(O[i].y);fin.setAttribute('d',d);fin.setAttribute('stroke-width',4*S);
  [[6,1,0],[6,-1,2.6],[12,1,3.4],[12,-1,.8]].forEach(function(l,k){var o=O[l[0]],a=dir[l[0]],s=l[1],sw=Math.sin(ph*.5+l[2])*.38,b=a+s*(Math.PI*.62+sw),w=wid(l[0]/(N-1))*S*.6,x0=o.x-Math.sin(a)*w*s,y0=o.y+Math.cos(a)*w*s,x1=x0+Math.cos(b)*26*S,y1=y0+Math.sin(b)*26*S,b2=b+s*(l[0]<9?-.85:.6),x2=x1+Math.cos(b2)*20*S,y2=y1+Math.sin(b2)*20*S;
    legs[k].a.setAttribute('d','M'+[x0,y0].map(f1)+'Q'+[x1,y1].map(f1)+' '+[x2,y2].map(f1));legs[k].a.setAttribute('stroke-width',11*S);
    var t='';[-.7,-.2,.3,.8].forEach(function(z){t+='M'+[x2,y2].map(f1)+'l'+f1(Math.cos(b2+z)*11*S)+' '+f1(Math.sin(b2+z)*11*S)});legs[k].f.setAttribute('d',t);legs[k].f.setAttribute('stroke-width',4.6*S)});
  [[4,6],[7,-8],[8,8],[10,-3],[11,9],[13,-5],[15,2],[18,-1],[21,1]].forEach(function(z,k){var o=O[z[0]],a=dir[z[0]];spots[k].setAttribute('cx',f1(o.x-Math.sin(a)*z[1]*S));spots[k].setAttribute('cy',f1(o.y+Math.cos(a)*z[1]*S));spots[k].setAttribute('r',(k<5?4.6:k<7?3.6:2.4)*S);spots[k].setAttribute('stroke-width',2*S)});
  var h=O[1],a=dir[1];
  [1,-1].forEach(function(s,k){var ex=h.x+Math.cos(a)*-3*S-Math.sin(a)*17*S*s,ey=h.y+Math.sin(a)*-3*S+Math.cos(a)*17*S*s,g=Math.atan2(ty-ey,tx-ex),e=eyes[k];
    set(e.b,ex,ey,11.5);set(e.w,ex,ey,8.4);set(e.p,ex+Math.cos(g)*2.6*S,ey+Math.sin(g)*2.6*S,5.4);set(e.g,ex+Math.cos(g)*2.6*S+1.8*S,ey+Math.sin(g)*2.6*S-1.8*S,1.7);
    set(nos[k],h.x+Math.cos(a)*17*S-Math.sin(a)*4*S*s,h.y+Math.sin(a)*17*S+Math.cos(a)*4*S*s,1.5)});
  mouth.setAttribute('d','');
};
var f1=function(v){return Math.round(v*10)/10},set=function(e,x,y,r){e.setAttribute('cx',f1(x));e.setAttribute('cy',f1(y));e.setAttribute('r',f1(r*S))};
var step=function(k){
  var h=pts[0],dx=tx-h.x,dy=ty-h.y,D=Math.hypot(dx,dy),cur=Math.atan2(h.y-pts[2].y,h.x-pts[2].x),want=Math.atan2(dy,dx),df=Math.atan2(Math.sin(want-cur),Math.cos(want-cur)),sp=(ptr>0?3.4:1.7)*S*k;
  t0+=k;if(D<46*S||t0>420){if(ptr>0&&D<46*S)sp=.35*S;else aim()}
  var a=cur+Math.max(-.055*k,Math.min(.055*k,df));h.x+=Math.cos(a)*sp;h.y+=Math.sin(a)*sp;ph+=(.07+sp*.045)*k;ptr-=k;
  for(var i=1;i<N;i++){var p=pts[i-1],q=pts[i],x=q.x-p.x,y=q.y-p.y,l=Math.hypot(x,y)||1;q.x=p.x+x/l*seg;q.y=p.y+y/l*seg}
};
newtReset();for(var z=0;z<200;z++)step(1);draw();
addEventListener('resize',function(){size();aim();if(rm)draw()});
var near=function(x,y){var r=hero.getBoundingClientRect();x-=r.left;y-=r.top;if(y>H||y<0)return false;tx=Math.max(box.x0,Math.min(box.x1,x));ty=Math.max(box.y0,Math.min(box.y1,y));ptr=150;t0=0;return{x:x,y:y}};
if(!rm){
  hero.addEventListener('pointermove',function(e){if(e.pointerType!='touch')near(e.clientX,e.clientY)},{passive:true});
  hero.addEventListener('pointerdown',function(e){var p=near(e.clientX,e.clientY);if(!p||root.dataset.side!='pool'||e.target.closest('button,a'))return;var c=rip[ripI++%4];c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.animate([{r:'4px',opacity:.9},{r:'90px',opacity:0}],{duration:1100,easing:'ease-out'})},{passive:true});
  if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(hero);
  var loop=function(t){var k=Math.min(3,(t-last)/16.7||1);last=t;if(vis&&!document.hidden&&root.dataset.side=='pool'){step(k);draw()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
})();
