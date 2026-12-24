(function(){
  var d=document,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var each=function(s,f){[].forEach.call(d.querySelectorAll(s),f)};
  function hop(o){if(!o||still)return;o.classList.remove('hop');void o.getBoundingClientRect();o.classList.add('hop')}

  /* ---- the olive keeps an eye on you ---- */
  var eyes=[];each('.olive',function(o){eyes.push([o,o.querySelector('.o-eyes')])});
  function look(x,y){eyes.forEach(function(e){var r=e[0].getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
    var a=x-(r.left+r.width*.44),b=y-(r.top+r.height*.37),l=Math.hypot(a,b)||1,k=Math.min(1,l/160)*8;
    e[1].style.transform='translate('+(a/l*k).toFixed(1)+'px,'+(b/l*k*1.1).toFixed(1)+'px)'})}
  addEventListener('pointermove',function(e){look(e.clientX,e.clientY)},{passive:true});
  addEventListener('pointerdown',function(e){look(e.clientX,e.clientY)},{passive:true});
  addEventListener('focusin',function(e){var r=e.target.getBoundingClientRect();look(r.left+r.width/2,r.top+r.height/2)});
  each('.waiter',function(w){w.addEventListener('click',function(){hop(w.querySelector('.olive'))})});

  /* ---- the name: the apostrophe rolls in over the letters ---- */
  var L=d.querySelector('.logo.big');
  if(L&&!still&&L.animate){
    var ol=L.querySelector('.ol'),lt=L.querySelectorAll('.lt'),ms=2100;
    // where he touches down, relative to home. [x, y, time, letter]
    var P=[[-760,-44,0],[-655,-24,.13,0],[-515,22,.29,1],[-390,16,.45,2],[-255,16,.6,3],[-150,-44,.75,4],[0,0,.94,5]],K=[];
    P.forEach(function(p,i){K.push({transform:'translate('+p[0]+'px,'+p[1]+'px) rotate('+(-900+900*p[2]/.94)+'deg)',offset:p[2],easing:'cubic-bezier(.2,.7,.5,1)'});
      var n=P[i+1];if(n){var m=(p[2]+n[2])/2;K.push({transform:'translate('+(p[0]+n[0])/2+'px,'+(Math.min(p[1],n[1])-40)+'px) rotate('+(-900+900*m/.94)+'deg)',offset:m,easing:'cubic-bezier(.5,0,.8,.3)'})}
      if(p[3]!=null)lt[p[3]].animate([{transform:'none'},{transform:'translateY(9px) scaleY(.93)',offset:.3},{transform:'translateY(-4px)',offset:.65},{transform:'none'}],{duration:340,delay:200+p[2]*ms,easing:'ease-out'})});
    K[K.length-1].easing='linear';K.push({transform:'none',offset:1});
    ol.animate(K,{duration:ms,delay:200,fill:'backwards'});
    [].forEach.call(lt,function(x){x.style.transformBox='fill-box';x.style.transformOrigin='50% 100%'});
    setTimeout(function(){hop(d.querySelector('.o1'))},2250);
  }

  /* ---- crayons ---- */
  var pic=d.querySelector('.pic'),csay=d.getElementById('c-say');
  if(pic){
    var paint=function(r){var c=d.querySelector('.cr input:checked');if(!c)return;
      if(r.dataset.c===c.value){r.removeAttribute('data-c');r.style.fill='';csay.textContent=r.dataset.n+', rubbed out';return}
      r.dataset.c=c.value;r.style.fill='url(#w-'+c.value+')';csay.textContent=r.dataset.n+', '+c.parentNode.textContent.toLowerCase();
      if(!pic.querySelector('.r:not([data-c])'))hop(d.querySelector('.o2'))};
    each('.pic .r',function(r){r.setAttribute('role','button');r.setAttribute('tabindex','0');r.setAttribute('aria-label','Color '+r.dataset.n);
      r.addEventListener('click',function(){paint(r)});
      r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();paint(r)}})});
    d.querySelector('.wipe').addEventListener('click',function(){each('.pic .r',function(r){r.removeAttribute('data-c');r.style.fill=''});csay.textContent='Clean sheet'});
    var pr=d.querySelector('.print');pr.hidden=false;pr.addEventListener('click',function(){print()});
    // someone already started on it
    [['the sun','yellow'],['the dome','blue'],['the big sail','red']].forEach(function(s){var r=pic.querySelector('[data-n="'+s[0]+'"]');r.dataset.c=s[1];r.style.fill='url(#w-'+s[1]+')'});
  }

  /* ---- the corner comes off ---- */
  var box=d.querySelector('.p-tear'),slip=d.getElementById('slip');
  if(slip){
    var btn=slip.querySelector('.rip'),pos={x:0,y:0,r:0},drag=null;
    var put=function(anim){var t='translate('+pos.x+'px,'+pos.y+'px) rotate('+pos.r+'deg)';
      if(anim&&!still)slip.animate([{transform:getComputedStyle(slip).transform==='none'?'none':getComputedStyle(slip).transform},{transform:t==='translate(0px,0px) rotate(0deg)'?'none':t}],{duration:anim,easing:'cubic-bezier(.2,.9,.3,1.15)'});
      slip.style.transform=pos.x||pos.y||pos.r?t:''};
    var torn=function(on){var was=box.classList.contains('torn');box.classList.toggle('torn',on);btn.textContent=on?'Put it back':'Tear it off';if(on&&!was)each('.olive',hop)};
    btn.addEventListener('click',function(){var on=!box.classList.contains('torn');torn(on);
      pos=on?(innerWidth>820?{x:-150,y:-150,r:-7}:{x:-6,y:-190,r:-4}):{x:0,y:0,r:0};put(on?620:420)});
    slip.addEventListener('pointerdown',function(e){if(e.target===btn||e.button)return;drag={x:e.clientX-pos.x,y:e.clientY-pos.y,free:box.classList.contains('torn'),id:e.pointerId,sx:e.clientX,sy:e.clientY};if(e.pointerType==='mouse')e.preventDefault()});
    addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var x=e.clientX-drag.x,y=e.clientY-drag.y,l=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy);
      if(l<6)return;slip.classList.add('held');try{slip.setPointerCapture(drag.id)}catch(_){}
      if(!drag.free&&l>110){drag.free=true;torn(true)}
      pos=drag.free?{x:x,y:y,r:Math.max(-9,Math.min(9,x/40))-2}:{x:x*.12,y:y*.12,r:Math.max(-7,Math.min(7,(y-x)/-30))};put()});
    var up=function(e){if(!drag||e.pointerId!==drag.id)return;var f=drag.free;drag=null;slip.classList.remove('held');if(!f){pos={x:0,y:0,r:0};put(300)}else if(Math.hypot(pos.x,pos.y)<40){torn(false);pos={x:0,y:0,r:0};put(300)}};
    addEventListener('pointerup',up);addEventListener('pointercancel',up);
  }

  /* ---- on the menu he peers over the top, then follows you down ---- */
  var peek=d.querySelector('.peek');
  if(peek&&!still){setTimeout(function(){hop(peek.querySelector('.olive'))},500)}
})();
