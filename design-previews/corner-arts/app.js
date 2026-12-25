(function(){
'use strict';
var d=document,$=function(s,e){return(e||d).querySelector(s)},$$=function(s,e){return[].slice.call((e||d).querySelectorAll(s))};
var table=$('.table'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:700px)');

/* dates that go stale take themselves down; today's hours are underlined */
var now=new Date();$$('[data-until]').forEach(function(e){if(now>=new Date(e.dataset.until+'T00:00'))e.hidden=true,e.style.display='none'});
$$('[data-d]').forEach(function(e){if(e.dataset.d.split(' ').indexOf(String(now.getDay()))>-1)e.classList.add('today')});

/* the corner for the part of the table you are looking at stays lifted */
var spots=['classes','gallery','shop','visit'].map(function(i){return d.getElementById(i)}).filter(Boolean);
if(spots.length){var tick=0,look=function(){tick=0;var m=innerHeight*.55,on='';spots.forEach(function(s){if(s.getBoundingClientRect().top<m)on=s.id});
  $$('.corner').forEach(function(c){if(c.hash==='#'+on&&on)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')})};
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(look)},{passive:true});look()}

/* the small phone strip steps aside while the big number is on screen */
if($('.phone')&&window.IntersectionObserver)new IntersectionObserver(function(e){$('.ring').classList.toggle('away',e[0].isIntersecting)},{rootMargin:'0px 0px -12% 0px',threshold:.6}).observe($('.phone'));

/* ---------- paint: lives on the table itself, in strips that are made when they are first touched ---------- */
var TH=512,K=Math.min(devicePixelRatio||1,1.5),coat=d.createElement('div'),tiles={};coat.className='coat';coat.setAttribute('aria-hidden','true');table.appendChild(coat);
function tile(i,make){var t=tiles[i];if(t||!make)return t;var c=d.createElement('canvas'),w=table.clientWidth;c.width=Math.round(w*K);c.height=TH*K;c.style.cssText='width:'+w+'px;height:'+TH+'px;top:'+i*TH+'px';coat.appendChild(c);
  t=c.getContext('2d',{willReadFrequently:true});t.setTransform(K,0,0,K,0,-i*TH*K);t.lineCap='round';return tiles[i]=t}
function on(y0,y1,fn,make){for(var i=Math.max(0,Math.floor(y0/TH));i<=Math.floor(y1/TH);i++){var t=tile(i,make);if(t)fn(t,i)}}
function origin(){var r=table.getBoundingClientRect();return[r.left,r.top]}
function sample(x,y){var i=Math.floor(y/TH),t=tiles[i];if(!t||x<0||y<0)return null;var p=t.getImageData(Math.round(x*K),Math.round((y-i*TH)*K),1,1).data;return p[3]>120?p:null}
function mixed(a,b,t){return[0,1,2].map(function(k){return Math.exp(Math.log(a[k]+4)*(1-t)+Math.log(b[k]+4)*t)-4})}   /* pigments darken each other, so yellow and blue make green */
var PAINT={marigold:[246,170,28],tomato:[226,78,38],purple:[112,66,150],sky:[58,150,214],leaf:[98,166,52],white:[252,249,243]},NAME={marigold:'Marigold',tomato:'Red',purple:'Purple',sky:'Blue',leaf:'Green',white:'White'};
var color='marigold',sponge=false,S=null;
function start(x,y,p){var R=(small.matches?12:17),n=Math.round(R*1.5),h=[],hue=0;
  for(var i=0;i<n;i++){var v=(i/(n-1))*2-1,e=Math.pow(Math.abs(v),3);hue=hue*.55+(Math.random()-.5)*26;   /* a flat row of hairs, each with a little more or less paint than the next */
    h.push({v:v+(Math.random()-.5)*.05,u:(Math.random()-.5)*.5-e*.5,j:hue,f:(.7+Math.random()*.5)*(1-e*.38),w:2*R/n*(.95+Math.random()*.5),c:PAINT[color].slice(),x:null,y:0})}
  S={x:x,y:y,x0:x,y0:y,tx:x,ty:y,R:R,h:h,a:null,run:0,p:p||.5,n:0,v:0,t:performance.now()};if(sponge)wipeAt(x,y,small.matches?26:36);else press(x,y)}
function press(x,y){var R=S.R;shade(x-R*.2+1.5,y+R*.2+2.5,x+R*.2+1.6,y-R*.2+2.6,R*1.5);on(y-R*2,y+R*2,function(t){t.save();t.translate(x,y);t.rotate(-.9);t.fillStyle=css(PAINT[color],0);t.beginPath();
    for(var i=0;i<=14;i++){var a=i/14*6.2832,r=1+.07*Math.sin(i*2.7+x);t.lineTo(Math.cos(a)*R*.95*r,Math.sin(a)*R*.72*r)}t.fill();
    S.h.forEach(function(b){if(Math.abs(b.v)>.8)return;var k=Math.sqrt(1-b.v*b.v)*R*.8;t.strokeStyle=css(b.c,b.j);t.lineWidth=b.w*.7;t.beginPath();t.moveTo(-k,b.v*R*.66);t.lineTo(k*.9,b.v*R*.66);t.stroke()});t.restore()},1)}
function css(c,j){return'rgb('+c.map(function(v){return Math.max(0,Math.min(255,Math.round(v+j)))}).join()+')'}
function shade(x0,y0,x1,y1,w){on(Math.min(y0,y1)-w,Math.max(y0,y1)+w,function(t){t.globalCompositeOperation='destination-over';t.strokeStyle='rgba(28,10,40,.09)';t.lineWidth=w;t.beginPath();t.moveTo(x0,y0);t.lineTo(x1,y1);t.stroke();t.globalCompositeOperation='source-over'},1)}
function move(x,y,p){if(!S)return;S.p=p||.5;var q=performance.now(),L=Math.hypot(x-S.tx,y-S.ty);S.v=S.v*.7+.3*L/Math.max(4,q-S.t);S.t=q;S.tx=x;S.ty=y;var g=0;
  while(g++<400){var dx=S.tx-S.x,dy=S.ty-S.y,l=Math.hypot(dx,dy);if(l<2.4)break;var s=Math.min(3.4,l),nx=S.x+dx/l*s,ny=S.y+dy/l*s;
    if(sponge)wipeAt(nx,ny,small.matches?26:36);else drag(nx,ny,Math.atan2(dy,dx),s);S.x=nx;S.y=ny}}
function turn(a,b,t){var k=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+k*t}
function drag(x,y,a,s){S.a=S.a==null?a:turn(S.a,a,.17);S.run+=s;S.n++;
  var ca=Math.cos(S.a),sa=Math.sin(S.a),spread=S.R*(1.12-Math.min(.42,S.v*.16))*(.72+S.p*.56),left=1-S.run/(small.matches?760:1150);
  if(S.n%4===0)[-.6,0,.6].forEach(function(o){var c=sample(x-sa*o*spread+ca*4,y+ca*o*spread+sa*4);if(c)S.h.forEach(function(b){if(Math.abs(b.v-o)<.42)b.c=mixed(b.c,c,.085)})});
  if(left>.2)shade(S.x+1.3,S.y+2.4,x+1.3,y+2.4,spread*1.85);
  var lit=sa*.55-ca*.83;
  on(Math.min(y,S.y)-S.R*2,Math.max(y,S.y)+S.R*2,function(t){S.h.forEach(function(b){
    var bx=x+ca*b.u*S.R-sa*b.v*spread,by=y+sa*b.u*S.R+ca*b.v*spread;b.nx=bx;b.ny=by;
    if(b.x==null){b.sx=bx;b.sy=by;return}var wet=left*b.f*1.8;if(wet<.8&&noise(bx,by)>wet*1.2+.05)return;
    var rim=Math.max(0,Math.abs(b.v)-.72)/.28;t.strokeStyle=css(b.c,b.j+(b.v>0?1:-1)*rim*lit*26);t.lineWidth=b.w*(wet<.6?.8:1.2);t.beginPath();t.moveTo(b.x,b.y);t.lineTo(bx,by);t.stroke()})},1);
  S.h.forEach(function(b){b.x=b.nx;b.y=b.ny});
  if(S.v>2.4&&left>.4&&Math.random()<.05){var r=1+Math.random()*3,qx=x+ca*30+(Math.random()-.5)*70,qy=y+sa*30+(Math.random()-.5)*70;on(qy-5,qy+5,function(t){t.fillStyle=css(PAINT[color],0);t.beginPath();t.arc(qx,qy,r,0,7);t.fill()},1)}}
function noise(x,y){x=Math.floor(x/1.7);y=Math.floor(y/1.7);var n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}   /* the tooth of the paper */
function wipeAt(x,y,r){on(y-r,y+r,function(t){t.globalCompositeOperation='destination-out';var g=t.createRadialGradient(x,y,r*.55,x,y,r);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');t.fillStyle=g;t.fillRect(x-r,y-r,r*2,r*2);t.globalCompositeOperation='source-over'})}
function clear(){Object.keys(tiles).forEach(function(k){tiles[k].canvas.remove()});tiles={}}
function wipeAll(){if(!Object.keys(tiles).length){say('The table is already clean.');return}
  say('Table wiped clean.');if(calm){clear();return}
  var im=new Image(),o=origin(),W=innerWidth,H=innerHeight,r=Math.max(70,H/9),t0=performance.now(),T=950,lx,ly;im.src='img/sponge.webp';im.alt='';im.className='wand sp';d.body.appendChild(im);
  (function go(t){var k=Math.min(1,(t-t0)/T),row=k*4.999,f=row%1,x=(Math.floor(row)%2?1-f:f)*(W+120)-60,y=(Math.floor(row)+f*.6+.3)*H/5;
    if(lx!=null)for(var i=1;i<=8;i++)wipeAt(lx+(x-lx)*i/8-o[0],ly+(y-ly)*i/8-o[1],r);lx=x;ly=y;
    im.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.sin(row*6)*14+'deg) scale(1.5)';if(k<1)requestAnimationFrame(go);else{im.remove();clear()}})(t0)}

/* ---------- holding a brush ---------- */
var easel,wand,tray,live,kx,ky,down=false,home;
function say(t){if(live)live.textContent=t}
function pick(c,keys,from){if(easel){dip(c);return}home=from||null;color=c;sponge=false;
  easel=d.createElement('div');easel.className='easel';easel.tabIndex=0;easel.setAttribute('role','application');easel.setAttribute('aria-label','The table. Arrow keys move the brush, space puts it down or lifts it, Escape puts it back in the jar.');
  wand=new Image();wand.alt='';wand.className='wand';
  tray=d.createElement('div');tray.className='tray';tray.setAttribute('role','group');tray.setAttribute('aria-label','Paints');
  tray.innerHTML='<div class="in">'+Object.keys(PAINT).map(function(k){return'<button type="button" class="dab" data-c="'+k+'" aria-label="'+NAME[k]+' paint" style="--p:rgb('+PAINT[k]+')"></button>'}).join('')+
   '<button type="button" class="spg" aria-label="Sponge, to rub paint off" aria-pressed="false"><img src="img/sponge.webp" alt="" width="268" height="168"></button><button type="button" class="all">Wipe it all</button><button type="button" class="put">Put it back</button></div><span class="vh" role="status"></span>';
  d.body.appendChild(easel);d.body.appendChild(wand);d.body.appendChild(tray);live=$('[role=status]',tray);
  var last=0;tray.onpointerup=function(e){if(e.pointerType==='touch'){last=Date.now();act(e)}};tray.onclick=function(e){if(Date.now()-last>700)act(e)};   /* a tap right after a stroke does not always become a click */
  function act(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.c)dip(b.dataset.c);else if(b.classList.contains('spg')){sponge=true;tool()}else if(b.classList.contains('all'))wipeAll();else drop(e.type==='click'&&e.detail===0)}
  easel.onpointerdown=pd;easel.onpointermove=pm;easel.onpointerup=easel.onpointercancel=pu;easel.onkeydown=key;easel.onlostpointercapture=pu;
  kx=innerWidth/2;ky=innerHeight*.45;tool();if(keys)easel.focus();place(keys?kx:-999,ky)}
function tool(){$$('.dab',tray).forEach(function(b){b.setAttribute('aria-pressed',String(!sponge&&b.dataset.c===color))});$('.spg',tray).setAttribute('aria-pressed',String(sponge));
  wand.className='wand'+(sponge?' sp':'');wand.src=sponge?'img/sponge.webp':'img/brush-'+color+'.webp';$$('.jar .b').forEach(function(b){b.classList.toggle('gone',b.dataset.c===color&&!sponge)})}
function dip(c){color=c;sponge=false;tool();say(NAME[c]+' paint.')}
function drop(focus){if(!easel)return;pu();easel.remove();wand.remove();tray.remove();easel=null;$$('.jar .b').forEach(function(b){b.classList.remove('gone')});if(focus&&home)home.focus()}
var tilt=-52;
function place(x,y){kx=x;ky=y;var lean=S&&S.a!=null?Math.cos(S.a)*-12:0;tilt+=(-52+lean-tilt)*.15;wand.style.transform='translate('+x+'px,'+y+'px) rotate('+(sponge?-8:tilt)+'deg)'+(down?'':' translateX(5px)')}
var fingers={},two=null;
function pd(e){if(e.button>0)return;fingers[e.pointerId]=e.clientY;var ids=Object.keys(fingers);
  if(ids.length>1){S=null;down=false;two=avg();return}
  easel.setPointerCapture(e.pointerId);down=true;var o=origin();place(e.clientX,e.clientY);start(e.clientX-o[0],e.clientY-o[1],e.pointerType==='pen'?e.pressure:.5);e.preventDefault()}
function avg(){var k=Object.keys(fingers);return k.reduce(function(a,i){return a+fingers[i]},0)/k.length}
function pm(e){if(e.pointerId in fingers)fingers[e.pointerId]=e.clientY;
  if(two!=null){var a=avg();scrollBy({top:two-a,behavior:'instant'});two=a;return}
  var o=origin(),list=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!list.length)list=[e];if(down)list.forEach(function(q){move(q.clientX-o[0],q.clientY-o[1],q.pointerType==='pen'?q.pressure:.5)});place(e.clientX,e.clientY)}
function pu(e){if(e&&e.pointerId!=null)delete fingers[e.pointerId];else fingers={};if(!Object.keys(fingers).length)two=null;down=false;S=null;if(e&&e.type==='pointerup'&&e.pointerType==='touch'&&wand)wand.style.transform='translate(-999px,0)'}
function key(e){var m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],o=origin();
  if(e.key===' '){e.preventDefault();if(e.repeat)return;down=!down;if(down){start(kx-o[0],ky-o[1]);say('Brush down.')}else{S=null;say('Brush up.')}place(kx,ky);return}
  if(!m)return;e.preventDefault();var s=e.shiftKey?40:14,nx=Math.max(6,Math.min(innerWidth-6,kx+m[0]*s)),ny=ky+m[1]*s;
  if(ny<60||ny>innerHeight-160){scrollBy({top:m[1]*s,behavior:'instant'});ny=ky;o=origin()}if(down)move(nx-o[0],ny-o[1]);place(nx,ny)}
addEventListener('keydown',function(e){if(e.key==='Escape'&&easel)drop(true)});
var wide=innerWidth;addEventListener('resize',function(){if(innerWidth!==wide){wide=innerWidth;clear()}});
function nearest(j,e){var r=$('.glass',j).getBoundingClientRect(),a=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*57.2958,best,bd=999;$$('.b',j).forEach(function(b){var q=Math.abs((a-parseFloat(b.style.getPropertyValue('--t'))+540)%360-180);if(q<bd){bd=q;best=b}});return best}
$$('.jar').forEach(function(j){j.addEventListener('click',function(e){pick(e.detail===0?'marigold':nearest(j,e).dataset.c,e.detail===0,j);if(e.detail&&e.pointerType!=='touch')place(e.clientX,e.clientY)});
  j.addEventListener('pointermove',function(e){var n=nearest(j,e);$$('.b',j).forEach(function(b){b.classList.toggle('near',b===n)})})});
$$('.hint').forEach(function(h){h.hidden=false});

/* ---------- pushing paper: a piece trails from wherever you hold it, and takes its paint along ---------- */
var top=10;
function val(e,k){return parseFloat(e.style.getPropertyValue(k))||0}
function set(e,x,y,a){e.style.setProperty('--x',x+'px');e.style.setProperty('--y',y+'px');e.style.setProperty('--a',a+'deg')}
function frame(e){var r=e.getBoundingClientRect(),o=origin(),a=(val(e,'--r')+val(e,'--a'))*Math.PI/180;return{x:r.left+r.width/2-o[0],y:r.top+r.height/2-o[1],a:a,w:e.offsetWidth,h:e.offsetHeight,b:Math.hypot(e.offsetWidth,e.offsetHeight)/2+4}}
function shape(t,e,f){if(e.tagName==='IMG')t.drawImage(e,-f.w/2,-f.h/2,f.w,f.h);else if(e.classList.contains('l')){var s=getComputedStyle(e);t.font='900 '+s.fontSize+' "Londrina Solid"';t.textBaseline='alphabetic';t.textAlign='center';var m=t.measureText(e.textContent),q=m.fontBoundingBoxAscent-m.fontBoundingBoxDescent;t.fillText(e.textContent,0,q/2)}else t.fillRect(-f.w/2,-f.h/2,f.w,f.h)}
function lift(e){var f=frame(e),any=false;on(f.y-f.b,f.y+f.b,function(){any=true});if(!any)return;
  var c=d.createElement('canvas');c.width=Math.ceil(f.w*K);c.height=Math.ceil(f.h*K);var g=c.getContext('2d');g.setTransform(K,0,0,K,c.width/2,c.height/2);shape(g,e,f);g.globalCompositeOperation='source-in';
  var all=d.createElement('canvas');all.width=c.width;all.height=c.height;var ag=all.getContext('2d');ag.setTransform(K,0,0,K,c.width/2,c.height/2);ag.rotate(-f.a);
  on(f.y-f.b,f.y+f.b,function(t,i){ag.drawImage(t.canvas,-f.x,i*TH-f.y,t.canvas.width/K,TH)});g.setTransform(1,0,0,1,0,0);g.drawImage(all,0,0);
  on(f.y-f.b,f.y+f.b,function(t){t.save();t.globalCompositeOperation='destination-out';t.translate(f.x,f.y);t.rotate(f.a);shape(t,e,f);t.restore()});
  c.style.cssText='width:'+f.w+'px;height:'+f.h+'px';
  if(e.tagName==='IMG'||e.classList.contains('l')){c.className='rider';c.style.cssText+=';position:absolute;pointer-events:none;z-index:41';table.appendChild(c)}else e.appendChild(c);e._paint=c;ride(e)}
function ride(e){var c=e._paint;if(!c||c.className!=='rider')return;var f=frame(e);c.style.left='0';c.style.top='0';c.style.transform='translate('+(f.x-f.w/2)+'px,'+(f.y-f.h/2)+'px) rotate('+f.a+'rad)'}
function lay(e){var f=frame(e),c=e._paint,any=!!c;on(f.y-f.b,f.y+f.b,function(){any=true});if(!any)return;
  on(f.y-f.b,f.y+f.b,function(t){t.save();t.translate(f.x,f.y);t.rotate(f.a);t.globalCompositeOperation='destination-out';shape(t,e,f);t.globalCompositeOperation='source-over';if(c)t.drawImage(c,-f.w/2,-f.h/2,f.w,f.h);t.restore()},!!c);
  if(c){c.remove();e._paint=null}}
function front(e){e.style.zIndex=++top;var a=e.closest('.area,.open,h1');}
$$('.push').forEach(function(e){var g=null;
  function settle(){if(e._slide){cancelAnimationFrame(e._slide);e._slide=0;lay(e)}}
  function step(dx,dy){var a=val(e,'--a'),c=Math.cos(g.ra),s=Math.sin(g.ra),L=Math.hypot(g.rx,g.ry),I=(e.offsetWidth*e.offsetWidth+e.offsetHeight*e.offsetHeight)/12,wx=g.rx*c-g.ry*s,wy=g.rx*s+g.ry*c,da=(wx*dy-wy*dx)/(L*L+I)*.8;
    da=Math.max(-.12,Math.min(.12,da));g.ra+=da;var c2=Math.cos(g.ra),s2=Math.sin(g.ra),vx=g.rx*c2-g.ry*s2,vy=g.rx*s2+g.ry*c2;
    set(e,val(e,'--x')+dx-(vx-wx),val(e,'--y')+dy-(vy-wy),a+da*57.2958);g.va=da;ride(e)}
  e.addEventListener('pointerdown',function(q){if(q.button>0||easel)return;settle();var r=e.getBoundingClientRect();g={id:q.pointerId,sx:q.clientX,sy:q.clientY,x:q.clientX,y:q.clientY,rx:q.clientX-r.left-r.width/2,ry:q.clientY-r.top-r.height/2,ra:0,vx:0,vy:0,va:0,on:false,t:0}});
  e.addEventListener('pointermove',function(q){if(!g||q.pointerId!==g.id)return;if(!g.on){if(Math.hypot(q.clientX-g.sx,q.clientY-g.sy)<4)return;g.on=true;e.setPointerCapture(g.id);e.classList.add('held');front(e);lift(e)}
    var dx=q.clientX-g.x,dy=q.clientY-g.y;g.x=q.clientX;g.y=q.clientY;g.vx=g.vx*.6+dx*.4;g.vy=g.vy*.6+dy*.4;g.t=performance.now();step(dx,dy)});
  function end(){if(!g)return;var was=g.on;e.classList.remove('held');if(!was){g=null;return}
    if(calm||performance.now()-g.t>60){g=null;lay(e);return}
    var va=g.va*57.2958*.7,vx=g.vx,vy=g.vy;g=null;(function go(){vx*=.86;vy*=.86;va*=.84;set(e,val(e,'--x')+vx,val(e,'--y')+vy,val(e,'--a')+va);ride(e);if(Math.hypot(vx,vy)>.3)e._slide=requestAnimationFrame(go);else{e._slide=0;lay(e)}})()}
  e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);
  if(e.tabIndex===0)e.addEventListener('keydown',function(q){var m={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]}[q.key];if(!m)return;q.preventDefault();settle();front(e);lift(e);set(e,val(e,'--x')+m[0],val(e,'--y')+m[1],val(e,'--a'));lay(e)})});

/* ---------- classes page ---------- */
var form=$('.pickform');if(form){var out=$('#chosen'),done=$('.done',form);
  var sync=function(){var c=form.elements['class'].value;out.textContent=c;done.textContent=''};form.addEventListener('change',function(e){if(e.target.name==='class')sync()});sync();
  var need=function(i,m){var bad=!i.value.trim();$('#'+i.id+'-e').textContent=bad?m:'';i.setAttribute('aria-invalid',String(bad));return bad};
  form.addEventListener('submit',function(e){e.preventDefault();var a=$('#nm'),b=$('#ct'),x=need(a,'Tell us who to save it for.'),y=need(b,'We need a number or an email to reach you.');if(x||y){done.textContent='';(x?a:b).focus();return}
    done.innerHTML='This is a design preview, so nothing was sent. To save the seat, call <a href="tel:+16786335705"><b class="nb">(678) 633-5705</b></a> and ask about <b></b>.';done.lastElementChild.textContent=form.elements['class'].value})}
})();
