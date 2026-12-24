(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return[].slice.call(document.querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion:reduce)').matches,INK='#16191a',CHALK='#eef0ec';
/* ---- the stone: drawn here, grain by grain ---- */
function rnd(s){return function(){s=s*16807%2147483647;return(s-1)/2147483646}}
function stoneOf(w,h,seed){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),r=rnd(seed),i;
  x.fillStyle='#24292a';x.fillRect(0,0,w,h);
  [[14,.5],[34,.42],[80,.3]].forEach(function(o){var t=document.createElement('canvas');t.width=o[0];t.height=Math.ceil(o[0]*h/w);var y=t.getContext('2d');for(var a=0;a<t.width;a++)for(var b=0;b<t.height;b++){var v=r();y.fillStyle=v<.5?'rgba(8,11,12,'+o[1]*r()+')':v<.86?'rgba(96,108,108,'+o[1]*r()*.7+')':'rgba(58,110,84,'+o[1]*r()+')';y.fillRect(a,b,1,1)}x.imageSmoothingQuality='high';x.drawImage(t,-20,-20,w+40,h+40)});
  var col=['#0c0f10','#111516','#323a3b','#475051','#5f6a69','#7f8a87','#2f5f49','#c9d0ca'],p=[.24,.45,.63,.77,.87,.93,.975,1];
  for(i=0;i<w*h/26;i++){var q=r(),k=0;while(q>p[k])k++;var s=.8+r()*(k<4?3.4:2.2),X=r()*w,Y=r()*h;x.globalAlpha=.35+r()*.5;x.fillStyle=col[k];x.beginPath();x.moveTo(X,Y-s);x.lineTo(X+s*(.5+r()),Y+s*(r()-.5));x.lineTo(X+s*(r()-.5),Y+s);x.lineTo(X-s*(.5+r()),Y+s*(r()-.4));x.fill()}
  x.globalAlpha=1;x.lineCap='round';
  function vein(X,Y,a,len,wd,al,d){var pts=[[X,Y]],b=a;for(var n=0;n<len;n++){b+=(r()-.5)*.34;b+=(a-b)*.09;X+=Math.cos(b)*13;Y+=Math.sin(b)*13;pts.push([X,Y]);if(d&&r()<.028)vein(X,Y,a+(r()<.5?-1:1)*(.3+r()*.4),14+r()*34,wd*.45,al*.8,d-1)}
    [[9,.045],[4.5,.08],[1.5,.3],[.6,.6]].forEach(function(l){x.strokeStyle=l[0]<2?'#e9ece4':'#b9c8bd';for(var j=1;j<pts.length;j++){var f=Math.sin(j/pts.length*3.1)*.7+.4,o=(r()-.5)*wd*.9;x.globalAlpha=al*l[1]*(.55+r()*.45);x.lineWidth=Math.max(.6,wd*l[0]*f*(.6+r()*.7));x.beginPath();x.moveTo(pts[j-1][0]+o*.3,pts[j-1][1]+o);x.lineTo(pts[j][0]+o*.3,pts[j][1]+o);x.stroke()}});x.globalAlpha=1}
  [[-30,.72,-.36,5.5],[.16*w,1.04,-.62,8],[.44*w,1.05,-.5,4],[.55*w,1.02,-.86,7],[.86*w,1.05,-.7,3.5],[-20,.22,-.12,3]].forEach(function(v){vein(v[0],v[1]*h,v[2],Math.ceil(w*1.25/13),v[3],.95,2)});
  return c}
var SW=126,SH=63,Q=10,raw=stoneOf(1260,630,90217);
/* rough quarry edge on the slab we draw */
var slabPath=(function(){var r=rnd(77),p=[],i;function e(ax,ay,bx,by,n,nx,ny){for(i=0;i<n;i++){var t=i/n,j=r()*7;p.push([ax+(bx-ax)*t+nx*j,ay+(by-ay)*t+ny*j])}}e(0,0,1260,0,60,0,1);e(1260,0,1260,630,30,-1,0);e(1260,630,0,630,60,0,-1);e(0,630,0,0,30,1,0);return p})();
function trace(x,p){x.beginPath();p.forEach(function(q,i){i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath()}
/* ---- the pieces ---- */
var P=[{n:'Sink run',L:90,D:25.5,x:47,y:15,r:0,max:120},{n:'Stove run',L:56,D:25.5,x:110,y:31,r:1,max:84},{n:'Island',L:66,D:34,x:38,y:45,r:0,max:84}];
var slab=$('#slab'),sc=$('#sc').getContext('2d'),state=$('#state'),dirty=true;
function bw(p){return p.r%2?p.D:p.L}function bh(p){return p.r%2?p.L:p.D}
function clamp(p){var w=bw(p)/2,h=bh(p)/2;p.x=Math.max(w+.5,Math.min(SW-w-.5,p.x));p.y=Math.max(h+.5,Math.min(SH-h-.5,p.y))}
P.forEach(function(p,i){p.dx=p.x;p.dy=p.y;p.da=p.r;p.k=1;p.t=[0,-1.2,0,0][i];
  var b=document.createElement('button');b.type='button';b.className='pc';b.innerHTML='<span>'+p.n+'</span>';slab.appendChild(b);p.b=b;
  var g=null,moved=false;
  b.addEventListener('pointerdown',function(e){if(e.button)return;b.setPointerCapture(e.pointerId);var r=slab.getBoundingClientRect();g={k:SW/r.width,x:e.clientX,y:e.clientY,px:p.x,py:p.y};moved=false;b.classList.add('on')});
  b.addEventListener('pointermove',function(e){if(!g)return;var dx=e.clientX-g.x,dy=e.clientY-g.y;if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;p.x=Math.round((g.px+dx*g.k)*2)/2;p.y=Math.round((g.py+dy*g.k)*2)/2;clamp(p);wake()});
  function up(){if(!g)return;g=null;b.classList.remove('on');if(moved)judge()}
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  b.addEventListener('click',function(){if(moved){moved=false;return}turn(p)});
  b.addEventListener('keydown',function(e){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();var s=e.shiftKey?6:1;p.x+=d[0]*s;p.y+=d[1]*s;clamp(p);wake();judge()})});
function turn(p){if((p.r%2?p.L:p.D)>0&&(p.r%2?p.D:p.L)>SH-1){p.r+=2;wake();judge();if(!p.bad)say('The '+p.n.toLowerCase()+' is too long to stand up on this slab, so we spun it end for end.');return}p.r++;clamp(p);wake();judge()}
function hit(a,b){return Math.abs(a.x-b.x)<(bw(a)+bw(b))/2-.01&&Math.abs(a.y-b.y)<(bh(a)+bh(b))/2-.01}
function num(v){return String(v).replace(/\.5$/,'\u00bd')}
function say(t,bad){state.textContent=t;state.classList.toggle('bad',!!bad)}
function judge(){var o=[];P.forEach(function(p){p.bad=false});for(var i=0;i<3;i++)for(var j=i+1;j<3;j++)if(hit(P[i],P[j])){P[i].bad=P[j].bad=true;o.push([P[i],P[j]])}
  P.forEach(function(p){p.b.classList.toggle('bad',p.bad);p.b.setAttribute('aria-label',p.n+', '+num(p.L)+' by '+num(p.D)+' inches'+(p.bad?', overlapping':'')+'. Arrow keys move it, Enter turns it.')});
  if(o.length)say('The '+o[0][0].n.toLowerCase()+' and the '+o[0][1].n.toLowerCase()+' are on top of each other. Slide one clear.',1);else say('All three come out of one slab.')}
/* ---- sizes ---- */
var sizes=$('#sizes');sizes.hidden=false;
P.forEach(function(p){var f=document.createElement('fieldset');f.innerHTML='<legend>'+p.n+'</legend><div><input type="number" inputmode="decimal" min="24" max="'+p.max+'" step=".5" value="'+p.L+'" aria-label="'+p.n+' length in inches"><span>by</span><input type="number" inputmode="decimal" min="12" max="45" step=".5" value="'+p.D+'" aria-label="'+p.n+' depth in inches"><span>in</span></div>';sizes.appendChild(f);
  var a=f.querySelectorAll('input');[].forEach.call(a,function(n,i){n.addEventListener('change',function(){var v=Math.round(parseFloat(n.value)*2)/2,lo=i?12:24,hi=i?45:p.max;if(isNaN(v))v=i?p.D:p.L;v=Math.max(lo,Math.min(hi,v));n.value=v;if(i)p.D=v;else p.L=v;if(p.r%2&&p.L>SH-1)p.r++;clamp(p);judge();script();wake()})})});
var mode=0,units=12,sayEl=$('#say');
function script(){var ft=P.reduce(function(a,p){return a+p.L*p.D},0)/144,n=mode?units:1;
  sayEl.textContent='When you call, say: \u201c'+(n>1?n+' kitchens. Each one has a':'One kitchen, with a')+' sink run '+num(P[0].L)+' by '+num(P[0].D)+', a stove run '+num(P[1].L)+' by '+num(P[1].D)+' and an island '+num(P[2].L)+' by '+num(P[2].D)+'.\u201d That is about '+Math.round(ft*n).toLocaleString('en-US')+' square feet of countertop.'}
/* ---- draw the slab ---- */
function corners(p){var a=p.da*Math.PI/2,c=Math.cos(a),s=Math.sin(a);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(k){var u=k[0]*p.L/2,v=k[1]*p.D/2;return[(p.dx+u*c-v*s)*Q,(p.dy+u*s+v*c)*Q]})}
function drawSlab(){sc.clearRect(0,0,1260,630);sc.save();trace(sc,slabPath);sc.clip();sc.drawImage(raw,0,0);sc.fillStyle='rgba(238,240,236,.34)';sc.fillRect(0,0,1260,630);
  P.forEach(function(p){if(p.k<=0)return;sc.save();trace(sc,corners(p));sc.clip();sc.drawImage(raw,0,0);sc.restore()});
  P.forEach(function(p,i){if(i>1)return;var a=p.da*Math.PI/2;sc.save();sc.translate(p.dx*Q,p.dy*Q);sc.rotate(a);sc.setLineDash([9,8]);sc.lineWidth=2.5;sc.strokeStyle='rgba(255,255,255,.7)';sc.strokeRect(-150,-80,300,160);sc.restore()});sc.restore();
  P.forEach(function(p){p.b.style.left=(p.x-bw(p)/2)/SW*100+'%';p.b.style.top=(p.y-bh(p)/2)/SH*100+'%';p.b.style.width=bw(p)/SW*100+'%';p.b.style.height=bh(p)/SH*100+'%';p.b.classList.toggle('v',p.r%2===1)})}
/* ---- draw the kitchen, its tops cut from the same stone ---- */
var kc=document.createElement('canvas');kc.width=1000;kc.height=680;var k=kc.getContext('2d'),S=4.6;
function pr(x,y,z){return[150+S*x-1.3*z,452-S*y+2*z]}
function face(pts,fill,line,w){trace(k,pts.map(function(q){return pr(q[0],q[1],q[2])}));if(fill){k.fillStyle=fill;k.fill()}if(line){k.strokeStyle=line;k.lineWidth=w||2;k.lineJoin='round';k.stroke()}}
var G1='#2f6d50',G2='#24573f',G3='#3b8161',LN='#143324';
function front(x0,x1,y0,y1,z,n){face([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],G1,LN);var w=(x1-x0)/n;for(var i=0;i<n;i++){var a=x0+i*w+1.2,b=x0+(i+1)*w-1.2;face([[a,y0+1.2,z],[b,y0+1.2,z],[b,y1-1.2,z],[a,y1-1.2,z]],G3,LN,1.6);if(w>9)face([[a+2.4,y0+3.6,z],[b-2.4,y0+3.6,z],[b-2.4,y1-3.6,z],[a+2.4,y1-3.6,z]],G1,LN,1.2);var m=i%2?a+1:b-1;face([[m-.35,y1-10,z],[m+.35,y1-10,z],[m+.35,y1-5,z],[m-.35,y1-5,z]],CHALK)}}
function side(x,y0,y1,z0,z1,n,plain){face([[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],G2,LN);if(plain)return;var w=(z1-z0)/n;for(var i=0;i<n;i++){var a=z0+i*w+1.2,b=z0+(i+1)*w-1.2;face([[x,y0+1.2,a],[x,y0+1.2,b],[x,y1-1.2,b],[x,y1-1.2,a]],G1,LN,1.6);if(w>9)face([[x,y0+3.6,a+2.4],[x,y0+3.6,b-2.4],[x,y1-3.6,b-2.4],[x,y1-3.6,a+2.4]],G2,LN,1.2)}}
function top(p,O,U,V,L,D,edge){/* O,U,V: room points for the piece's own corner, far end and depth */
  var o=pr.apply(0,O),u=pr.apply(0,U),v=pr.apply(0,V),a=p.da*Math.PI/2,c=Math.cos(a),s=Math.sin(a),T=[o,u,[u[0]+v[0]-o[0],u[1]+v[1]-o[1]],v];
  k.save();trace(k,T);k.fillStyle='#8c938e';k.fill();if(p.k>0){k.clip();k.globalAlpha=p.k;
    k.transform((u[0]-o[0])/L,(u[1]-o[1])/L,(v[0]-o[0])/D,(v[1]-o[1])/D,o[0],o[1]);k.translate(L/2,D/2);k.rotate(-a);k.translate(-p.dx,-p.dy);k.scale(1/Q,1/Q);k.drawImage(raw,0,0)}k.restore();
  edge.forEach(function(e){var A=T[e[0]],B=T[e[1]];trace(k,[A,B,[B[0],B[1]+9],[A[0],A[1]+9]]);k.fillStyle=p.k>.5?'#0e1112':'#6b726d';k.fill()});trace(k,T);k.strokeStyle='rgba(255,255,255,.35)';k.lineWidth=1.5;k.stroke()}
function drawKitchen(){k.setTransform(1,0,0,1,0,0);var A=P[0],B=P[1],I=P[2],H=36;
  k.fillStyle='#e6eae4';k.fillRect(0,0,1000,680);face([[0,0,0],[0,0,120],[0,130,120],[0,130,0]],'#d3dad2');face([[0,0,0],[190,0,0],[190,0,120],[0,0,120]],'#c3ccc4');
  k.strokeStyle='#b3beb5';k.lineWidth=2;for(var i=10;i<190;i+=18){var a=pr(i,0,0),b=pr(i,0,120);k.beginPath();k.moveTo(a[0],a[1]);k.lineTo(b[0],b[1]);k.stroke()}
  var c=A.L/2,w0=c-18,w1=c+18;face([[w0,46,0],[w1,46,0],[w1,82,0],[w0,82,0]],'#bfe0ec','#fff',9);k.save();trace(k,[pr(w0+1,47,0),pr(w1-1,47,0),pr(w1-1,81,0),pr(w0+1,81,0)]);k.clip();var h=pr(c,47,0);k.fillStyle='#7fb193';k.beginPath();k.arc(h[0]-50,h[1]+70,100,0,7);k.fill();k.fillStyle='#5f9a7a';k.beginPath();k.arc(h[0]+70,h[1]+62,84,0,7);k.fill();k.restore();face([[c-.6,46,0],[c+.6,46,0],[c+.6,82,0],[c-.6,82,0]],'#fff');
  if(w0-6>10)front(14,w0-4,54,88,12,Math.max(1,Math.round((w0-18)/15)));if(A.L-w1>12)front(w1+4,A.L,54,88,12,Math.max(1,Math.round((A.L-w1-4)/15)));
  /* sink run */
  front(0,A.L,4,H-2,24,Math.round(A.L/16));face([[A.L,0,0],[A.L,0,24],[A.L,H-2,24],[A.L,H-2,0]],G2,LN);
  top(A,[0,H,0],[A.L,H,0],[0,H,A.D],A.L,A.D,[[3,2],[2,1]]);
  face([[c-15,H,4.5],[c+15,H,4.5],[c+15,H,Math.min(20,A.D-3)],[c-15,H,Math.min(20,A.D-3)]],'#a9b2b0','#eef3f0',3);face([[c-13,H,7],[c+13,H,7],[c+13,H,Math.min(18,A.D-5)],[c-13,H,Math.min(18,A.D-5)]],'#7d8886');
  var f=pr(c,H,3);k.strokeStyle='#f7f9f7';k.lineWidth=6;k.lineCap='round';k.beginPath();k.moveTo(f[0],f[1]);k.lineTo(f[0],f[1]-40);k.arc(f[0]-11,f[1]-40,11,0,Math.PI,true);k.lineTo(f[0]-22,f[1]-28);k.stroke();
  /* refrigerator */
  var x=A.L+4,y=x+33;if(y<186){face([[x,0,0],[y,0,0],[y,70,0],[x,70,0]],'#cfd6d3');face([[x,1,29],[y,1,29],[y,70,29],[x,70,29]],'#f4f6f3','#9aa59f');face([[y,1,29],[y,1,0],[y,70,0],[y,70,29]],'#c0c9c4','#9aa59f');face([[x,70,29],[y,70,29],[y,70,0],[x,70,0]],'#fff','#9aa59f');face([[x,26,29],[y,26,29],[y,26.4,29],[x,26.4,29]],'#9aa59f');face([[x+3,31,29],[x+4,31,29],[x+4,52,29],[x+3,52,29]],'#7d8886')}
  /* stove run, down the left wall */
  var z=A.D,e=z+B.L;side(24,4,H-2,z,e,Math.round(B.L/16));face([[0,0,e],[24,0,e],[24,H-2,e],[0,H-2,e]],G1,LN);
  top(B,[B.D,H,z],[B.D,H,e],[0,H,z],B.L,B.D,[[0,1],[1,2]]);var m=z+B.L/2;face([[3,H,m-15],[3,H,m+15],[21,H,m+15],[21,H,m-15]],'#050606','#8b9592',2);[[8,-7],[8,7],[16,-7],[16,7]].forEach(function(q){var t=pr(q[0],H,m+q[1]);k.strokeStyle='#dfe5e0';k.lineWidth=2;k.beginPath();k.ellipse(t[0],t[1],14,7,-.3,0,7);k.stroke()});
  /* island */
  var X=Math.min(84,178-I.L),Z=Math.min(60,108-I.D),X2=X+I.L,Z2=Z+I.D;k.fillStyle='rgba(20,51,36,.16)';trace(k,[pr(X-4,0,Z2+5),pr(X2+2,0,Z2+5),pr(X2+8,0,Z),pr(X,0,Z)]);k.fill();
  front(X+2,X2-2,3,H-2,Z2-2,Math.max(2,Math.round(I.L/17)));side(X2-2,3,H-2,Z+2,Z2-2,1);
  top(I,[X,H,Z],[X2,H,Z],[X,H,Z2],I.L,I.D,[[3,2],[2,1]]);
  var bx=pr(X+I.L*.62,H,Z+I.D*.45);k.fillStyle='#8fc7a8';[[-14,-20],[4,-24],[16,-18],[-3,-32]].forEach(function(q){k.beginPath();k.arc(bx[0]+q[0],bx[1]+q[1],11,0,7);k.fill();k.strokeStyle=LN;k.lineWidth=1.6;k.stroke()});k.fillStyle='#fff';k.beginPath();k.moveTo(bx[0]-34,bx[1]-20);k.quadraticCurveTo(bx[0]-26,bx[1]+8,bx[0],bx[1]+8);k.quadraticCurveTo(bx[0]+26,bx[1]+8,bx[0]+34,bx[1]-20);k.fill();
  [.28,.74].forEach(function(q){var t=pr(X+I.L*q,94,Z+I.D/2);k.strokeStyle=INK;k.lineWidth=3;k.beginPath();k.moveTo(t[0],0);k.lineTo(t[0],t[1]+20);k.stroke();k.fillStyle=INK;k.beginPath();k.moveTo(t[0]-7,t[1]+18);k.lineTo(t[0]+7,t[1]+18);k.lineTo(t[0]+27,t[1]+48);k.lineTo(t[0]-27,t[1]+48);k.fill();k.fillStyle='#fff6d8';k.beginPath();k.ellipse(t[0],t[1]+48,27,4,0,0,7);k.fill()})}
/* ---- one kitchen, or floor after floor of them ---- */
var rc=$('#rc'),R=rc.getContext('2d'),RW=1200,RH=816,cells=[],cam={s:1};
function plan(){var n=mode?units:1,c=n===1?1:n<=6?3:n<=12?3:n<=20?4:n<=30?5:6;if(n===1)return[{x:0,y:0,w:RW}];var fl=Math.ceil(n/c),w=Math.min(780/c,(RH-150)/fl/.68,250),W=w*c,x0=(RW-W)/2,o=[];for(var i=0;i<n;i++)o.push({x:x0+(i%c)*w,y:RH-62-w*.68*(1+Math.floor(i/c)),w:w,f:Math.floor(i/c),i:i%c,c:c,fl:fl});return o}
function build(){var t=plan(),old=cells;cells=t.map(function(q,i){var o=old[i];if(o&&!o.out)return{x:o.x,y:o.y,w:o.w,t:q,d:0};if(!old.length)return{x:q.x,y:q.y,w:q.w,t:q,d:0};return{x:q.x,y:still?q.y:q.y-RH,w:q.w,t:q,d:still?0:(old.length<2?620:0)+(i-Math.max(0,old.length-1))*(units>24?28:70),nw:!still}});if(still)cells.forEach(function(c){c.x=c.t.x;c.y=c.t.y;c.w=c.t.w});wake()}
function drawRoom(){R.fillStyle='#cfe0e2';R.fillRect(0,0,RW,RH);var f=cells[0],one=f.w>RW*.985;
  if(!one){R.fillStyle='#b5cdc0';[[80,150],[250,100],[980,130],[1130,170]].forEach(function(q){R.beginPath();R.arc(q[0],RH-50,q[1],0,7);R.fill()});R.fillStyle='#6f8f7c';R.fillRect(0,RH-62,RW,62);R.fillStyle='#8aa896';R.fillRect(0,RH-62,RW,7);
    [[150,64],[1062,76]].forEach(function(q){R.fillStyle=LN;R.fillRect(q[0]-5,RH-130,10,72);R.fillStyle=G1;R.beginPath();R.arc(q[0],RH-160,q[1]*.8,0,7);R.fill()})}
  R.imageSmoothingQuality='high';cells.forEach(function(c){if(c.nw&&c.d>0)return;var h=c.w*.68,b=Math.min(9,c.w*.026);if(!one){R.fillStyle=INK;R.fillRect(c.x-b,c.y-b,c.w+2*b,h+2*b)}R.drawImage(kc,c.x,c.y,c.w,h)});
  if(!one&&cells.length>1){var l=cells[cells.length-1];if(!moving){var q=l.t,W=q.w*q.c,x=(RW-W)/2,y=RH-62-q.w*.68*q.fl;R.fillStyle=INK;R.fillRect(x-22,y-20,W+44,14);if(cells.length%q.c){var r=cells.length%q.c;R.fillStyle='#8c9a91';R.fillRect(x+r*q.w+6,y-8,W-r*q.w,q.w*.68)}}}}
var moving=true,raf=null,last=0,intro=still?9:0;
function wake(){dirty=true;if(still){P.forEach(function(p){p.dx=p.x;p.dy=p.y;p.da=p.r;p.k=1});moving=false;drawSlab();drawKitchen();drawRoom()}else if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(t){var dt=Math.max(0,Math.min(40,t-last));last=t;var a=false,q=1-Math.pow(.985,dt);if(intro<3){intro+=dt/1000;a=true}
  P.forEach(function(p,i){var go=intro-(.9+i*.45);if(intro<3){if(go<0){p.k=0;p.dx=p.x;p.dy=p.y-75;return}p.k=Math.min(1,go/.5)}[['dx','x'],['dy','y'],['da','r']].forEach(function(n){var d=p[n[1]]-p[n[0]];if(Math.abs(d)>.004){p[n[0]]+=d*q;a=true;dirty=true}else p[n[0]]=p[n[1]]});if(p.k<1)a=dirty=true});
  if(intro<3)dirty=true;var m=false;cells.forEach(function(c){if(c.d>0){c.d-=dt;m=true;return}if(c.nw){var g=c.t.y-c.y;c.vy=(c.vy||0)+dt*.0085;c.y+=c.vy*dt;c.x=c.t.x;c.w=c.t.w;if(c.y>=c.t.y){c.y=c.t.y;c.nw=false}m=true;return}var e=1-Math.pow(.9935,dt);['x','y','w'].forEach(function(n){var d=c.t[n]-c[n];if(Math.abs(d)>.4){c[n]+=d*e;m=true}else c[n]=c.t[n]})});
  var wasMoving=moving;moving=m;if(dirty){drawSlab();drawKitchen()}if(dirty||m||wasMoving)drawRoom();dirty=false;raf=a||m||wasMoving?requestAnimationFrame(tick):null}
/* ---- the headline is the switch ---- */
var flip=$('#flip'),cw=$('#cw'),cnt=$('#count');$('#many').hidden=false;
var sw=all('.sw').map(function(s){s.setAttribute('role','button');s.tabIndex=0;function go(){set(+s.dataset.m)}s.addEventListener('click',go);s.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});return s});
function set(m){if(m===mode&&cells.length){return}mode=m;sw.forEach(function(b,i){b.setAttribute('aria-pressed',i===m)});flip.textContent=m?'Back to one kitchen':'Make it a building';cw.hidden=!m;rc.setAttribute('aria-label',m?'Drawing of a building cut away to show '+units+' matching kitchens':'Drawing of a kitchen with green cabinets, its countertops cut from the slab');if(!m&&cells.length>1)cells.length=1;build();script()}
flip.addEventListener('click',function(){set(mode?0:1)});
cnt.addEventListener('input',function(){units=+cnt.value;$('#cn').textContent=units;build();script()});
sw.forEach(function(b,i){b.setAttribute('aria-pressed',i===0)});
/* the sign by the address, cut from another slab */
var sg=$('#sg').getContext('2d');function sign(){sg.save();trace(sg,slabPath.map(function(q){return[q[0]*1400/1260,q[1]*560/630]}));sg.clip();sg.drawImage(stoneOf(1400,560,4242),0,0);sg.restore()}
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();sign()}},{rootMargin:'900px'});io.observe($('#sg'))}else sign();
build();script();judge();wake();
})();
