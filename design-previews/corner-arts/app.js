(function(){
var $=function(s,r){return(r||document).querySelector(s)},all=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion:reduce)').matches,NS='http://www.w3.org/2000/svg';

/* the logo is brushed on, then the plain file takes over */
var sign=$('.sign');
if(sign&&!still){
  var pic=$('img',sign);
  sign.insertAdjacentHTML('beforeend','<svg viewBox="0 0 460 460" aria-hidden="true"><mask id="bm"><path d="M-20 50H470L-20 140H470L-20 235H470L-20 330H470L-20 420H480" fill="none" stroke="#fff" stroke-width="112" stroke-linejoin="round" stroke-linecap="round" pathLength="1"/></mask><image href="'+pic.getAttribute('src')+'" width="460" height="460" mask="url(#bm)"/></svg>');
  sign.classList.add('brushing');
  setTimeout(function(){sign.classList.remove('brushing');$('svg',sign).remove()},2100);
}

/* ---- the lump of clay ---- */
var SH={
  lump:{h:118,w:[34,60,76,84,90,95,96,88,58],eye:.40,skew:6},
  mug:{h:142,w:[58,63,64,64,64,64,63,61,50],eye:.38,skew:0},
  vase:{h:188,w:[36,25,24,38,64,76,72,52,38],eye:.60,skew:0},
  house:{h:178,w:[7,33,60,84,52,53,53,52,46],eye:.55,skew:0},
  yarn:{h:142,w:[26,54,68,75,77,75,68,54,28],eye:.42,skew:0},
  canvas:{h:158,w:[76,78,78,77,77,77,78,78,75],eye:.42,skew:0}
};
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function Clay(svg){
  var me=this,L='#2b1834';svg.innerHTML='';svg.setAttribute('viewBox','0 0 260 240');
  this.svg=svg;this.shape='lump';this.cur=null;this.vel=null;this.col='#d9a47c';this.look=[0,0];this.asleep=false;this.fired=0;
  el('ellipse',{cx:130,cy:226,rx:92,ry:9,fill:'#2b1834',opacity:.16},svg);
  var g=this.g=el('g',{},svg);
  this.handle=el('path',{fill:'none',stroke:L,'stroke-width':25,'stroke-linecap':'round'},g);this.handleIn=el('path',{fill:'none','stroke-width':14,'stroke-linecap':'round'},g);
  this.armB=el('path',{fill:'none',stroke:L,'stroke-width':25,'stroke-linecap':'round'},g);this.armBi=el('path',{fill:'none','stroke-width':14,'stroke-linecap':'round'},g);
  this.body=el('path',{stroke:L,'stroke-width':6,'stroke-linejoin':'round'},g);
  this.dents=el('g',{fill:L,opacity:.13},g);[[-.5,.78,13,7,-20],[.45,.70,10,6,24],[-.1,.88,11,5,4]].forEach(function(d){el('ellipse',{rx:d[2],ry:d[3],'data-x':d[0],'data-y':d[1],'data-r':d[4]},me.dents)});
  this.deco=el('g',{fill:'none',stroke:L,'stroke-width':3,opacity:.4,'stroke-linecap':'round'},g);
  this.gloss=el('path',{fill:'none',stroke:'#fff','stroke-width':9,'stroke-linecap':'round',opacity:0},g);
  this.face=el('g',{},g);
  this.eyes=[-1,1].map(function(s){var e=el('g',{},me.face);el('ellipse',{cx:s*19,cy:0,rx:14,ry:17,fill:'#fff',stroke:L,'stroke-width':4},e);var p=el('circle',{cx:s*19,cy:2,r:6.5,fill:L},e);var lid=el('path',{d:'M'+(s*19-13)+' 3q13 9 26 0',fill:'none',stroke:L,'stroke-width':5,'stroke-linecap':'round',style:'display:none'},me.face);return{g:e,p:p,lid:lid,s:s}});
  this.mouth=el('path',{fill:'none',stroke:L,'stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'},this.face);
  this.zz=el('text',{x:196,y:70,'font-family':'Bagel Fat One','font-size':34,fill:L,opacity:0},svg);this.zz.textContent='z z';
  this.set('lump',true);this.color(this.col);
  if(!still)setInterval(function(){if(me.asleep||document.hidden)return;me.blink(true);setTimeout(function(){me.blink(false)},130)},3700);
}
Clay.prototype={
  target:function(){var s=SH[this.shape];return s.w.concat([s.h,s.eye*100,s.skew])},
  set:function(n,now){this.shape=n;var t=this.target();if(!this.cur||now||still){this.cur=t.slice();this.vel=t.map(function(){return 0});this.draw();return}this.run()},
  squish:function(){if(still)return;for(var i=0;i<9;i++)this.vel[i]+=7;this.vel[9]-=16;this.run()},
  run:function(){if(this.raf)return;var me=this;(function f(){var t=me.target(),go=false;me.cur=me.cur.map(function(c,i){me.vel[i]=(me.vel[i]+(t[i]-c)*.16)*.78;if(Math.abs(me.vel[i])>.05||Math.abs(t[i]-c)>.1)go=true;return c+me.vel[i]});me.draw();me.raf=go?requestAnimationFrame(f):null})()},
  draw:function(){
    var c=this.cur,h=c[9],B=222,X=130,p=[],i,n=9;
    for(i=0;i<n;i++)p.push([X+c[i]+(i<3?c[11]:0),B-h+h*i/(n-1)]);for(i=n-1;i>=0;i--)p.push([X-c[i]+(i<2?c[11]*1.6:0),B-h+h*i/(n-1)]);
    var d='M'+p[0].map(Math.round),N=p.length;for(i=0;i<N;i++){var a=p[(i+N-1)%N],b=p[i],e=p[(i+1)%N],f=p[(i+2)%N],k=.17;d+='C'+[b[0]+(e[0]-a[0])*k,b[1]+(e[1]-a[1])*k,e[0]-(f[0]-b[0])*k,e[1]-(f[1]-b[1])*k,e[0],e[1]].map(function(v){return v.toFixed(1)}).join(' ')}
    this.body.setAttribute('d',d+'Z');
    var W=function(fr){var q=Math.max(0,Math.min(7.999,fr*8)),j=Math.floor(q);return c[j]+(c[j+1]-c[j])*(q-j)},Y=function(fr){return B-h+h*fr};
    all('ellipse',this.dents).forEach(function(q){var y=+q.dataset.y;q.setAttribute('transform','translate('+(X+q.dataset.x*W(y))+' '+Y(y)+') rotate('+q.dataset.r+')')});
    var ey=c[10]/100;this.face.setAttribute('transform','translate('+(X+c[11]*.6)+' '+Y(ey)+')');
    var ay=Y(ey+.16),rx=X+W(ey+.16)-4,lx=X-W(ey+.16)+4,H,A;
    if(this.shape==='mug'){H='M'+rx+' '+(ay-16)+'C'+(rx+48)+' '+(ay-26)+' '+(rx+48)+' '+(ay+52)+' '+rx+' '+(ay+46);A='M'+lx+' '+ay+'q-22 4 -26 30'}
    else if(this.shape==='vase'){H='M'+rx+' '+ay+'q26 -18 18 -52';A='M'+lx+' '+ay+'q-26 -18 -18 -52'}
    else if(this.asleep){H='M'+rx+' '+(ay+6)+'q18 10 14 28';A='M'+lx+' '+(ay+6)+'q-18 10 -14 28'}
    else{H='M'+rx+' '+ay+'q26 -4 30 -34';A='M'+lx+' '+ay+'q-24 6 -24 30'}
    [this.handle,this.handleIn].forEach(function(e){e.setAttribute('d',H)});[this.armB,this.armBi].forEach(function(e){e.setAttribute('d',A)});
    var q1=this.shape==='house'?.62:.36,q2=this.shape==='house'?.8:.62,gx=X-W(q1)+15,gx2=X-W(q2)+15;this.gloss.setAttribute('d','M'+gx+' '+Y(q1)+'Q'+(gx-1)+' '+Y((q1+q2)/2)+' '+gx2+' '+Y(q2));
    var dc='';if(this.shape==='yarn')dc='M'+(X-60)+' '+Y(.72)+'q60 34 120 -8M'+(X-46)+' '+Y(.86)+'q46 18 96 -10M'+(X-54)+' '+Y(.2)+'q50 -26 104 2M'+(X+60)+' '+(B-8)+'q30 8 44 2';
    if(this.shape==='house')dc='M'+(X-78)+' '+Y(.385)+'q13 12 26 0q13 12 26 0q13 12 26 0q13 12 26 0q13 12 26 0q13 12 24 0';
    if(this.shape==='mug')dc='M'+(X-52)+' '+Y(.09)+'q52 14 104 0';
    this.deco.innerHTML='';el('path',{d:dc||'M0 0'},this.deco);
    this.mouth.setAttribute('d',this.asleep?'M-6 28q6 5 12 0':this.hot?'M-9 30a9 10 0 1 0 18 0a9 10 0 1 0-18 0':this.shape==='house'?'M-11 34a11 12 0 1 0 22 0a11 12 0 1 0-22 0Z':this.shape==='lump'?'M-14 26q12 12 28 -2':'M-16 25q16 18 32 0');
    this.mouth.setAttribute('fill',(this.hot||this.shape==='house')&&!this.asleep?'#2b1834':'none');
  },
  color:function(c){this.col=c;[this.body].forEach(function(e){e.setAttribute('fill',c)});this.handleIn.setAttribute('stroke',c);this.armBi.setAttribute('stroke',c)},
  glossy:function(o){this.gloss.setAttribute('opacity',o)},
  blink:function(b){this.eyes.forEach(function(e){e.g.style.display=b?'none':'';e.lid.style.display=b?'':'none'})},
  sleep:function(b){this.asleep=b;this.blink(b);this.zz.setAttribute('opacity',b?.8:0);this.draw()},
  watch:function(x,y){var r=this.svg.getBoundingClientRect(),dx=x-(r.left+r.width/2),dy=y-(r.top+r.height/2),l=Math.hypot(dx,dy)||1,m=Math.min(6,l/22);this.eyes.forEach(function(e){e.p.setAttribute('cx',e.s*19+dx/l*m);e.p.setAttribute('cy',2+dy/l*m*1.2)})}
};
var clays=all('svg.clay').map(function(s){var c=new Clay(s);if(s.dataset.shape)c.set(s.dataset.shape,true);if(s.dataset.color)c.color(s.dataset.color);if(s.dataset.gloss)c.glossy(.75);return c});
addEventListener('pointermove',function(e){clays.forEach(function(c){if(!c.asleep)c.watch(e.clientX,e.clientY)})},{passive:true});

/* ---- paint a piece ---- */
var cv=$('#pot');
if(cv){
  var stage=$('.stage'),W=600,H=640,D=Math.min(2,devicePixelRatio||1),ctx=cv.getContext('2d'),bud=clays[0];
  function mk(){var c=document.createElement('canvas');c.width=W*D;c.height=H*D;var x=c.getContext('2d');x.scale(D,D);return{c:c,x:x}}
  cv.width=W*D;cv.height=H*D;ctx.scale(D,D);
  var glaze=mk(),mask=mk(),comp=mk(),kind='mug',col='#6f4a88',tool='brush',fire=0,heat=0,dirty=true;
  var P={
    mug:{b:[118,412],top:150,bot:592,clay:'mug',path:function(x){x.beginPath();x.moveTo(118,156);x.quadraticCurveTo(265,192,412,156);x.lineTo(406,548);x.quadraticCurveTo(400,592,350,594);x.lineTo(180,594);x.quadraticCurveTo(130,592,124,548);x.closePath();x.fill();x.lineWidth=46;x.lineCap='round';x.beginPath();x.moveTo(404,240);x.bezierCurveTo(548,206,548,496,396,474);x.stroke();x.beginPath();x.ellipse(265,156,147,34,0,0,7);x.fill()},
      over:function(x){x.fillStyle='#d9d0c6';x.beginPath();x.ellipse(265,156,134,26,0,0,7);x.fill();var g=x.createLinearGradient(0,130,0,182);g.addColorStop(0,'rgba(60,35,40,.62)');g.addColorStop(1,'rgba(60,35,40,.12)');x.fillStyle=g;x.fill()}},
    vase:{b:[136,464],top:70,bot:594,clay:'vase',path:function(x){x.beginPath();x.moveTo(228,72);x.bezierCurveTo(236,140,262,160,254,208);x.bezierCurveTo(238,270,136,290,136,410);x.bezierCurveTo(136,500,212,540,222,594);x.lineTo(378,594);x.bezierCurveTo(388,540,464,500,464,410);x.bezierCurveTo(464,290,362,270,346,208);x.bezierCurveTo(338,160,364,140,372,72);x.closePath();x.fill();x.beginPath();x.ellipse(300,72,72,18,0,0,7);x.fill()},
      over:function(x){x.fillStyle='#d9d0c6';x.beginPath();x.ellipse(300,72,61,12,0,0,7);x.fill();x.fillStyle='rgba(60,35,40,.5)';x.fill()}},
    house:{b:[176,424],top:60,bot:594,clay:'house',path:function(x){x.beginPath();x.moveTo(186,250);x.lineTo(180,560);x.quadraticCurveTo(184,594,220,594);x.lineTo(380,594);x.quadraticCurveTo(416,594,420,560);x.lineTo(414,250);x.closePath();x.fill();x.beginPath();x.moveTo(300,58);x.bezierCurveTo(330,60,440,190,476,262);for(var i=0;i<6;i++){x.quadraticCurveTo(476-i*58.7-29,300,476-(i+1)*58.7,262)}x.bezierCurveTo(160,190,270,60,300,58);x.fill();x.beginPath();x.arc(300,60,17,0,7);x.fill()},
      over:function(x){x.fillStyle='#43282f';x.beginPath();x.arc(300,374,40,0,7);x.fill();x.beginPath();x.arc(300,500,22,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=5;x.beginPath();x.arc(300,374,43,.4,2.7);x.stroke();x.beginPath();x.arc(300,500,25,.4,2.7);x.stroke();x.strokeStyle='rgba(50,25,40,.28)';x.lineWidth=9;x.beginPath();x.moveTo(190,286);x.quadraticCurveTo(300,306,410,286);x.stroke()}}
  };
  function setMask(){mask.x.clearRect(0,0,W,H);mask.x.fillStyle=mask.x.strokeStyle='#fff';P[kind].path(mask.x)}
  function render(){
    var c=comp.x,p=P[kind];c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);
    c.fillStyle='#fbf8f3';c.fillRect(0,0,W,H);
    c.drawImage(glaze.c,0,0,W,H);
    if(fire<1){c.fillStyle='rgba(247,240,234,'+(.34*(1-fire))+')';c.fillRect(0,0,W,H)}
    var g=c.createLinearGradient(p.b[0]-10,0,kind==='mug'?540:p.b[1]+10,0),e=kind==='mug'?.70:1;g.addColorStop(0,'rgba(64,38,70,.42)');g.addColorStop(.22*e,'rgba(64,38,70,.06)');g.addColorStop(.42*e,'rgba(64,38,70,0)');g.addColorStop(.78*e,'rgba(64,38,70,.16)');g.addColorStop(e,'rgba(64,38,70,.46)');if(e<1){g.addColorStop(e+.005,'rgba(64,38,70,.3)');g.addColorStop(.84,'rgba(64,38,70,.04)');g.addColorStop(1,'rgba(64,38,70,.36)')}
    c.globalCompositeOperation='multiply';c.fillStyle=g;c.fillRect(0,0,W,H);
    g=c.createLinearGradient(0,p.bot-90,0,p.bot);g.addColorStop(0,'rgba(64,38,70,0)');g.addColorStop(1,'rgba(64,38,70,.3)');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalCompositeOperation='source-over';
    if(fire>0){var w=p.b[1]-p.b[0],x0=p.b[0]+w*.17;c.save();c.globalAlpha=fire*.8;c.filter='blur('+3*D+'px)';c.fillStyle='#fff';c.beginPath();c.ellipse(x0+(kind==='vase'?18:0),kind==='vase'?390:410,w*.045,kind==='vase'?70:110,kind==='vase'?.12:0,0,7);c.fill();c.beginPath();c.ellipse(x0+w*.1+(kind==='vase'?14:0),kind==='vase'?300:276,w*.03,16,.3,0,7);c.fill();c.globalAlpha=fire*.35;c.beginPath();c.ellipse(p.b[1]-w*.1,430,w*.018,90,0,0,7);c.fill();c.restore()}
    if(heat>0){c.globalCompositeOperation='hard-light';c.fillStyle='rgba(255,96,14,'+heat*.92+')';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}
    c.globalCompositeOperation='destination-in';c.drawImage(mask.c,0,0,W,H);c.globalCompositeOperation='source-over';
    p.over(c);
    if(heat>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,120,30,'+heat*.4+')';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}
    ctx.clearRect(0,0,W,H);
    ctx.save();ctx.filter='blur('+7*D+'px)';ctx.fillStyle='rgba(43,24,52,.38)';ctx.beginPath();ctx.ellipse((p.b[0]+p.b[1])/2+16,598,(p.b[1]-p.b[0])*.5,15,0,0,7);ctx.fill();ctx.restore();
    ctx.save();if(heat>0){ctx.shadowColor='rgba(255,110,20,'+heat+')';ctx.shadowBlur=70*D}else{ctx.shadowColor='rgba(43,24,52,.5)';ctx.shadowBlur=2.5*D}ctx.drawImage(comp.c,0,0,W,H);ctx.restore();
  }
  function loop(){if(dirty){dirty=false;render()}requestAnimationFrame(loop)}
  function rnd(a,b){return a+Math.random()*(b-a)}
  var hairs=[];for(var i=0;i<22;i++)hairs.push([rnd(-1,1),rnd(.35,1),rnd(3,8)]);
  function stroke(a,b,w,c){var x=glaze.x;x.strokeStyle=c||col;x.lineCap='round';var an=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,ux=Math.cos(an),uy=Math.sin(an);x.globalAlpha=.9;x.lineWidth=w*.72;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();hairs.forEach(function(h){x.globalAlpha=h[1];x.lineWidth=h[2]*w/40;var o=h[0]*w/2;x.beginPath();x.moveTo(a[0]+ux*o,a[1]+uy*o);x.lineTo(b[0]+ux*o,b[1]+uy*o);x.stroke()});x.globalAlpha=1;dirty=true;raw()}
  function drip(p,c){if(still)return;var l=rnd(24,64),y=0,w=rnd(7,12);(function f(){if(y>l||heat)return;var x=glaze.x;x.fillStyle=c;x.beginPath();x.arc(p[0],p[1]+y,w/2+(y/l)*2.4,0,7);x.fill();y+=.9+(l-y)*.012;dirty=true;requestAnimationFrame(f)})()}
  function daisy(p,s,c){var x=glaze.x;c=c||col;for(var i=0;i<9;i++){x.save();x.translate(p[0],p[1]);x.rotate(i*Math.PI*2/9+.2);x.fillStyle=c;x.globalAlpha=.95;x.beginPath();x.moveTo(s*.2,0);x.bezierCurveTo(s*.5,-s*.3,s*.95,-s*.22,s*rnd(.98,1.1),0);x.bezierCurveTo(s*.95,s*.22,s*.5,s*.24,s*.2,0);x.fill();x.globalAlpha=.85;x.strokeStyle='#1d1420';x.lineWidth=s*.045;x.lineCap='round';x.beginPath();x.moveTo(s*.28,-s*.05);x.bezierCurveTo(s*.55,-s*.3,s*.95,-s*.24,s*1.08,-s*.02);x.stroke();x.restore()}
    x.fillStyle=c==='#ffd23b'?'#e9702b':'#ffd23b';x.beginPath();x.arc(p[0],p[1],s*.24,0,7);x.fill();x.strokeStyle='#1d1420';x.lineWidth=s*.04;x.beginPath();x.arc(p[0],p[1],s*.24,.4,5.2);x.stroke();dirty=true;raw()}
  var fb=$('#fire');function raw(){if(fire>0&&!heat){fire=0;fb.textContent='Fire it';note('Fresh glaze goes on dull. Fire it to see the real color.');bud.glossy(0)}}
  var tell=$('#tell');function note(t){tell.textContent=t}
  function spot(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
  function start(){fb.textContent='Fire it';glaze.x.clearRect(0,0,W,H);fire=0;heat=0;setMask();dirty=true}
  /* pointer */
  var last=null,run=0,tip=$('#brush'),key=[265,400];
  cv.addEventListener('pointerdown',function(e){var p=spot(e);cv.setPointerCapture(e.pointerId);if(tool==='daisy'){daisy(p,rnd(46,64));return}last=p;run=0;stroke(p,[p[0]+.5,p[1]],40)});
  cv.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){tip.style.opacity=1;tip.style.transform='translate('+(e.clientX)+'px,'+(e.clientY)+'px)'}if(!last)return;(e.getCoalescedEvents?e.getCoalescedEvents():[e]).forEach(function(q){var p=spot(q),d=Math.hypot(p[0]-last[0],p[1]-last[1]);if(d<2)return;run+=d;stroke(last,p,40);last=p})});
  cv.addEventListener('pointerleave',function(){tip.style.opacity=0});
  function lift(){if(last&&run>90)drip(last,col);last=null}
  cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
  /* keyboard: arrows move, space paints */
  function ringAt(){var r=cv.getBoundingClientRect(),s=$('#spot');s.style.left=key[0]/W*100+'%';s.style.top=key[1]/H*100+'%'}
  cv.addEventListener('keydown',function(e){var d={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key];
    if(d){e.preventDefault();var n=[Math.max(60,Math.min(540,key[0]+d[0])),Math.max(60,Math.min(600,key[1]+d[1]))];if(e.shiftKey)stroke(key,n,40);key=n;ringAt()}
    else if(e.key===' '||e.key==='Enter'){e.preventDefault();tool==='daisy'?daisy(key,56):stroke(key,[key[0]+1,key[1]],40)}});
  ringAt();
  /* glaze jars, tools */
  function pickCol(b){col=b.dataset.c;all('.jar').forEach(function(j){j.setAttribute('aria-pressed',j===b)});tip.style.setProperty('--c',col);bud.color(col);bud.squish()}
  all('.jar').forEach(function(b){b.addEventListener('click',function(){pickCol(b)})});
  all('[data-kind]').forEach(function(b){b.addEventListener('click',function(){kind=b.dataset.kind;all('[data-kind]').forEach(function(q){q.setAttribute('aria-pressed',q===b)});start();bud.glossy(0);bud.set(P[kind].clay);note('A fresh white '+b.textContent.toLowerCase()+'. Pick a glaze and paint.')})});
  all('[data-tool]').forEach(function(b){b.addEventListener('click',function(){tool=b.dataset.tool;all('[data-tool]').forEach(function(q){q.setAttribute('aria-pressed',q===b)});note(tool==='daisy'?'Tap the piece to paint a daisy.':'Brush in hand. Drag across the piece.')})});
  $('#dip').addEventListener('click',function(){var x=glaze.x,p=P[kind],y=p.bot-(p.bot-p.top)*.42,ph=rnd(0,6);x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(var i=0;i<=W;i+=6)x.lineTo(i,y+Math.sin(i/46+ph)*9+Math.sin(i/17+ph)*4);x.lineTo(W,H);x.fill();dirty=true;raw();[0,1,2].forEach(function(){drip([rnd(p.b[0]+30,p.b[1]-30),y],col)})});
  $('#stripe').addEventListener('click',function(){var p=P[kind],mid=(p.b[0]+p.b[1])/2,n=0;function one(k){var y=p.top+(p.bot-p.top)*(k*.24+.24),a=null;for(var t=0;t<=24;t++){var u=t/24*2-1,b=[mid+u*300,y+(1-u*u)*20+rnd(-1.5,1.5)];if(a)stroke(a,b,25);a=b}}(function f(){if(n<3){one(n++);still?f():setTimeout(f,150)}})()});
  $('#wipe').addEventListener('click',function(){start();bud.glossy(0);note('Wiped clean.')});
  var busy=false;
  fb.addEventListener('click',function(){if(busy)return;if(fire===1)return keep();busy=true;var t0=performance.now(),done=function(){heat=0;fire=1;dirty=true;busy=false;stage.classList.remove('hot');bud.hot=false;bud.color(col);bud.glossy(.75);bud.draw();bud.squish();fb.textContent='Save the picture';note('Out of the kiln and shining. Now come paint one you can keep.')};
    if(still)return done();stage.classList.add('hot');bud.hot=true;bud.draw();note('In the kiln...');
    (function f(t){var u=(t-t0)/2400;heat=u<.35?Math.max(0,u/.35):u<.6?1:Math.max(0,1-(u-.6)/.4);fire=Math.max(0,Math.min(1,(u-.4)/.3));bud.color(u>.1&&u<.82?'#ff7a26':col);dirty=true;u<1?requestAnimationFrame(f):done()})(t0)});
  /* take a picture of it home */
  function keep(){var o=document.createElement('canvas');o.width=1000;o.height=1200;var x=o.getContext('2d'),y;x.fillStyle='#fdfbf7';x.fillRect(0,0,1000,1200);for(y=90;y<960;y+=99){x.fillStyle='#a98b65';x.fillRect(0,y,1000,4);x.fillStyle='#8a6d49';x.fillRect(0,y+4,1000,2)}
    x.drawImage(cv,65,30,870,928);x.fillStyle='#e9702b';x.fillRect(0,930,1000,270);x.fillStyle='#f58d50';x.fillRect(0,930,1000,12);x.drawImage(cv,65,30,870,928);
    x.fillStyle='#2b1834';x.textAlign='center';x.font='60px "Bagel Fat One",sans-serif';x.fillText('Corner Arts Gallery & Studio',500,1058);x.font='700 34px "Atkinson Hyperlegible",sans-serif';x.fillText('Come paint a real one: (678) 633-5705',500,1122);
    var a=document.createElement('a');a.download='my-pottery.png';a.href=o.toDataURL('image/png');a.click();note('Saved. Bring it in and paint it for real.')}
  /* first screen: one daisy, like the ones on the logo, then it is your turn */
  start();loop();bud.set('mug',true);tip.style.setProperty('--c',col);bud.color(col);
  function stem(k){var a=[262,452],n=[258,540];stroke(a,[(a[0]+n[0])/2-6,496],9,'#5f9f34');stroke([(a[0]+n[0])/2-6,496],n,9,'#5f9f34');stroke([256,508],[226,490],16,'#5f9f34')}
  if(still){stem();daisy([262,392],78,'#e9702b')}else{setTimeout(stem,700);setTimeout(function(){daisy([262,392],78,'#e9702b');bud.squish()},1100)}
}

/* ---- hours: awake when the shop is open ---- */
var hrs=$('#hours');
if(hrs){var d=new Date().getDay(),row=$('[data-d~="'+d+'"]',hrs),nap=d===0||d===1;row.classList.add('today');$('dt',row).insertAdjacentHTML('beforeend',' <b>today</b>');
  var c=clays.filter(function(k){return k.svg.id==='nap'})[0];if(c&&nap){c.set('lump',true);c.sleep(true)}}

/* ---- class form ---- */
var f=$('#cf');
if(f){
  var sel=$('#cl'),friend=clays.filter(function(k){return k.svg.id==='helper'})[0],sh={paint:['canvas','#5fb4dc'],clay:['mug','#e9702b'],yarn:['yarn','#e76a9a'],kid:['lump','#ffd23b']};
  function pose(){var o=sel.options[sel.selectedIndex].dataset.g;if(o){friend.set(sh[o][0]);friend.color(sh[o][1])}}
  sel.addEventListener('change',pose);pose();
  all('[data-pick]').forEach(function(a){a.addEventListener('click',function(){sel.value=a.dataset.pick;pose()})});
  f.addEventListener('submit',function(e){e.preventDefault();var bad=null,T={nm:'Please tell us your name.',ct:'We need a phone number or email to answer you.'};
    Object.keys(T).forEach(function(k){var i=$('#'+k),v=i.value.trim(),no=!v||(k==='ct'&&!/@.+\./.test(v)&&v.replace(/\D/g,'').length<10);i.setAttribute('aria-invalid',no);$('#'+k+'-e').textContent=no?T[k]:'';if(no&&!bad)bad=i});
    if(bad){$('#ok').textContent='';return bad.focus()}$('#ok').textContent='This is a design preview, so nothing was sent. To book a class at Corner Arts, call (678) 633-5705.';friend.squish()});
}
/* on a phone, the number stays within reach once the first button scrolls away */
var cb=$('.callbar');if(cb&&'IntersectionObserver'in window){var seen={};var ob=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.target.dataset.cb]=e.isIntersecting});cb.classList.toggle('up',!Object.keys(seen).some(function(k){return seen[k]}))});all(cb.dataset.hide).forEach(function(n,i){n.dataset.cb=i;ob.observe(n)})}
})();
