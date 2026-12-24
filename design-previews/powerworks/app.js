(function(){
var root=document.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(i){return document.getElementById(i)};
/* wall switch: with JavaScript and motion the room starts dark, otherwise it is lit */
var sw=$('switch'),hint=$('hint');
if(sw){
  var touched=false;
  var set=function(on){if(on&&root.classList.contains('off'))root.classList.add('on');if(!on)root.classList.remove('on');root.classList.toggle('off',!on);sw.setAttribute('aria-checked',on);hint.innerHTML=on?'Much better.':'Go ahead, turn them\u00a0on.'};
  set(rm||scrollY>60);
  sw.addEventListener('click',function(){touched=true;set(root.classList.contains('off'))});
  /* nobody scrolls through a dark page: moving on turns the lights on too */
  addEventListener('scroll',function(){if(!touched&&scrollY>140&&root.classList.contains('off')){touched=true;set(true)}},{passive:true});
}
/* the wire */
var run=$('run'),svg=$('wire');
if(run&&svg){
  var clipR,H=0;
  var draw=function(){
    var R=run.getBoundingClientRect(),small=innerWidth<760,cs=getComputedStyle(root),out=parseFloat(getComputedStyle(document.querySelector('.foot')).paddingLeft);
    var at=function(e){var b=e.getBoundingClientRect(),ln=parseFloat(getComputedStyle(e).fontSize);return{x:b.left-R.left,y:b.top-R.top+(e.dataset.tap?b.height/2:ln*.52)}};
    var sB=sw.getBoundingClientRect(),j=$('jbox').getBoundingClientRect(),jx=j.left-R.left+j.width/2,jt=j.top-R.top,jb=jt+j.height;
    var sx=sB.left-R.left+sB.width/2,sy=sB.bottom-R.top-3,gap=small?7:15,r=small?9:18,bail=small?6.5:11;
    var L={b:jx+gap,g:jx,r:jx-gap},s='',c='';
    var my=Math.max(12,jt-(small?26:44));
    var k=Math.min(Math.abs(sx-jx)/2,r);
    s+='<path class="w-t" d="M'+sx+' '+sy+(Math.abs(sx-jx)<3?'':'V'+(my-k)+'Q'+sx+' '+my+' '+(sx-k*Math.sign(sx-jx))+' '+my+'H'+(jx+k*Math.sign(sx-jx))+'Q'+jx+' '+my+' '+jx+' '+(my+k))+'V'+(jt+4)+'"/>';
    ['r','g','b'].forEach(function(n){
      var t=at(document.querySelector('[data-tap='+n+']')),e=at(document.querySelector('[data-end='+n+']')),x=L[n],pad=small?11:20;
      s+='<path class="w-'+n+'" d="M'+x+' '+(jb-3)+'V'+(e.y-r)+'Q'+x+' '+e.y+' '+(x+r)+' '+e.y+'H'+(e.x-pad)+'"/>';
      s+='<path class="w-'+n+'" d="M'+x+' '+(t.y-r)+'Q'+x+' '+t.y+' '+(x+r)+' '+t.y+'H'+(t.x-pad)+'"/>';
      c+='<circle class="w-'+n+'" cx="'+(t.x-pad)+'" cy="'+t.y+'" r="'+bail+'"/><circle class="w-'+n+'" cx="'+(e.x-pad)+'" cy="'+e.y+'" r="'+bail+'"/>';
    });
    svg.innerHTML='<defs><clipPath id="wc"><rect x="-50" y="-900" width="'+(R.width+100)+'" height="0"/></clipPath></defs><g clip-path="url(#wc)">'+s+c+'</g>';
    clipR=svg.querySelector('rect');H=R.height;grow();
  };
  var far=0;
  var grow=function(){if(!clipR)return;var y=innerHeight*.72-run.getBoundingClientRect().top;far=Math.max(far,y);clipR.setAttribute('height',rm?H+900:Math.max(0,far+900))};
  draw();addEventListener('load',draw);addEventListener('resize',draw);addEventListener('scroll',grow,{passive:true});
  if(document.fonts)document.fonts.ready.then(draw);
  if(window.ResizeObserver)new ResizeObserver(draw).observe(run);
}
/* outage drawing on the generators page */
var cut=$('cut'),stage=$('stage'),say=$('say'),tm;
if(cut){
  cut.hidden=false;
  cut.addEventListener('click',function(){
    clearTimeout(tm);
    if(stage.className.indexOf('gen')<0&&stage.className.indexOf('cut')<0){
      stage.className='stage cut';say.textContent='The line is down. The house goes dark.';cut.textContent='Bring the grid back';
      tm=setTimeout(function(){stage.className='stage gen';say.textContent='Seconds later the generator has started on its own, and the house is running on it.'},rm?900:2200);
    }else{stage.className='stage';cut.textContent='Cut the power';say.textContent='The grid is back. The house returns to normal and the generator goes back to waiting.'}
  });
}
/* form */
var f=$('form'),msg=$('msg');
if(f)f.addEventListener('submit',function(e){
  e.preventDefault();var bad=[];
  ['n','t','m'].forEach(function(i){var x=$(i),v=x.value.trim(),ok=i=='t'?v.replace(/\D/g,'').length>=10:v.length>1;x.setAttribute('aria-invalid',!ok);if(!ok)bad.push(x)});
  if(bad.length){msg.className='msg err';msg.textContent='Please add '+bad.map(function(x){return{n:'your name',t:'a 10-digit phone number',m:'a line about the job'}[x.id]}).join(', ')+'.';bad[0].focus();return}
  msg.className='msg';msg.innerHTML='This is a design preview, so nothing was sent. To reach PowerWorks Electric, call <a href="tel:+17706899620">770-689-9620</a>.';msg.focus();
});
})();
