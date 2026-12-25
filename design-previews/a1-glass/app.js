(function(){
var d=document,wall=d.getElementById('wall'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var panes=[].slice.call(d.querySelectorAll('.pane')),hs=[].slice.call(d.querySelectorAll('.h')),G=[],B=[],vh=1,vw=1,max=1,q=0;
/* no two lites are set perfectly flat, so each one catches the sky from a slightly different angle */
panes.forEach(function(p,i){var a=Math.sin(i*12.9898)*43758.5453,b=Math.sin(i*78.233)*12543.21;a-=Math.floor(a);b-=Math.floor(b);
  p._ox=(a-.5)*34;p._oy=(b-.5)*30;p._ro=(a-.5)*.9;p._s=p.querySelector('.sky');p._i=p.classList.contains('pho')&&p.querySelector('.in img')});
function measure(){vh=innerHeight;vw=wall.clientWidth;var top=wall.getBoundingClientRect().top+scrollY;max=Math.max(1,d.documentElement.scrollHeight-vh);
  G=panes.map(function(p){return{p:p,t:top+p.offsetTop,h:p.offsetHeight,x:p.offsetLeft+p.offsetWidth/2}});
  B=hs.filter(function(b){return b.offsetWidth}).map(function(b){return{b:b,t:top+b.offsetTop+b.offsetHeight/2}});
  var s=panes[0]._s;s&&(G.sky=s.offsetHeight);draw()}
function draw(){q=0;var y=Math.max(0,scrollY),a=G.sky*.13,drift=still?-a:-a-(y/max)*(G.sky-vh*1.08-a);
  G.forEach(function(g){if(g.t+g.h<y-160||g.t>y+vh+160)return;var p=g.p;
    if(p._s)p._s.style.transform='translate3d('+p._ox.toFixed(1)+'px,'+(drift+p._oy).toFixed(1)+'px,0) rotate('+p._ro.toFixed(2)+'deg)';
    if(p._i){var dy=(g.t+g.h/2-y-vh/2)/vh,dx=(g.x/vw-.5);p.style.setProperty('--r',Math.min(.62,.06+dy*dy*1.15+dx*dx*.5).toFixed(3));
      if(!still)p._i.style.transform='translate3d(0,'+(Math.max(-1,Math.min(1,dy))*-g.h*.045).toFixed(1)+'px,0)'}});
  B.forEach(function(o){var k=(y+vh/2-o.t)/(vh/2);if(k>1.3||k<-1.3)return;k=Math.max(-1,Math.min(1,k));o.b.style.setProperty('--k',k.toFixed(3));o.b.classList.toggle('lo',k<0)})}
function ask(){if(!q)q=requestAnimationFrame(draw)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',measure);addEventListener('load',measure);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
if(window.ResizeObserver)new ResizeObserver(measure).observe(wall);measure();

/* touch a pane and it goes clear */
[].forEach.call(d.querySelectorAll('[data-see]'),function(p){var b=d.createElement('button');b.type='button';b.className='see';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Clear the glass: '+p.dataset.see);p.appendChild(b);
  var held=false,over=false;function set(){p.classList.toggle('on',held||over);b.setAttribute('aria-pressed',String(held))}
  p.addEventListener('pointerenter',function(e){if(e.pointerType=='mouse'){over=true;set()}});p.addEventListener('pointerleave',function(e){if(e.pointerType=='mouse'){over=false;set()}});
  b.addEventListener('click',function(){held=!held;set()});b.addEventListener('focus',function(){if(b.matches(':focus-visible')){over=true;set()}});b.addEventListener('blur',function(){over=false;set()})});

/* the opening, drawn to scale beside a 36 x 80 door */
var f=d.getElementById('form'),W=f.elements.w,H=f.elements.h,msg=d.getElementById('msg'),$=function(i){return d.getElementById(i)};
function num(i){var n=parseFloat(i.value);return n>0&&n<=1200?n:0}
function at(e,o){for(var k in o)e.setAttribute(k,o[k])}
function size(){var w=num(W),h=num(H);if(!w||!h)return;var s=Math.min(2,320/(w+36+18),290/Math.max(h,80)),dw=36*s,dh=80*s,x=(360-(w+36+18)*s)/2,g=312,X=x+(36+18)*s,pw=w*s,ph=h*s,c=Math.min(pw,ph);
  at($('dd'),{x:x,y:g-dh,width:dw,height:dh});at($('dh'),{d:'M'+(x+dw*.85)+' '+(g-dh*.5)+'v'+dh*.09});at($('dg'),{x:X,y:g-ph,width:pw,height:ph});
  at($('dl'),{d:'M'+(X+c*.16)+' '+(g-ph+c*.52)+'l'+c*.34+' '+-c*.36+'M'+(X+c*.16)+' '+(g-ph+c*.74)+'l'+c*.56+' '+-c*.58});$('dt').textContent=w+' by '+h+' inches, next to an ordinary\u00a0door.'}
W.addEventListener('input',size);H.addEventListener('input',size);size();
f.addEventListener('submit',function(e){e.preventDefault();var bad=[];[[W,num(W),'the width'],[H,num(H),'the height'],[f.elements.n,f.elements.n.value.trim(),'your name'],[f.elements.t,f.elements.t.value.replace(/\D/g,'').length>=10,'a phone number with the area code']].forEach(function(a){a[0].setAttribute('aria-invalid',String(!a[1]));if(!a[1])bad.push(a)});
  if(bad.length){var l=bad.map(function(a){return a[2]});msg.textContent='We still need '+(l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0])+'.';bad[0][0].focus();return}
  msg.innerHTML='This is a design preview, so nothing was sent. To reach the shop, call <a href="tel:+16784236429">678-423-6429</a>.';msg.focus()});
})();
