(function(){
'use strict';
var root=document.documentElement,$=function(s){return document.querySelector(s)};
/* The page rises off the horizon as you scroll, and its reflection sinks by the same amount. */
if(root.classList.contains('live')){
  var stage=$('.stage'),pin=$('.pin'),air=$('.air'),w1=$('.w1'),w2=$('.w2'),m1=$('.m1'),m2=$('.m2'),a=$('.ph.a img'),b=$('.ph.b'),bi=$('.ph.b img'),top=$('.top'),nav=48,ink=document.querySelectorAll('.pin>nav.sign,.on-wall .sign'),H,V,tick=0;
  var clamp=function(x){return x<0?0:x>1?1:x},ease=function(x){return x*x*(3-2*x)};
  var y=function(el,px){el.style.transform='translate3d(0,'+px.toFixed(1)+'px,0)'};
  var draw=function(){
    tick=0;var s=Math.max(0,scrollY-stage.offsetTop);
    var hold=V*.45,rise=H+hold,rest=V*.4;              /* wall 1 lifts, showroom, wall 2 comes up, rests, lifts, warehouse */
    var p1=Math.min(s,H),p2=Math.min(Math.max(s-rise,0),H),p3=Math.min(Math.max(s-rise-H-rest,0),H);
    y(w1,-p1);y(m1,p1);y(w2,H-p2-p3);y(m2,-(H-p2-p3));
    y(a,-a.offsetHeight*(251/1500)*(1-ease(clamp(s/(H*1.05)))));
    y(bi,-bi.offsetHeight*(174/2000)*(1-ease(clamp((s-rise-H-rest)/(H*1.05)))));
    var past=s-(stage.offsetHeight-V);           /* the line lets go and rides up to the top edge */
    top.classList.toggle('up',past>=H-nav-1);
    var cut='inset('+(s<rise?0:Math.max(0,nav-p2)).toFixed(1)+'px 0 '+Math.min(nav,s<rise?p1:p3).toFixed(1)+'px 0)';   /* dark words only where a wall is behind them */
    ink.forEach(function(e){e.style.clipPath=cut});
    b.style.opacity=ease(clamp((s-rise-H)/(rest*.8)));
  };
  var ask=function(){if(!tick)tick=requestAnimationFrame(draw)};
  var size=function(){H=air.offsetHeight;V=pin.offsetHeight;draw()};
  size();addEventListener('scroll',ask,{passive:true});addEventListener('resize',size);
}

var form=$('form'),sent=$('.sent');
var need={n:'Please give us a name to ask for.',r:'We need a phone number or an email to reach you.'};
var check=function(id){var f=document.getElementById(id),v=f.value.trim(),m='';
  if(!v)m=need[id];else if(id==='r'&&!/^\S+@\S+\.\S+$/.test(v)&&v.replace(/\D/g,'').length<10)m='That looks short. Try the full number with area code, or an email.';
  document.getElementById('e-'+id).textContent=m;if(m)f.setAttribute('aria-invalid','true');else f.removeAttribute('aria-invalid');return !m};
['n','r'].forEach(function(id){document.getElementById(id).addEventListener('input',function(){if(this.getAttribute('aria-invalid'))check(id)})});
form.addEventListener('submit',function(e){e.preventDefault();sent.textContent='';
  var bad=['n','r'].filter(function(id){return !check(id)});
  if(bad.length){document.getElementById(bad[0]).focus();return}
  sent.innerHTML='This is a design preview, so nothing was sent. To set up a walk-through now, call <a href="tel:+14044441582">404-444-1582</a>.';sent.focus({preventScroll:true})});
})();
