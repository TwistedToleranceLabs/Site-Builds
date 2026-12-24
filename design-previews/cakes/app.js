(function(){
/* A single-line script drawn for this cake: each letter is one squeeze of the bag.
   [path, advance, joins next letter?, joined from previous?] */
var G={
a:['M36-40C28-52 4-50 3-22C2 2 24 4 34-20L37-44C34-20 34-2 44-2C50-2 54-8 57-13',52,1,1],
b:['M4-16C18-40 27-70 23-86C19-98 9-90 9-70L8-20C8 2 34 4 36-18C38-36 24-42 17-33C22-24 38-30 48-35',50,1,1],
c:['M36-38C28-52 4-48 4-22C4 4 32 4 44-13',40,1,1],
d:['M36-40C28-52 4-50 3-22C2 2 24 4 34-20L41-90L36-24C35-4 40-2 46-3C52-4 56-9 59-14',54,1,1],
e:['M6-20C24-20 36-30 32-42C28-52 8-48 6-22C4 4 30 4 43-13',39,1,1],
f:['M4-14C24-36 36-70 30-86C24-98 13-86 14-60L16 24C17 42 28 40 26 22C25 8 18-2 16-6C28-4 36-10 43-15',39,1,1],
g:['M36-40C28-52 4-50 3-22C2 2 24 4 34-20L37-44L34 20C32 44 10 44 10 28C10 12 38-2 55-13',50,1,1],
h:['M4-16C18-40 28-70 24-86C20-98 10-90 10-70L8 0C10-24 18-44 28-44C40-44 34-16 36-6C38 2 48-4 54-13',49,1,1],
i:['M13-44C9-24 7-2 18-2C26-2 30-8 33-13M18-66L18.2-66',29,1,1],
j:['M16-44L11 22C9 44-9 42-7 28C-5 14 16 0 31-13M20-66L20.2-66',27,1,1],
k:['M4-16C18-40 26-70 22-86C18-98 8-90 8-70L6 0C8-20 14-42 26-44C38-44 34-24 14-24C24-22 26-2 38-2C46-2 50-8 53-13',49,1,1],
l:['M4-14C22-36 30-70 24-86C18-98 8-88 9-64L10-20C11-4 16-2 22-2C30-2 34-8 37-13',33,1,1],
m:['M5-38C11-48 13-40 11-30L8 0C10-24 16-44 25-44C35-44 30-20 28 0C30-24 36-44 45-44C56-44 49-16 51-6C53 2 62-4 67-13',63,1,1],
n:['M5-38C11-48 13-40 11-30L8 0C10-24 18-44 28-44C40-44 33-16 35-6C37 2 47-4 52-13',48,1,1],
o:['M28-46C10-50 3-36 3-22C3 2 36 4 37-22C38-40 26-50 20-42C22-30 38-32 48-36',47,1,1],
p:['M13-46L4 40L11-24C16-48 40-48 39-26C38-4 20 2 11-6C22 2 40 0 52-13',47,1,1],
q:['M36-40C28-52 4-50 3-22C2 2 24 4 34-20L37-44L33 34C36 44 46 28 44 14C42 4 50-6 57-13',52,1,1],
r:['M5-34C13-50 16-56 18-47C22-40 32-44 37-44C29-30 27-2 37-2C45-2 49-8 52-13',47,1,1],
s:['M21-50C15-32 36-26 32-10C28 4 11 2 7-6C18 2 36 2 46-13',41,1,1],
t:['M19-78L12-18C11-4 16-2 22-2C30-2 34-8 37-13M2-53L34-55',33,1,1],
u:['M8-44C4-24 2-2 14-2C26-2 32-20 36-44C32-20 32-2 42-2C50-2 54-8 57-13',52,1,1],
v:['M6-40C14-48 14-20 18-2C28-10 39-30 36-46C39-34 46-35 53-37',49,1,1],
w:['M8-44C4-24 2-2 13-2C24-2 30-20 32-40C28-20 28-2 38-2C50-2 59-24 56-46C59-34 66-35 73-37',69,1,1],
x:['M6-38C20-50 22-2 40-2C46-2 50-8 53-13M38-46L6 0',49,1,1],
y:['M8-44C4-24 2-4 14-4C26-4 32-20 36-44L32 20C30 44 8 44 8 28C8 12 36-2 55-13',50,1,1],
z:['M6-38C16-48 26-44 34-42L8-2C20-8 28 4 24 20C20 40 4 38 8 24C12 10 36-2 49-13',45,1,1],
A:['M6 0C24-20 42-70 50-92L56 0M16-34C34-46 54-40 68-36',66,0,0],B:['M18-88L12 0M4-76C20-98 60-96 56-70C54-54 36-50 22-50C52-52 66-40 60-20C54 4 22 4 6-8',68,0,0],
C:['M60-70C62-96 38-96 23-78C2-52 4 0 34 0C50 0 61-9 68-17',64,1,0],D:['M24-84L16-3M4-72C20-100 80-102 80-50C80-8 38 6 5-6',88,0,0],
E:['M56-78C46-98 16-94 18-70C20-54 36-52 42-52C18-54 4-38 6-20C10 6 42 4 57-14',53,1,0],F:['M8-76C24-98 50-84 72-92M42-88C38-50 36-20 27-6C20 4 8 0 8-11M20-48L56-50',60,0,0],
G:['M60-72C60-96 38-94 24-78C2-52 4 0 34 0C52 0 61-16 61-40L42-38M61-40C60-20 60-6 70-6',74,0,0],H:['M8-78C15-96 23-94 20-74L14 0M64-92C57-60 53-20 58-5C62 2 70-6 74-13M14-44C30-52 46-48 58-46',70,1,0],
I:['M10-88C26-94 40-90 52-92M32-90L28-2M8-2C24-6 36 0 50-4',58,0,0],J:['M12-84C28-94 48-90 60-92M44-90L37 4C33 30 6 26 8 6',62,0,0],
K:['M20-90L12 0M62-90C48-66 32-50 16-44C36-44 42-2 60-2C67-2 71-8 74-13',70,1,0],L:['M50-76C52-96 30-98 26-74L20-12C14 4 3-2 8-10C18-22 40 6 62-8',62,0,0],
M:['M6 0C13-30 18-64 22-90L42-30L70-90C69-60 67-30 72-6C74 2 81-6 85-13',81,1,0],N:['M8 0C12-30 15-60 19-90L56-4L66-92',74,0,0],
O:['M44-92C14-96 4-60 6-38C10 8 66 8 70-44C72-76 54-94 38-88C34-74 48-68 60-72',80,0,0],P:['M20-88L12 0M4-74C20-98 66-98 62-68C58-44 34-42 20-44',64,0,0],
Q:['M44-92C14-96 4-60 6-38C10 8 66 8 70-44C72-76 54-94 38-88M42-24C52-14 60 4 78-6',80,0,0],R:['M20-88L12 0M4-74C20-98 62-98 58-70C56-50 36-46 20-48C40-46 42-2 62-2C69-2 73-8 76-13',72,1,0],
S:['M56-74C56-96 26-96 22-74C20-52 56-48 54-22C52 4 16 6 7-16',64,0,0],T:['M4-78C22-98 48-82 74-92M44-88C39-50 37-20 33-2',58,0,0],
U:['M8-84C18-96 19-84 17-70C12-30 10 0 32 0C54 0 59-40 63-90C58-50 56-4 66-2C73-2 77-8 80-13',76,1,0],V:['M8-84C20-96 23-60 32 0C42-40 52-74 72-92',68,0,0],
W:['M8-84C18-96 17-50 26 0C36-24 43-44 49-62C52-40 54-20 62 0C72-40 80-70 98-92',94,0,0],X:['M10-84C26-96 44 0 68-4M66-90C44-60 24-30 6 0',74,0,0],
Y:['M8-88C12-60 18-48 32-48C46-48 57-64 63-90L55 12C50 38 24 36 28 18C32 4 56-4 72-13',67,1,0],Z:['M10-78C26-96 46-86 62-90L10-4C28-14 44 6 66-8',70,0,0],
0:['M32-88C6-88 4-2 28-2C56-2 56-88 32-88',58,0,0],1:['M8-70L28-88L24-2',38,0,0],2:['M8-70C10-96 52-94 44-62C38-40 16-18 6-2L50-4',58,0,0],3:['M8-78C18-96 50-90 44-66C40-50 26-48 20-48C44-50 54-34 46-16C38 4 10 2 4-14',58,0,0],
4:['M34-88L4-30L52-32M42-56L37-2',58,0,0],5:['M48-88L16-86L12-50C32-62 54-48 48-24C42 2 12 4 4-14',58,0,0],6:['M42-86C18-72 4-44 6-22C8 4 46 4 46-24C46-48 14-48 8-24',56,0,0],7:['M6-84L50-88C34-60 24-34 20-2',52,0,0],
8:['M42-74C36-94 10-92 12-70C14-50 48-44 46-20C44 4 6 4 6-20C8-44 40-50 42-74',56,0,0],9:['M44-66C40-92 8-90 8-66C8-44 40-44 44-66C46-40 40-14 28-2',54,0,0],
'!':['M16-90L11-28M9-4L9.2-4',26,0,0],'?':['M8-72C10-96 46-94 40-68C36-54 24-50 24-30M23-4L23.2-4',48,0,0],'.':['M8-4L8.2-4',20,0,0],',':['M10-5C12 2 8 8 4 12',20,0,0],"'":['M10-90L7-74',18,0,0],
'&':['M58-32C46-8 34-2 22-2C2-2 2-26 18-40C34-54 44-64 38-80C32-92 16-88 18-70C20-50 40-20 62-2',68,0,0],'-':['M4-34L28-36',34,0,0],'+':['M6-36L38-38M22-54L20-20',46,0,0],
'♥':['M36-8C10-30 2-46 8-58C14-72 32-70 36-52C42-70 60-70 64-56C68-42 56-26 36-8',74,0,0]
};

var $=function(s,r){return(r||document).querySelector(s)},all=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion:reduce)').matches,NS='http://www.w3.org/2000/svg';
var cv=$('#ice'),ctx=cv.getContext('2d'),W=1000,H=820,UP=140,D=innerWidth<700?1.4:Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;ctx.scale(D,D);ctx.translate(0,UP);
var ruler=document.createElementNS(NS,'path'),cache={};
function sample(d){if(cache[d])return cache[d];ruler.setAttribute('d',d);var L=ruler.getTotalLength(),n=Math.max(1,Math.round(L/2.6)),o=[];for(var i=0;i<=n;i++){var q=ruler.getPointAtLength(L*i/n);o.push([q.x-q.y*.19,q.y])}return cache[d]=o}
function nums(s){return s.match(/-?[\d.]+/g).map(Number)}
function clean(t){return t.replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ').split('').filter(function(c){return c===' '||Object.prototype.hasOwnProperty.call(G,c)}).join('').replace(/ +/g,' ').replace(/^ /,'')}
/* turn a line of text into squeezes of the bag */
function setLine(t){var x=0,prev=null,out=[];for(var k=0;k<t.length;k++){var ch=t[k];if(ch===' '){x+=30;prev=null;out.push({c:ch,x:x,p:[]});continue}
  var g=G[ch],p=[],segs=g[0].split('M').slice(1);segs.forEach(function(s,i){var pts=sample('M'+s);if(!i&&prev&&g[3]){var z=nums(s),a=[prev[0]-x,prev[1]];pts=sample('M'+a.join(' ')+'C'+[a[0]+8,a[1]-8,z[0]-9,z[1]-(ch==='e'?0:3),z[0],z[1]].join(' ')).concat(pts.slice(1))}p.push(pts)});
  out.push({c:ch,x:x,p:p});var n=nums(ch==='K'||ch==='M'||ch==='R'?segs[segs.length-1]:ch==='H'?segs[1]:segs[0]);prev=g[2]?[x+n[n.length-2],n[n.length-1]]:null;x+=g[1]+3}
  return{l:out,w:x}}
function layout(t){var words=t.split(' '),best=null,n;for(n=1;n<=Math.min(3,words.length);n++){
    var tot=t.length/n,lines=[],cur='';words.forEach(function(w){if(cur&&lines.length<n-1&&(cur+' '+w).length>tot+2.5){lines.push(cur);cur=w}else cur=cur?cur+' '+w:w});lines.push(cur);
    var L=lines.map(setLine),mw=Math.max.apply(0,L.map(function(l){return l.w}).concat(1)),s=Math.min(596/mw,258/(lines.length*118),1.75);if(!best||s>best.s*1.04)best={s:s,L:L}}
  var a=[],h=118*best.s,y0=268-(best.L.length-1)*h/2+34*best.s;
  best.L.forEach(function(l,i){l.l.forEach(function(g){a.push({c:g.c,p:g.p,tx:496-l.w*best.s/2+g.x*best.s,ty:y0+i*h,ts:best.s})});if(i<best.L.length-1)a.push({c:' ',p:[],tx:0,ty:0,ts:best.s})});return a}
var letters=[],icing='black',tip=null,hold=0,buddy=$('.buddy .petit'),clock=0;
var INK={black:['#1d1218','#42303a','#85727c'],pink:['#c41d58','#f0457f','#ff9dbd'],green:['#1c7253','#2f9f77','#8bd8bb'],white:['#d8bfc8','#fffaf7','#ffffff']};
function count(l){return l.p.reduce(function(a,p){return a+p.length},0)}
function write(t){var a=layout(t),i=0;while(i<a.length&&i<letters.length&&a[i].c===letters[i].c)i++;
  a.forEach(function(l,k){var o=k<i?letters[k]:null,e=o&&o.p.length;l.n=count(l);l.done=still?l.n:o?(o.done>=o.n?l.n:Math.min(o.done,l.n)):0;l.x=e?o.x:l.tx;l.y=e?o.y:l.ty;l.s=e?o.s:l.ts});
  letters=a;worry(t.length>32);wake()}
function poly(l,upto,dx,dy){var left=upto;l.p.forEach(function(p){if(left<=0)return;var n=Math.min(p.length,Math.ceil(left));left-=p.length;ctx.beginPath();ctx.moveTo(l.x+p[0][0]*l.s+dx,l.y+p[0][1]*l.s+dy);for(var i=1;i<n;i++)ctx.lineTo(l.x+p[i][0]*l.s+dx,l.y+p[i][1]*l.s+dy);if(n===1)ctx.lineTo(l.x+p[0][0]*l.s+dx+.1,l.y+p[0][1]*l.s+dy);ctx.stroke()})}
function draw(){ctx.clearRect(0,-UP,W,H);if(letters.length){var s=letters[0].s,w=Math.max(10,Math.min(17,11.5*s)),c=INK[icing];ctx.lineCap=ctx.lineJoin='round';
  function pass(col,lw,dx,dy,al){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.globalAlpha=al||1;letters.forEach(function(l){poly(l,l.done,dx,dy)});ctx.globalAlpha=1}
  pass(icing==='white'?'rgba(90,17,48,.36)':'rgba(90,17,48,.2)',w,2.5,5);pass(c[0],w,0,0);pass(c[1],w*.74,-.6,-1);
  /* the ridges a star tip leaves */
  ctx.strokeStyle=c[0];ctx.globalAlpha=.5;ctx.lineWidth=1.5;ctx.beginPath();letters.forEach(function(l){var left=l.done;l.p.forEach(function(p){var n=Math.min(p.length,Math.ceil(left));left-=p.length;for(var i=1;i<n-1;i+=2){var a=p[i-1],b=p[i+1],q=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,X=l.x+q[0]*l.s,Y=l.y+q[1]*l.s,r=w*.36;ctx.moveTo(X-uy*r-ux*r*.7,Y+ux*r-uy*r*.7);ctx.quadraticCurveTo(X+ux*r*.8,Y+uy*r*.8,X+uy*r-ux*r*.7,Y-ux*r-uy*r*.7)}})});ctx.stroke();ctx.globalAlpha=1;
  pass(c[2],w*.17,-w*.17,-w*.24,.85)}
  if(tip&&hold>0)bag(tip[0],tip[1],Math.min(1,hold/12))}
function bag(x,y,o){ctx.save();ctx.globalAlpha=o;ctx.translate(x,y-3);ctx.rotate(.5+Math.sin(clock/90)*.03);
  ctx.fillStyle='#b9bec6';ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(4,0);ctx.lineTo(15,-44);ctx.lineTo(-15,-44);ctx.fill();ctx.fillStyle='#e9ecf0';ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(0,-2);ctx.lineTo(-2,-44);ctx.lineTo(-12,-44);ctx.fill();
  var g=ctx.createLinearGradient(-50,0,60,0);g.addColorStop(0,'#fff');g.addColorStop(.6,'#fdeef3');g.addColorStop(1,'#efbccd');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-16,-40);ctx.lineTo(16,-40);ctx.bezierCurveTo(44,-100,66,-140,46,-196);ctx.bezierCurveTo(30,-214,22,-206,10,-214);ctx.bezierCurveTo(-6,-204,-22,-216,-40,-196);ctx.bezierCurveTo(-64,-140,-44,-100,-16,-40);ctx.fill();
  ctx.strokeStyle='rgba(150,50,90,.28)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-6,-60);ctx.quadraticCurveTo(-26,-120,-18,-190);ctx.moveTo(10,-64);ctx.quadraticCurveTo(30,-120,20,-196);ctx.stroke();
  ctx.fillStyle=INK[icing][1];ctx.beginPath();ctx.moveTo(-40,-196);ctx.bezierCurveTo(-30,-240,36,-240,46,-196);ctx.bezierCurveTo(20,-212,-10,-206,-40,-196);ctx.fill();ctx.restore()}
var raf=null,lt=0;
function wake(){if(still){letters.forEach(function(l){l.x=l.tx;l.y=l.ty;l.s=l.ts});draw();return}if(!raf){lt=performance.now();raf=requestAnimationFrame(tick)}}
function tick(t){var dt=Math.max(0,Math.min(50,t-lt));lt=t;clock+=dt;var back=0,move=false;letters.forEach(function(l){back+=l.n-l.done;var k=1-Math.pow(.988,dt);['x','y','s'].forEach(function(q){var d=l['t'+q]-l[q];if(Math.abs(d)>.002){l[q]+=d*k;move=true}else l[q]=l['t'+q]})});
  var go=dt*Math.max(.26,back/1600),was=back>0;
  for(var i=0;i<letters.length&&go>0;i++){var l=letters[i],r=l.n-l.done;if(r>0){var u=Math.min(r,go);l.done+=u;go-=u;var m=Math.floor(l.done)-1,j=0;while(j<l.p.length-1&&m>=l.p[j].length){m-=l.p[j].length;j++}var q=l.p[j][Math.max(0,Math.min(l.p[j].length-1,m))];tip=[l.x+q[0]*l.s,l.y+q[1]*l.s];hold=26}}
  if(was){if(tip)look(tip)}else if(hold>0){hold-=dt/22;tip[1]-=dt*.12;tip[0]+=dt*.05;if(hold<=0){hold=0;cheer()}}
  draw();raf=(back>0||move||hold>0)?requestAnimationFrame(tick):null}
/* the petit four watches */
function look(p){var r=cv.getBoundingClientRect();eyes(r.left+p[0]/W*r.width,r.top+(p[1]+UP)/H*r.height)}
var pets=all('.petit').map(function(s){return{s:s,e:all('.eye',s),m:$('.mo',s)}});
function eyes(x,y){pets.forEach(function(p){var r=p.s.getBoundingClientRect(),dx=x-r.left-r.width/2,dy=y-r.top-r.height*.52,d=Math.hypot(dx,dy)||1,m=Math.min(7,d/18);p.e.forEach(function(e){e.setAttribute('transform','translate('+(dx/d*m).toFixed(1)+' '+(dy/d*m*.9).toFixed(1)+')')})})}
function mouth(d,f){pets[0].m.setAttribute('d',d);pets[0].m.setAttribute('fill',f||'none')}
var worried=false;function worry(b){worried=b;mouth(b?'M90 144Q100 134 110 144':'M88 138Q100 151 112 138')}
function cheer(){if(still)return;buddy.classList.remove('hop');void buddy.getBoundingClientRect();buddy.classList.add('hop');if(!worried){mouth('M86 137Q100 141 114 137Q111 155 100 155Q89 155 86 137Z','#c4164f');setTimeout(function(){worry(worried)},1300)}}
if(!still)addEventListener('pointermove',function(e){if(!raf)eyes(e.clientX,e.clientY)},{passive:true});
/* controls */
var root=document.documentElement,plate=$('#plate'),msg=$('#msg'),touched=false;
var OCC={birthday:['Happy Birthday Mom','white','black','a birthday cake'],wedding:['Mr. & Mrs.','white','pink','a wedding cake'],baby:['Welcome, Baby','mint','pink','a baby shower cake'],grad:['You did it!','white','black','a graduation cake'],because:['Love you \u2665','chocolate','white','a cake']};
var FR={white:['#fffdfa','#f6e9ea','#ffdbe5'],pink:['#ffb3c9','#f78fae','#ffffff'],mint:['#c3ecdd','#9fd8c3','#ffffff'],chocolate:['#7a4a35','#c98f72','#fbe3d2']};
function val(n){return $('input[name='+n+']:checked').value}function pick(n,v){$('input[name='+n+'][value='+v+']').checked=true}
function dress(){var f=FR[val('f')];icing=val('i');['--ft','--fs','--sh'].forEach(function(k,i){plate.style.setProperty(k,f[i])});root.style.setProperty('--h',{black:'#ff7ba3',pink:'#ee3f7c',green:'#6cc7a5',white:'#ffc2d3'}[icing]);
  var o=val('o');all('.deco').forEach(function(g){g.toggleAttribute('hidden',g.dataset.o!==o)});order();if(!raf)draw()}
function order(){var t=clean(msg.value).trim(),b=document.createElement('b'),s=$('#slip');b.textContent=t;s.textContent='When you call, just say: \u201cI would like '+OCC[val('o')][3]+' with '+val('f')+' frosting'+(t?' that says ':'.');if(t)s.append(b,' in '+val('i')+'.');s.append('\u201d');cv.setAttribute('aria-label','A drawn cake with '+val('f')+' frosting'+(t?' that says '+t:''))}
msg.addEventListener('input',function(){touched=true;write(clean(msg.value));order()});
msg.addEventListener('focus',function(){if(!touched)msg.select()});
all('input[name=o]').forEach(function(r){r.addEventListener('change',function(){var o=OCC[r.value];pick('f',o[1]);pick('i',o[2]);dress();if(!touched||!msg.value.trim()){msg.value=o[0];touched=false;letters=[];write(o[0]);order()}})});
all('input[name=f],input[name=i]').forEach(function(r){r.addEventListener('change',function(){var f=val('f'),i=val('i');if(f===i)r.name==='f'?pick('i',f==='white'?'black':'white'):pick('f',i==='white'?'pink':'white');else if(f==='chocolate'&&(i==='black'||i==='green'))r.name==='f'?pick('i','white'):pick('f','white');dress()})});
/* take the drawing with you */
var sv=$('#save');sv.addEventListener('click',function(){hold=0;letters.forEach(function(l){l.done=l.n;l.x=l.tx;l.y=l.ty;l.s=l.ts});draw();
  var s=$('.cake').cloneNode(true),p=$('.plain',s);p.remove();all('[hidden]',s).forEach(function(n){n.remove()});s.setAttribute('width',1000);s.setAttribute('height',680);s.setAttribute('style',plate.getAttribute('style'));
  var lg=$('.mark').cloneNode(true);$('.ghost',lg).remove();lg.setAttribute('xmlns',NS);lg.setAttribute('width',836);lg.setAttribute('height',300);
  pic(s,function(im){pic(lg,function(li){var c=document.createElement('canvas');c.width=1200;c.height=1000;var x=c.getContext('2d');x.fillStyle='#ff9dbb';x.fillRect(0,0,1200,1000);x.drawImage(im,100,50);x.drawImage(cv,100,50-UP,1000,H);
    x.fillStyle='#fff';x.fillRect(0,776,1200,224);x.drawImage(li,60,790,543,195);x.fillStyle='#1d1218';x.font='800 60px "Nunito Sans",sans-serif';x.fillText('678-673-6707',670,880);x.font='600 32px "Nunito Sans",sans-serif';x.fillText('12 Greenville Street, Newnan',672,930);
    var a=document.createElement('a');a.download='my-cake.png';a.href=c.toDataURL('image/png');a.click();sv.textContent='Saved. Bring it with you!';setTimeout(function(){sv.textContent='Save the picture'},3500)})})});
function pic(n,f){var i=new Image();i.onload=function(){f(i)};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(n))}
dress();if(still)write(msg.value);else setTimeout(function(){if(!letters.length)write(clean(msg.value))},900);
})();
