(function(){
document.documentElement.classList.add('js');
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var t=document.querySelector('.track');
if(t){
  var lots=[].slice.call(t.querySelectorAll('.lot')),links=[].slice.call(document.querySelectorAll('.mini a')),
      steps=document.querySelectorAll('.step'),here=document.querySelector('.here'),cur=-1;
  var pad=function(){return parseFloat(getComputedStyle(t).paddingLeft)};
  var go=function(i){i=Math.max(0,Math.min(lots.length-1,i));t.scrollTo({left:lots[i].offsetLeft-pad(),behavior:still?'auto':'smooth'})};
  var end=function(){return t.scrollLeft>=t.scrollWidth-t.clientWidth-4};
  var sync=function(){
    var x=t.scrollLeft+pad(),best=0;
    lots.forEach(function(l,i){if(Math.abs(l.offsetLeft-x)<Math.abs(lots[best].offsetLeft-x))best=i});
    if(end())best=lots.length-1;
    steps[0].disabled=t.scrollLeft<4;steps[1].disabled=end()||best===lots.length-1;
    if(best===cur)return;cur=best;
    links.forEach(function(a,i){i===best?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
    here.textContent=best?lots[best].querySelector('.road h2').textContent:'Swipe to walk';
  };
  t.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync();
  steps.forEach(function(b){b.addEventListener('click',function(){go(cur+(+b.dataset.go))})});
  links.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();go(i)})});
  t.addEventListener('keydown',function(e){
    if(e.target!==t)return;
    var k={ArrowRight:cur+1,ArrowLeft:cur-1,Home:0,End:lots.length-1}[e.key];
    if(k!==undefined){e.preventDefault();go(k)}
  });
  var sx,sl,down=false;
  t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button||e.target.closest('a,p,h1,h2,button,.steps'))return;down=true;sx=e.clientX;sl=t.scrollLeft;t.classList.add('drag')});
  addEventListener('pointermove',function(e){if(down)t.scrollLeft=sl-(e.clientX-sx)});
  addEventListener('pointerup',function(){if(!down)return;down=false;t.classList.remove('drag')});
  t.addEventListener('dragstart',function(e){e.preventDefault()});
}
var mine=document.getElementById('mine');
if(mine){
  var b={w:60,h:16,d:2},lim={w:[30,120,10],h:[12,30,2],d:[0,5,1]},P=function(c,d){mine.querySelector(c).setAttribute('d',d)};
  var build=function(){
    var rise=b.w/2*.125,s=Math.min(500/(b.w+8),222/(b.h+rise),7.4),W=b.w*s,x=(560-W)/2+(8*s)/2,H=240-b.h*s,i,m2='',m3='';
    P('.m1','M'+x+' 242V'+H+'L'+(x+W/2)+' '+(H-rise*s)+'L'+(x+W)+' '+H+'V242z');
    var dw=12*s,dh=Math.min(14,b.h-2)*s,g=(W-b.d*dw)/(b.d+1);
    for(i=3;i<b.w;i+=3)m3+='M'+(x+i*s)+' 240V'+(H-rise*s*(1-Math.abs(i-b.w/2)/(b.w/2)));
    for(i=0;i<b.d;i++){var a=x+g*(i+1)+dw*i;m2+='M'+a+' 242V'+(240-dh)+'h'+dw+'V242z';for(var y=1;y<4;y++)m2+='M'+a+' '+(240-dh*y/4)+'h'+dw}
    P('.m2',m2);P('.m3',m3);
    var u=x-4.5*s,k=s;P('.m4','M'+(u-.75*k)+' '+(240-4.7*k)+'h'+1.5*k+'v'+2.2*k+'h'+-.25*k+'V240h'+-.42*k+'v'+-2.3*k+'h'+-.16*k+'v'+2.3*k+'h'+-.42*k+'v'+-2.5*k+'h'+-.25*k+'zM'+(u-.5*k)+' '+(240-5.4*k)+'a'+.5*k+' '+.5*k+' 0 1 0 '+k+' 0a'+.5*k+' '+.5*k+' 0 1 0 '+-k+' 0z');
    document.getElementById('lw').textContent=b.w+' ft';document.getElementById('lh').textContent=b.h+' ft';document.getElementById('ld').textContent=b.d;
  };
  document.querySelectorAll('.steps button').forEach(function(q){q.addEventListener('click',function(){
    var k=q.dataset.k,l=lim[k];b[k]=Math.max(l[0],Math.min(l[1],b[k]+l[2]*q.dataset.by));
    if(b.d*13>b.w)b.d=Math.floor(b.w/13);
    document.querySelectorAll('.steps button').forEach(function(z){var m=lim[z.dataset.k];z.disabled=b[z.dataset.k]===(z.dataset.by>0?m[1]:m[0])||(z.dataset.k==='d'&&z.dataset.by>0&&(b.d+1)*13>b.w)});build()})});
  document.getElementById('toneal').addEventListener('click',function(){var w=document.getElementById('f-what');w.value='A building about '+b.w+' ft wide with '+b.h+' ft walls and '+(b.d===0?'no big doors':b.d===1?'one big door':b.d+' big doors')+'.\n'+w.value.replace(/^A building about .*\n/,'')});
  build();
}
var cut=document.getElementById('cut');
if(cut){
  var FULL=[0,90,1400,460],btns=[].slice.call(document.querySelectorAll('.jobs button')),on=null,raf;
  var small=matchMedia('(max-width:699px)');
  var view=function(to){
    var f=cut.getAttribute('viewBox').split(' ').map(Number),s=performance.now();cancelAnimationFrame(raf);
    if(still){cut.setAttribute('viewBox',to.join(' '));return}
    (function step(n){var p=Math.min(1,Math.max(0,n-s)/450),e=1-Math.pow(1-p,3);
      cut.setAttribute('viewBox',f.map(function(v,i){return (v+(to[i]-v)*e).toFixed(1)}).join(' '));if(p<1)raf=requestAnimationFrame(step)})(s);
  };
  var pick=function(id,keep){
    if(keep)on=(on===id?null:id);
    var show=keep?on:(id||on);
    cut.classList.toggle('on',!!show);
    cut.querySelectorAll('g').forEach(function(g){g.classList.toggle('lit',g.dataset.p===show)});
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.p===on)});
    if(small.matches&&keep){
      if(!on)return view(FULL);
      var b=cut.querySelector('#p-'+on).getBBox(),w=Math.min(1400,Math.max(520,b.width*1.35)),h=w*460/1400;
      if(h<b.height*1.2){h=b.height*1.2;w=h*1400/460}
      view([Math.max(0,Math.min(1400-w,b.x+b.width/2-w/2)),Math.max(90,Math.min(550-h,b.y+b.height/2-h/2)),w,h]);
    }
  };
  btns.forEach(function(b){var id=b.dataset.p;
    b.addEventListener('click',function(){pick(id,true)});
    if(matchMedia('(hover:hover)').matches){b.addEventListener('mouseenter',function(){pick(id)});b.addEventListener('mouseleave',function(){pick(null)})}});
  cut.addEventListener('click',function(e){var g=e.target.closest('g');if(g&&g.dataset.p)pick(g.dataset.p,true)});
}
var f=document.querySelector('form');
if(f)f.addEventListener('submit',function(e){
  e.preventDefault();var bad=null;
  f.querySelectorAll('[required]').forEach(function(i){var x=!i.value.trim();i.setAttribute('aria-invalid',x);if(x&&!bad)bad=i});
  var m=f.querySelector('.msg');
  if(bad){m.className='msg';m.textContent='Please fill in '+f.querySelector('label[for='+bad.id+']').textContent.toLowerCase()+'.';bad.focus();return}
  m.className='msg ok';m.textContent='This is a design preview, so nothing was sent. To reach Neal, call 770-461-5548.';
});
})();
