(function(){
  var d=document,NS='http://www.w3.org/2000/svg',still=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(i){return d.getElementById(i)};
  var each=function(s,f){[].forEach.call(d.querySelectorAll(s),f)};

  /* ---- their name goes on the building, all the way down the page ---- */
  var nm=$('nm'),name='Your Place',done=false;
  function put(){name=nm.value.replace(/\s+/g,' ').trim()||'Your Place';
    each('text.nm',function(t){t.textContent=name;var f=Math.min(40,Math.floor(470/Math.max(name.length*.98,1)));t.setAttribute('font-size',f);t.setAttribute('y',(173+f*.33).toFixed(1)) });
    each('.nm-t',function(t){t.textContent=nm.value.trim()?name:'your place'});
    nm.style.setProperty('--k',Math.min(1,14.5/Math.max(1,nm.value.length)))}
  nm.addEventListener('input',put);nm.addEventListener('keydown',function(e){if(e.key==='Enter')nm.blur()});put();

  /* ---- where you are on the job ---- */
  if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(e){var a=d.querySelector('.top nav a[href="#'+e.target.id+'"]');a.classList.toggle('now',e.isIntersecting)})},{rootMargin:'-45% 0px -50%'});
    each('.stage,.open',function(s){io.observe(s)})}

  /* ---- the ribbon ties itself round their sign ---- */
  var LINES={d:'M1480 250C1410 205 1250 170 1100 170C940 170 650 240 540 280C450 305 220 310 150 314C80 320 50 340 40 366C20 410 60 496 120 512C180 522 230 500 280 502C340 505 390 518 430 530C480 545 600 570 620 626V690',
             m:'M400 232C370 262 260 262 190 262C140 262 80 268 62 280C36 292 24 325 24 350C24 385 26 412 40 428C70 456 100 452 130 452C175 452 220 438 260 440C300 442 326 460 338 480C348 500 345 530 345 562'};
  if(!still){['d','m'].forEach(function(k){
    var s=d.querySelector('.scene.'+k);if(!s||!s.getBoundingClientRect().width)return;
    var defs=d.createElementNS(NS,'defs');defs.innerHTML='<mask id="t-'+k+'" maskUnits="userSpaceOnUse" x="-40" y="-40" width="1560" height="760"><path d="'+LINES[k]+'" fill="none" stroke="#fff" stroke-width="'+(k==='d'?96:62)+'" pathLength="1" stroke-dasharray="1 1.1" stroke-dashoffset="1"/></mask>';
    s.insertBefore(defs,s.firstChild);var g=s.querySelectorAll('.tie');[].forEach.call(g,function(x){x.setAttribute('mask','url(#t-'+k+')')});
    var a=defs.querySelector('path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1900,delay:250,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'});
    a.onfinish=function(){[].forEach.call(g,function(x){x.removeAttribute('mask')});defs.remove()}})}

  /* ---- opening day: a ribbon with some weight to it ---- */
  var day=$('day'),open=$('open'),ropes=$('ropes'),bow=$('bow'),bits=$('bits'),sc=$('scissors'),btn=$('cut');
  var FLOOR=636,X0=300,X1=1140,N=43,rest=0,P=[],A=null,B=null,raf=0;
  var RIB='#1769e0',LT='#6fb0ff',DK='#0c47a6';
  function sagY(x){var u=(x-X0)/(X1-X0);return 482+4*36*u*(1-u)}
  function mk(){P=[];for(var i=0;i<N;i++){var x=X0+(X1-X0)*i/(N-1),y=sagY(x);P.push({x:x,y:y,px:x,py:y})}rest=(X1-X0)/(N-1)*1.004;A=[P];B=null}
  function band(p,w,tw){ // same satin as the rest of the page
    var L=[],out='',cur=[],face=1,n=p.length;
    function flush(){if(cur.length>1){var f=function(a,b){var l='',r='';cur.forEach(function(c){l+='L'+(c.x+c.nx*c.h*a).toFixed(1)+' '+(c.y+c.ny*c.h*a).toFixed(1);r='L'+(c.x+c.nx*c.h*b).toFixed(1)+' '+(c.y+c.ny*c.h*b).toFixed(1)+r});return'M'+l.slice(1)+r+'Z'};
      out+='<path fill="'+(face>0?RIB:DK)+'" d="'+f(-1,1)+'"/>'+(face>0?'<path fill="'+LT+'" opacity=".55" d="'+f(-.62,-.22)+'"/>':'')}}
    p.forEach(function(c,i){var a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,h=w/2*Math.cos(tw(i/(n-1))),s=h>=0?1:-1;
      var q={x:c.x,y:c.y,nx:-dy/l,ny:dx/l,h:h};
      if(s!==face&&cur.length){cur.push({x:q.x,y:q.y,nx:q.nx,ny:q.ny,h:0});flush();cur=[{x:q.x,y:q.y,nx:q.nx,ny:q.ny,h:0}]}
      face=s;cur.push(q)});flush();return out}
  function draw(k){ropes.innerHTML=A.map(function(r,j){return band(r,40,function(t){var u=j?1-t:t;return A.length>1?k*2.7*u*u:0})}).join('');
    if(B){var c=B.r[B.i],e=B.r[Math.min(B.r.length-1,B.i+2)];bow.setAttribute('transform','translate('+(c.x-720).toFixed(1)+' '+(Math.min(c.y,590)-516).toFixed(1)+') rotate('+(B.a||0).toFixed(1)+' 720 516)')}}
  function step(){A.forEach(function(r,j){var pin=j?r.length-1:0;
      r.forEach(function(c,i){if(i===pin)return;var vx=(c.x-c.px)*.985,vy=(c.y-c.py)*.985;c.px=c.x;c.py=c.y;c.x+=vx;c.y+=vy+.42;if(c.y>FLOOR){c.y=FLOOR;c.px=c.x-(c.x-c.px)*.35}});
      for(var k=0;k<14;k++){for(var i=0;i<r.length-1;i++){var a=r[i],b=r[i+1],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,f=(l-rest)/l/2,ma=i===pin?0:i+1===pin?2:1,mb=i+1===pin?0:i===pin?2:1;a.x+=dx*f*ma;a.y+=dy*f*ma;b.x-=dx*f*mb;b.y-=dy*f*mb}
        r.forEach(function(c,i){if(i!==pin&&c.y>FLOOR)c.y=FLOOR})}});
    if(B)B.a=(B.a||0)+((B.r[B.i].y>560?-16:-34)-(B.a||0))*.05}
  function place(x,y,o){sc.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(o||0)+')')}
  function home(){innerWidth>820?place(1290,520,24):place(-900,0,0)}
  function cut(x){if(done)return;done=true;var in_=innerWidth>820?70:120;x=Math.max(X0+in_,Math.min(X1-in_,x));
    if(Math.abs(x-720)<34)x=x<720?682:758;
    var i=Math.round((x-X0)/(X1-X0)*(N-1)),l=P.slice(0,i+1),r=P.slice(i+1);A=[l,r];
    B=x<720?{r:r,i:Math.round((720-r[0].x)/rest)}:{r:l,i:Math.round((720-X0)/rest)};
    l[l.length-1].px+=2.5;r[0].px-=2.5;
    place(x,sagY(x)+58,0);sc.classList.add('snip');open.classList.add('cutdone');
    $('oh').textContent='You’re open.';$('op').textContent='Now somebody has to keep the windows clean.';$('osay').textContent='The ribbon is cut. '+name+' is open.';btn.textContent='Tie it back up';
    if(still){for(var q=0;q<420;q++)step();draw(1);home();return}
    for(var s='',k=0;k<9;k++)s+='<rect width="'+(9+k%3*5)+'" height="9" fill="'+[RIB,LT,DK][k%3]+'"/>';bits.innerHTML=s;
    [].forEach.call(bits.children,function(b,k){var vx=(k-4)*17,up=30+k%4*22;b.animate([{transform:'translate('+x+'px,'+sagY(x)+'px)'},{transform:'translate('+(x+vx)+'px,'+(sagY(x)-up)+'px) rotate('+k*70+'deg)',offset:.3,easing:'ease-in'},{transform:'translate('+(x+vx*1.9)+'px,626px) rotate('+k*170+'deg)'}],{duration:1100+k*60,easing:'ease-out',fill:'forwards'})});
    var n=0;cancelAnimationFrame(raf);var last=0,acc=0;
    raf=requestAnimationFrame(function go(t){if(!last)last=t;acc+=Math.min(50,t-last);last=t;while(acc>=16){step();n++;acc-=16}draw(Math.min(1,n/40));if(n===34){sc.classList.remove('snip');home()}if(n<330)raf=requestAnimationFrame(go)})}
  function tie(){done=false;cancelAnimationFrame(raf);open.classList.remove('cutdone');sc.classList.remove('snip');bits.innerHTML='';bow.removeAttribute('transform');mk();draw(0);home();
    $('oh').textContent='Your turn.';$('op').textContent='Pick a spot on the ribbon and cut it.';btn.textContent='Cut the ribbon';$('osay').textContent='The ribbon is back up.'}
  if(day){mk();draw(0);home();
    var at=function(e){var p=day.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(day.getScreenCTM().inverse())};
    btn.addEventListener('click',function(){done?tie():cut(650)});
    day.addEventListener('pointermove',function(e){if(done||e.pointerType!=='mouse')return;open.classList.add('live');var p=at(e);place(p.x,p.y+90,0)});
    day.addEventListener('pointerleave',function(){open.classList.remove('live');if(!done)home()});
    day.addEventListener('click',function(e){if(done)return;var p=at(e);if(p.x>X0-20&&p.x<X1+20&&Math.abs(p.y-sagY(Math.max(X0,Math.min(X1,p.x))))<80)cut(p.x)})}
})();
