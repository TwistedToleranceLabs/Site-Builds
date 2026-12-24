(function(){
var root=document.documentElement,still=root.className.indexOf('still')>=0,$=function(i){return document.getElementById(i)};
/* ---- fogged glass ---- */
var hero=$('hero'),cv=$('fog'),x=cv.getContext('2d'),sq=$('sq'),btn=$('wipe'),photo=$('photo'),W,H,D,blade,clear=false,busy=false,drips=[],small=new Image(),grid,GX=24,GY=14,touched=false;
var tint=function(){/* breath on glass: a soft blur of the picture, washed pale, with beads of water */
  x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  var r=photo.naturalWidth/photo.naturalHeight,cr=W/H,sw=small.naturalWidth,sh=small.naturalHeight,cw,ch;if(cr>r){cw=sw;ch=sw/cr}else{ch=sh;cw=sh*cr}
  if(sw)x.drawImage(small,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,W,H);
  var dc=$('decal'),dr=dc.getBoundingClientRect(),hr=hero.getBoundingClientRect(),t=document.createElement('canvas');t.width=t.height=26;if(dc.naturalWidth){t.getContext('2d').drawImage(dc,0,0,26,26);x.globalAlpha=.9;x.drawImage(t,dr.left-hr.left,dr.top-hr.top,dr.width,dr.height);x.globalAlpha=1}
  x.fillStyle='rgba(229,242,236,.8)';x.fillRect(0,0,W,H);
  var n=Math.round(W*H/330),i,a,b,s;
  for(i=0;i<n;i++){a=Math.random()*W;b=Math.random()*H;s=Math.random();s=s*s*s*3.1+.5;x.fillStyle=Math.random()<.55?'rgba(255,255,255,.55)':'rgba(70,110,98,.17)';x.beginPath();x.arc(a,b,s,0,7);x.fill()}
  for(i=0;i<W/60;i++){a=Math.random()*W;b=Math.random()*H*.8;s=40+Math.random()*150;x.fillStyle='rgba(255,255,255,.16)';x.fillRect(a,b,2+Math.random()*2,s);x.fillStyle='rgba(70,110,98,.3)';x.beginPath();x.arc(a+1.5,b+s,3.4,0,7);x.fill()}
  grid=[];drips=[]};
var size=function(){var r=hero.getBoundingClientRect();D=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;x.setTransform(D,0,0,D,0,0);blade=W<760?140:178;if(clear)x.clearRect(0,0,W,H);else tint()};
var last=null;
var stroke=function(ax,ay,bx,by,ang,from){/* a turning blade sweeps a fan, so walk it round in small steps */
  if(from!=null&&Math.abs(from-ang)>.01){var m=Math.max(2,Math.ceil(Math.abs(ang-from)/.12)),k,pa=from;for(k=1;k<=m;k++){var na=from+(ang-from)*k/m;wipe(ax+(bx-ax)*(k-1)/m,ay+(by-ay)*(k-1)/m,ax+(bx-ax)*k/m,ay+(by-ay)*k/m,na,pa,k==m);pa=na}}else wipe(ax,ay,bx,by,ang,ang,true)};
var wipe=function(ax,ay,bx,by,ang,old,drip){/* clear the four-sided patch between the last blade position and this one */
  var c0=Math.cos(old+Math.PI/2)*blade/2,s0=Math.sin(old+Math.PI/2)*blade/2;
  var c=Math.cos(ang+Math.PI/2)*blade/2,s=Math.sin(ang+Math.PI/2)*blade/2;
  x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.moveTo(ax-c0,ay-s0);x.lineTo(ax+c0,ay+s0);x.lineTo(bx+c,by+s);x.lineTo(bx-c,by-s);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(ax-c0,ay-s0);x.lineTo(bx-c,by-s);x.lineTo(ax+c0,ay+s0);x.lineTo(bx+c,by+s);x.closePath();x.fill();
  x.globalCompositeOperation='source-over';x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.6;[1,-1].forEach(function(k){x.beginPath();x.moveTo(ax+c0*k,ay+s0*k);x.lineTo(bx+c*k,by+s*k);x.stroke()});
  var low=s>0?1:-1;if(drip&&Math.random()<.09&&drips.length<14)drips.push({x:bx+c*low,y:by+s*low,v:.5+Math.random()*1.4,l:50+Math.random()*150});
  var steps=Math.ceil(Math.hypot(bx-ax,by-ay)/20)+1;for(var i=0;i<=steps;i++)for(var j=-4;j<=4;j++){var px=ax+(bx-ax)*i/steps+c*j/4,py=ay+(by-ay)*i/steps+s*j/4,g=Math.floor(px/W*GX)+Math.floor(py/H*GY)*GX;if(px>=0&&px<W&&py>=0&&py<H)grid[g]=1}
};
var hold=function(px,py,ang){sq.style.transform='translate('+px+'px,'+(py-sq.clientHeight/2)+'px) rotate('+ang+'rad)'};
var finish=function(){if(clear)return;clear=true;hero.classList.add('done');sq.classList.remove('on');cv.animate([{opacity:1},{opacity:0}],{duration:500,easing:'ease-out'}).onfinish=function(){x.clearRect(0,0,W,H)};btn.textContent='Fog it up again'};
var count=function(){var n=0;for(var i=0;i<GX*GY;i++)if(grid[i])n++;return n/(GX*GY)};
/* drive the squeegee along a list of points */
var run=function(P,ms,done){busy=true;sq.classList.add('on');var L=[0],i;for(i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));var T=L[L.length-1],t0,pa=1,ax=P[0][0],ay=P[0][1],an=0;
  var f=function(t){if(!busy)return;t0=t0||t;var k=Math.min(1,(t-t0)/ms),d=(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2)*T,a=1;while(a<L.length-1&&L[a]<d)a++;var q=(d-L[a-1])/((L[a]-L[a-1])||1),bx=P[a-1][0]+(P[a][0]-P[a-1][0])*q,by=P[a-1][1]+(P[a][1]-P[a-1][1])*q;
    for(;pa<a;pa++){an=P[pa][2]!=null?P[pa][2]:an;stroke(ax,ay,P[pa][0],P[pa][1],an);ax=P[pa][0];ay=P[pa][1]}
    var dx=bx-ax,dy=by-ay;if(Math.hypot(dx,dy)>1){an=P[a][2]!=null?P[a][2]:Math.atan2(dy,dx);stroke(ax,ay,bx,by,an);ax=bx;ay=by}hold(bx,by,an);
    if(k<1)requestAnimationFrame(f);else{busy=false;sq.classList.remove('on');done&&done()}};requestAnimationFrame(f)};
var rows=function(){var n=Math.ceil(H/(blade*.86)),P=[],i,y;for(i=0;i<n;i++){y=blade*.43+i*(H-blade*.86)/(n-1||1);if(i%2){P.push([W+20,y,Math.PI],[-20,y,Math.PI])}else P.push([-20,y,0],[W+20,y,0])}return P};
/* small, once: the squeegee cleans off the sign */
var intro=function(){var r=$('decal').getBoundingClientRect(),h=hero.getBoundingClientRect(),l=r.left-h.left-30,t=r.top-h.top,w=r.width+60,n=Math.max(1,Math.ceil(r.height/(blade*.84))),P=[],i,y;for(i=0;i<n;i++){y=t+r.height*(i+.5)/n;if(i%2)P.push([l+w,y,Math.PI],[l,y,Math.PI]);else P.push([l,y,0],[l+w,y,0])}run(P,n>1?1500:900)};
if(!still&&cv.animate){
  btn.hidden=false;
  btn.addEventListener('click',function(){touched=true;if(clear){clear=false;hero.classList.remove('done');btn.textContent='Clear the glass';tint();cv.animate([{opacity:0},{opacity:1}],{duration:700})}else{busy=false;setTimeout(function(){run(rows(),1900,finish)},20)}});
  var pos=function(e){var r=hero.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  var ang=0,wet=false;
  hero.addEventListener('pointermove',function(e){if(clear||e.target.closest('a,button')){sq.classList.remove('on');last=null;return}
    var p=pos(e);busy=false;touched=true;
    if(last){var dx=p[0]-last[0],dy=p[1]-last[1];if(Math.hypot(dx,dy)<4)return;var a=Math.atan2(dy,dx),df=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));var was=ang;if(Math.abs(df)>2.2||!wet){ang=a;was=null}else ang+=df*.3;wet=true;stroke(last[0],last[1],p[0],p[1],ang,was)}
    last=p;sq.classList.add('on');hold(p[0],p[1],ang);if(count()>.7)finish()});
  hero.addEventListener('pointerleave',function(){last=null;if(!busy)sq.classList.remove('on')});
  hero.addEventListener('pointerup',function(e){if(e.pointerType=='touch'){last=null;sq.classList.remove('on')}});
  hero.addEventListener('pointercancel',function(){last=null;sq.classList.remove('on')});
  var go=function(){size();setTimeout(function(){if(!touched)intro()},350)};
  var start=function(){small.onload=go;small.src=innerWidth<=760?'img/shower-ms.jpg':'img/shower-s.jpg'};
  size();start();
  var lw=innerWidth;addEventListener('resize',function(){if(innerWidth!=lw||Math.abs(hero.clientHeight-H)>80){lw=innerWidth;size()}});
  /* water runs down from the edge of each stroke */
  (function rain(){if(!clear&&drips.length&&scrollY<H){x.globalCompositeOperation='destination-out';drips=drips.filter(function(d){x.fillStyle='#000';x.fillRect(d.x-1.6,d.y,3.2,d.v+1);x.beginPath();x.arc(d.x,d.y+d.v,2.6,0,7);x.fill();d.y+=d.v;d.l-=d.v;return d.l>0});x.globalCompositeOperation='source-over'}requestAnimationFrame(rain)})();
}else cv.style.display='none';
/* ---- the rack ---- */
var S=[].slice.call(document.querySelectorAll('.sheet'));
var pull=function(i){S.forEach(function(s,n){s.classList.toggle('on',n==i);s.querySelector('button').setAttribute('aria-expanded',n==i)})};
S.forEach(function(s,i){var h=s.querySelector('h3'),b=document.createElement('button'),sp=document.createElement('span'),p=s.querySelector('.bd');sp.textContent=h.textContent;b.type='button';b.appendChild(sp);p.id='sh'+i;b.setAttribute('aria-controls','sh'+i);h.textContent='';h.appendChild(b);h.style.cssText='position:static;font-size:inherit';b.addEventListener('click',function(){pull(i)})});
pull(0);
/* ---- the break ---- */
var ck=$('crack');if(window.IntersectionObserver&&!still)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){ck.classList.add('go');o.disconnect()}},{threshold:.35}).observe(ck.parentNode);else ck.classList.add('go');
/* ---- your opening, drawn beside a door ---- */
var paint=function(){var w=parseFloat($('w').value)||0,h=parseFloat($('h').value)||0;if(w<=0||h<=0)return;var k=Math.min(3.7,345/w,320/h),pw=w*k,ph=h*k,dw=36*k,dh=80*k,X=24+Math.max(dw,60)+54;
  var d=$('door').children;d[0].setAttribute('x',24);d[0].setAttribute('y',352-dh);d[0].setAttribute('width',dw);d[0].setAttribute('height',dh);d[1].setAttribute('cx',24+dw*.84);d[1].setAttribute('cy',352-dh*.47);d[1].setAttribute('r',Math.max(1.5,1.8*k));
  var dt=$('draw').lastElementChild;dt.setAttribute('x',24+Math.max(dw/2,28));dt.setAttribute('y',340-dh);
  var r=$('pr');r.setAttribute('x',X);r.setAttribute('y',352-ph);r.setAttribute('width',pw);r.setAttribute('height',ph);
  $('ps').setAttribute('d',pw>50&&ph>50?'M'+(X+pw*.18)+' '+(352-ph*.55)+'L'+(X+pw*.18+Math.min(pw,ph)*.25)+' '+(352-ph*.55-Math.min(pw,ph)*.25):'');
  var t=$('pt');t.textContent=w+' x '+h+' in';t.setAttribute('x',Math.min(500,Math.max(X+50,X+pw/2)));t.setAttribute('y',Math.max(18,340-ph))};
$('w').addEventListener('input',paint);$('h').addEventListener('input',paint);paint();
var f=$('form'),msg=$('msg');
f.addEventListener('submit',function(e){e.preventDefault();var bad=[];[['w','the width'],['h','the height'],['n','your name'],['t','a 10-digit phone number']].forEach(function(q){var el=$(q[0]),v=el.value.trim(),ok=q[0]=='t'?v.replace(/\D/g,'').length>=10:q[0]=='n'?v.length>1:parseFloat(v)>0;el.setAttribute('aria-invalid',!ok);if(!ok)bad.push([el,q[1]])});
  if(bad.length){msg.className='msg err';msg.textContent='Please add '+bad.map(function(b){return b[1]}).join(', ')+'.';bad[0][0].focus();return}
  msg.className='msg ok';msg.innerHTML='This is a design preview, so nothing was sent. To reach A1 Glass &amp; Mirror, call <a href="tel:+16784236429">678-423-6429</a>.';msg.focus()});
})();
