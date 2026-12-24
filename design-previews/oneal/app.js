/* The suite: every line is projected from feet, so the room can change size. */
var LAYERS=['shellL','shellR','shellB','deck','joist','floor','pool','track','stud','batt','loop','boardL','boardR','boardB','seam','glass','door','wire','angle','tee','tile','light','cable','finB','finA','ladder','cut'];
function scene(o){
  var W=o.w,D=o.d,H=o.h,t=o.t,vw=o.vw,vh=o.vh,T=H+3,out={},n={stud:0,bay:0,board:0,tile:0,fin:0};
  LAYERS.forEach(function(l){out[l]=''});
  var s0=Math.min((vw-(o.small?34:84))/(W+1),(vh-(o.small?50:56))/(T+1.2)),c=15,f=s0*c,cx=vw/2+(o.small?6:14),top=(vh-(T+1.2)*s0-(o.small?26:30))/2,base=top+(T+.6)*s0;
  var ex=W*.5+(o.px||0)*W*.16,ez=3.3+(o.pz||0)*1.1;
  function P(x,y,z){var k=f/(y+c);return [cx+(ex-W/2)*s0+(x-ex)*k,base-ez*s0-(z-ez)*k]}
  function q(p){return Math.round(p[0]*10)/10+' '+Math.round(p[1]*10)/10}
  function poly(l,a){out[l]+='M'+a.map(function(p){return q(P(p[0],p[1],p[2]))}).join('L')+'z'}
  function line(l,a){out[l]+='M'+a.map(function(p){return q(P(p[0],p[1],p[2]))}).join('L')}
  function cl(v){return v<0?0:v>1?1:v}
  function ease(v){v=cl(v);return 1-(1-v)*(1-v)*(1-v)}
  /* progress of item i of m inside a layer that starts at a and lasts b */
  function pr(a,b,i,m){return ease(((t-a)/b*(1+.35)-i/m)/.35)}
  poly('shellB',[[0,D,0],[W,D,0],[W,D,T],[0,D,T]]);poly('shellL',[[0,0,0],[0,D,0],[0,D,T],[0,0,T]]);poly('shellR',[[W,0,0],[W,D,0],[W,D,T],[W,0,T]]);
  poly('deck',[[0,0,T],[W,0,T],[W,D,T],[0,D,T]]);poly('floor',[[0,0,0],[W,0,0],[W,D,0],[0,D,0]]);
  var i,j,k,x,y,g;
  for(y=2;y<D;y+=4){line('joist',[[0,y,T-.1],[W,y,T-.1]]);line('joist',[[0,y,T-1.5],[W,y,T-1.5]]);var zz=[];for(x=0,k=0;x<=W;x+=1,k++)zz.push([x,y,k%2?T-1.5:T-.1]);line('joist',zz)}
  /* walls: u along the wall, opening [u0,u1,z0,z1] */
  var dw=Math.round(W*.6/4)*4,wy=Math.max(4,Math.round(D*.34/4)*4);
  var walls=[{k:'L',len:D,at:function(u,z){return [.02,D-u,z]},op:[D-wy-6,D-wy,3,7]},{k:'B',len:W,at:function(u,z){return [u,D-.02,z]},op:[dw,dw+3,0,7]},{k:'R',len:D,at:function(u,z){return [W-.02,u,z]},op:null}];
  var total=0,done=0;walls.forEach(function(w){total+=Math.floor(w.len/(4/3))+1});
  var zt=H+.6,bt=0,bd=0;walls.forEach(function(w){bt+=Math.ceil(w.len/4)});
  walls.forEach(function(w){
    var A=w.at,op=w.op,m=Math.floor(w.len/(4/3)+.001);
    function rect(l,u0,u1,z0,z1){if(u1-u0>.01&&z1-z0>.01)poly(l,[A(u0,z0),A(u1,z0),A(u1,z1),A(u0,z1)])}
    var tp=pr(0,.35,0,1);if(tp>0){if(op&&op[2]===0){rect('track',0,op[0]*tp,0,.14);rect('track',op[1],op[1]+(w.len-op[1])*tp,0,.14)}else rect('track',0,w.len*tp,0,.14);rect('track',0,w.len*tp,zt-.14,zt)}
    var list=[];for(i=0;i<=m;i++){var u=Math.min(i*4/3,w.len-.14);list.push(u)}
    list.forEach(function(u,i){
      var p=pr(.12,.88,done++,total);if(p<=0)return;if(p>.6)n.stud++;var h=zt*p,a=u,b=u+.14;
      if(op&&u>op[0]-.05&&u<op[1]-.05){if(op[2]>0)rect('stud',a,b,0,Math.min(h,op[2]));rect('stud',a,b,op[3],Math.max(op[3],h))}else rect('stud',a,b,0,h);
    });
    if(op){var hp=pr(.5,.5,1,3);if(hp>0){rect('stud',op[0],op[0]+(op[1]-op[0])*hp,op[3],op[3]+.2);if(op[2]>0)rect('stud',op[0],op[0]+(op[1]-op[0])*hp,op[2]-.2,op[2]);rect('stud',op[0]-.14,op[0],0,op[3]*hp);rect('stud',op[1],op[1]+.14,0,op[3]*hp)}}
    for(i=0;i<list.length-1;i++){
      var ip=pr(1,1,bd*4+i,bt*3.2+4);if(ip<=0)continue;if(ip>.6)n.bay++;
      var u0=list[i]+.16,u1=list[i+1]-.02,seg=op&&u0+.4>op[0]&&u0+.4<op[1]?[[0,op[2]],[op[3]+.2,zt]]:[[.1,zt-.1]];
      if(t<3.25)seg.forEach(function(s){var z1=s[0]+(s[1]-s[0])*ip;if(z1-s[0]<.2)return;rect('batt',u0,u1,s[0],z1);var pts=[],z=s[0]+.25,r=0;for(;z<z1-.1;z+=.42,r++)pts.push(A(r%2?u1-.1:u0+.1,z));if(pts.length>1){var d='M'+q(P.apply(null,pts[0]));for(k=1;k<pts.length;k++){var a=P.apply(null,pts[k-1]),b=P.apply(null,pts[k]);d+='C'+q([b[0],a[1]])+' '+q([a[0],b[1]])+' '+q(b)}out.loop+=d}});
    }
    for(i=0;i<Math.ceil(w.len/4);i++){
      var bp=pr(2,1,bd++,bt);if(bp<=0)continue;if(bp>.6)n.board++;var a=i*4,b=Math.min(w.len,a+4),h=zt*bp,l='board'+w.k;
      if(op&&a<op[1]&&b>op[0]){var o0=Math.max(a,op[0]),o1=Math.min(b,op[1]);rect(l,a,o0,0,h);rect(l,o1,b,0,h);rect(l,o0,o1,0,Math.min(h,op[2]));rect(l,o0,o1,op[3],Math.max(op[3],h))}
      else rect(l,a,b,0,h);
      if(bp>.98&&b<w.len){for(var z=.6;z<H;z+=1.4){var s=P.apply(null,A(b-.12,z)),r=P.apply(null,A(b+.12,z));out.seam+='M'+q(s)+'h.1M'+q(r)+'h.1'}line('seam',[A(b,0),A(b,H)])}
    }
    if(op&&t>2.9){var z0=op[2];if(z0===0){rect('door',op[0],op[1],0,op[3]);}else{rect('glass',op[0],op[1],z0,op[3]);line('seam',[A(op[0]+2,z0),A(op[0]+2,op[3])]);line('seam',[A(op[0]+4,z0),A(op[0]+4,op[3])])}}
  });
  /* grid */
  var cols=Math.round(W/4),rows=Math.round(D/2),gp;
  for(i=1;i<cols;i++){gp=pr(3,.6,i-1,cols);if(gp>0){poly('tee',[[i*4-.05,0,H],[i*4+.05,0,H],[i*4+.05,D*gp,H],[i*4-.05,D*gp,H]]);for(y=2;y<D*gp;y+=4)line('wire',[[i*4,y,H],[i*4,y,T-1.5]])}}
  gp=pr(3,.4,0,2);if(gp>0)[[.0,.14],[W-.14,W]].forEach(function(e){poly('angle',[[e[0],0,H],[e[1],0,H],[e[1],D*gp,H],[e[0],D*gp,H]])});
  for(j=1;j<rows;j++){gp=pr(3.35,.65,j-1,rows);if(gp>0)poly('tee',[[0,j*2-.045,H],[W*gp,j*2-.045,H],[W*gp,j*2+.045,H],[0,j*2+.045,H]])}
  var m=cols*rows,mid=Math.floor(cols/2);
  for(j=rows-1;j>=0;j--)for(i=0;i<cols;i++){
    var ord=(rows-1-j)*cols+i,p=pr(4,1,ord,m);if(p<=0)continue;if(p>.6)n.tile++;
    var e=1-p,li=(j%4===1)&&(cols<5?i%2===1:(i%3===1)),lift=e*2.2,a=i*4+.07,b=i*4+3.93,y0=j*2+.06,y1=j*2+1.94;
    poly(li?'light':'tile',[[a,y0,H+.02+lift],[b,y0,H+.02+lift*.35],[b,y1,H+.02+lift*.35],[a,y1,H+.02+lift]]);
    if(li&&p>.9)poly('pool',[[a-1.2,y0-1,0],[b+1.2,y0-1,0],[b+1.2,y1+1,0],[a-1.2,y1+1,0]]);
  }
  /* specialty: hung baffles running front to back, a wave cut along the bottom */
  var F=2*Math.max(4,Math.round(W*.29)),fx=W*.15,sp=W*.7/(F-1),y2=D*.86,y3=D*.1,N=26,ord=[];
  for(i=0;i<F/2;i++)ord.push(i,F-1-i);
  ord.forEach(function(i,r){var fp=pr(5,1,r,F);if(fp<=0)return;if(fp>.6)n.fin++;x=fx+i*sp;var zt2=H-.55*fp,pts=[[x,y3,zt2],[x,y2,zt2]];
    for(k=N;k>=0;k--){var u=k/N;pts.push([x,y3+(y2-y3)*u,zt2-(.55+.85*(.5+.5*Math.sin(u*9.4+i*.55)))*fp])}
    [.12,.5,.88].forEach(function(u){var y=y3+(y2-y3)*u;line('cable',[[x,y,H],[x,y,zt2]])});poly(i<F/2?'finA':'finB',pts)});
  /* a six foot ladder, gone when the job is done */
  if(t<5.6){var lx=W*.2,ly=D*.2;[[-.75,-.55],[.75,.55]].forEach(function(e){line('ladder',[[lx+e[0],ly-1.6,0],[lx+e[1],ly,6]]);line('ladder',[[lx+e[0],ly+1.6,0],[lx+e[1],ly,6]])});for(k=1;k<6;k++){var u=k/6;line('ladder',[[lx-.75+.2*u,ly-1.6*(1-u),k],[lx+.75-.2*u,ly-1.6*(1-u),k]])}line('ladder',[[lx-.6,ly,6],[lx+.6,ly,6]])}
  /* the cut: slab, walls and deck sliced at the front */
  function cutr(a,b,z0,z1){poly('cut',[[a,0,z0],[b,0,z0],[b,0,z1],[a,0,z1]])}
  cutr(-.4,W+.4,-.6,0);cutr(-.4,W+.4,T,T+.5);cutr(-.4,0,0,T);cutr(W,W+.4,0,T);
  var a0=P(0,0,-.6),a1=P(W,0,-.6),h0=P(-.4,0,0),h1=P(-.4,0,H);
  return {d:out,n:n,dim:{y:a0[1]+(o.small?16:22),x0:a0[0],x1:a1[0],hx:h0[0]-(o.small?9:20),h0:h0[1],h1:h1[1]}};
}
if(typeof module!=='undefined')module.exports={scene:scene,LAYERS:LAYERS};
if(typeof document!=='undefined')(function(){
  var R=document.documentElement;R.classList.add('js');
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,svg=document.getElementById('suite'),paths={},$=function(i){return document.getElementById(i)};
  LAYERS.forEach(function(l){paths[l]=svg.querySelector('.'+l)});
  var room={w:24,d:32,h:10},sv=5,px=0,pz=0,tx=0,tz=0,small=false,range=$('range'),stops=[].slice.call(document.querySelectorAll('.stops button')),raf=0,goal=null,from=0,t0=0,dur=0;
  var names=['Bare shell','Framing up','Insulation in','Drywall hung','Ceiling in','Specialty ceiling hung'];
  function tt(s){return s<=3?s:s<=4?3+(s-3)*2:5+(s-4)}
  function draw(){
    var r=scene({w:room.w,d:room.d,h:room.h,t:tt(sv),vw:small?390:1000,vh:small?262:640,small:small,px:px,pz:pz});
    for(var k in r.d)paths[k].setAttribute('d',r.d[k]);
    paths.seam.style.opacity=Math.max(.0,1-Math.max(0,sv-3)*1.4);
    var d=r.dim;$('dimw').setAttribute('d','M'+d.x0+' '+d.y+'H'+d.x1+'M'+(d.x0-4)+' '+(d.y+4)+'l8 -8M'+(d.x1-4)+' '+(d.y+4)+'l8 -8');$('dimh').setAttribute('d','M'+d.hx+' '+d.h0+'V'+d.h1+'M'+(d.hx-4)+' '+(d.h0+4)+'l8 -8M'+(d.hx-4)+' '+(d.h1+4)+'l8 -8');
    var a=$('tw'),b=$('th');a.textContent=room.w+'′-0″';a.setAttribute('x',(d.x0+d.x1)/2);a.setAttribute('y',d.y+(small?4:5));b.textContent=room.h+'′-0″';b.setAttribute('transform','translate('+(d.hx+(small?4:5))+' '+(d.h0+d.h1)/2+') rotate(-90)');
    $('n1').textContent=r.n.stud;$('n2').textContent=r.n.bay;$('n3').textContent=r.n.board;$('n4').textContent=r.n.tile;$('n5').textContent=r.n.fin;
    range.value=sv;var i=Math.round(sv);range.setAttribute('aria-valuetext',names[i]);range.style.setProperty('--p',sv/5*100+'%');
    stops.forEach(function(s,k){s.setAttribute('aria-pressed',Math.abs(sv-k)<.02);s.classList.toggle('past',k>0&&sv>=k-.02)});
  }
  function tick(now){
    var more=false;
    if(goal!==null){var u=Math.min(1,(now-t0)/dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;sv=from+(goal-from)*e;if(u<1)more=true;else{sv=goal;goal=null}}
    px+=(tx-px)*.1;pz+=(tz-pz)*.1;if(Math.abs(tx-px)+Math.abs(tz-pz)>.004)more=true;
    draw();raf=more?requestAnimationFrame(tick):0;
  }
  function wake(){if(!raf)raf=requestAnimationFrame(tick)}
  function go(s,ms){if(still){sv=s;goal=null;wake();return}from=sv;goal=s;t0=performance.now();dur=ms||Math.max(500,Math.abs(s-sv)*620);wake()}
  function size(){var s=innerWidth<=700;if(s!==small||!size.x){small=s;size.x=1;svg.setAttribute('viewBox',s?'0 0 390 262':'0 0 1000 640');svg.classList.toggle('small',s);draw()}}
  if(!still)sv=0;size();if(!still)setTimeout(function(){go(5,3000)},350);
  range.addEventListener('input',function(){goal=null;sv=+range.value;wake()});
  stops.forEach(function(b,k){b.addEventListener('click',function(){go(k)})});
  document.querySelectorAll('[data-step]').forEach(function(a){a.addEventListener('click',function(){var k=+a.dataset.step;setTimeout(function(){go(k)},350)})});
  if(!still&&matchMedia('(hover:hover)').matches){svg.addEventListener('pointermove',function(e){var b=svg.getBoundingClientRect();tx=((e.clientX-b.left)/b.width-.5)*2;tz=-((e.clientY-b.top)/b.height-.5)*2;wake()});svg.addEventListener('pointerleave',function(){tx=tz=0;wake()})}
  var lim={w:[16,40,4],d:[16,48,4],h:[8,14,1]};
  document.querySelectorAll('.room button').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.k,l=lim[k];room[k]=Math.max(l[0],Math.min(l[1],room[k]+l[2]*b.dataset.by));$('v'+k).textContent=room[k]+' ft';
    document.querySelectorAll('.room button[data-k='+k+']').forEach(function(x){x.disabled=room[k]===(x.dataset.by>0?l[1]:l[0])});wake()})});
  $('use').addEventListener('click',function(){
    var r=scene({w:room.w,d:room.d,h:room.h,t:6,vw:1000,vh:640}).n;
    $('b4').value='A room about '+room.w+' ft x '+room.d+' ft with a '+room.h+' ft ceiling.\nRough count from the drawing: '+r.stud+' studs, '+r.board+' boards, '+r.tile+' ceiling tiles.';
  });
  var f=document.querySelector('form');
  f.addEventListener('submit',function(e){e.preventDefault();var bad;f.querySelectorAll('[required]').forEach(function(i){var x=!i.value.trim();i.setAttribute('aria-invalid',x);if(x&&!bad)bad=i});
    var m=f.querySelector('.msg');if(bad){m.className='msg';m.textContent='Please fill in: '+f.querySelector('label[for='+bad.id+']').textContent;bad.focus();return}
    m.className='msg ok';m.textContent='This is a design preview, so nothing was sent. Call 404-352-8420 and ask for Craig.'});
})();
