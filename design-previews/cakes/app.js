(function(){
'use strict';
var D=document,root=D.documentElement,$=function(s){return D.querySelector(s)},still=matchMedia('(prefers-reduced-motion:reduce)'),stacked=matchMedia('(max-width:999px)');
var card=$('#card'),tray=$('#box'),cells=[].slice.call(D.querySelectorAll('.cell')),cur=null,fly=new WeakMap(),home=D.title;
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};

/* where a cake has to go to sit on its card */
function seatOf(c){
  var s=D.querySelector(c.hash+' .seat').getBoundingClientRect(),a=c.getBoundingClientRect(),k=s.width/a.width;
  // the picture is as wide as the cup's cell and hangs from its top edge
  return{x:s.left-a.left,y:s.bottom-a.top-a.width*.904*k,k:k};
}
var put=function(p){return'translate('+p.x+'px,'+p.y+'px) scale('+p.k+')'};
function stop(c){var f=fly.get(c);if(f){f.cancel();fly.delete(c)}}

function lift(c,quick){
  var li=c.parentNode,ck=c.querySelector('.ck'),seat=D.querySelector(c.hash+' .seat'),p=seatOf(c),u=c.offsetWidth/2.9;
  stop(c);li.classList.add('up');ck.style.transformOrigin='0 0';
  if(quick||still.matches){li.classList.add('out');ck.style.transform=put(p);ck.style.transition='none';seat.classList.add('full');return}
  ck.style.transition='none';
  var top=Math.min(-1.5*u,p.y-1.1*u*(stacked.matches?.6:1)),f=ck.animate([
    {transform:'translate(0,0) scale(1) rotate(0deg)',easing:'cubic-bezier(.5,0,.6,1)'},
    {transform:'translate('+(-.03*u)+'px,'+(-.12*u)+'px) scale(1.01) rotate(-1.6deg)',offset:.1,easing:'cubic-bezier(.45,0,.4,1)'},
    {transform:'translate('+(.06*u)+'px,'+(-1.15*u)+'px) scale(1.07) rotate(1.8deg)',offset:.4,easing:'cubic-bezier(.45,0,.35,1)'},
    {transform:'translate('+p.x+'px,'+(stacked.matches?p.y-.7*u:Math.max(top,p.y-.8*u))+'px) scale('+p.k*1.04+') rotate(-1deg)',offset:.84,easing:'cubic-bezier(.5,0,.9,.6)'},
    {transform:put(p)+' rotate(0deg)'}],{duration:1250,fill:'both'});
  fly.set(c,f);
  setTimeout(function(){if(cur===c)li.classList.add('out')},(1250)*.33);
  f.onfinish=function(){ck.style.transform=put(seatOf(c));f.cancel();fly.delete(c);seat.classList.add('full')};
}
function drop(c,quick){
  var li=c.parentNode,ck=c.querySelector('.ck'),from=getComputedStyle(ck).transform;stop(c);
  D.querySelector(c.hash+' .seat').classList.remove('full');
  var done=function(){li.classList.remove('up','out');ck.style.transform='';ck.style.transformOrigin='';ck.style.transition=''};
  if(quick||still.matches)return done();
  var u=c.offsetWidth/2.9;ck.style.transform='';
  var f=ck.animate([{transform:from,easing:'cubic-bezier(.4,0,.3,1)'},{transform:'matrix(1,0,0,1,0,'+(-1.05*u)+')',offset:.68,easing:'cubic-bezier(.5,0,.8,.7)'},{transform:'matrix(1,0,0,1,0,0)'}],{duration:760,fill:'both'});
  fly.set(c,f);setTimeout(function(){if(cur!==c)li.classList.remove('out')},760*.68);
  f.onfinish=function(){f.cancel();fly.delete(c);if(cur!==c)done()};
}
function show(id,o){
  o=o||{};var c=cells.filter(function(x){return x.hash==='#'+id})[0]||null,old=cur;
  if(c===old&&card.dataset.on)return;
  cur=c;if(old){drop(old,o.quick);old.removeAttribute('aria-current')}
  D.querySelectorAll('.sec').forEach(function(s){s.classList.toggle('on',s.id===(c?id:'hello'))});card.dataset.on=c?id:'hello';
  var said=$('#said');said.textContent='';
  if(c){c.setAttribute('aria-current','true');lift(c,o.quick);D.title=c.textContent.trim()+' | Cakes by Debbie, Newnan'}else D.title=home;
  if(stacked.matches&&!o.stay){
    var y=c?card.getBoundingClientRect().top+scrollY-10:0;
    setTimeout(function(){scrollTo({top:y,behavior:still.matches||o.quick?'auto':'smooth'})},c&&!still.matches&&!o.quick?400:0);
  }
  if(o.focus){var t=c?D.querySelector('#'+id+' h2'):old;if(t)t.focus({preventScroll:true})}
}
function go(id,o){show(id,o);history.pushState(null,'',id==='hello'?location.pathname+location.search:'#'+id)}
cells.forEach(function(c,i){
  c.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
    go(cur===c?'hello':c.hash.slice(1),{focus:e.detail===0})});
  c.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3}[e.key];if(!d)return;var n=cells[i+d];if(n&&!(Math.abs(d)===1&&Math.floor(i/3)!==Math.floor((i+d)/3))){e.preventDefault();n.focus()}});
});
$('#back').addEventListener('click',function(e){e.preventDefault();go('hello',{focus:e.detail===0})});
$('#up').addEventListener('click',function(e){e.preventDefault();open(true);scrollTo({top:0,behavior:still.matches?'auto':'smooth'});if(e.detail===0)(cur||cells[0]).focus({preventScroll:true})});
addEventListener('keydown',function(e){if(e.key==='Escape'&&cur)go('hello',{focus:true})});
addEventListener('popstate',function(){show(location.hash.slice(1)||'hello')});
var seatAgain=function(){if(cur&&!fly.get(cur)){var k=cur.querySelector('.ck');k.style.transform=put(seatOf(cur))}};
addEventListener('resize',seatAgain);
if(D.fonts&&D.fonts.ready)D.fonts.ready.then(seatAgain);
card.addEventListener('load',seatAgain,true);

/* the string comes off, the lid turns over */
var started=false;
function open(){
  if(started||!root.classList.contains('shut'))return;started=true;
  var fast=function(el,k,d,delay,ease){return el.animate(k,{duration:d,delay:delay||0,easing:ease||'cubic-bezier(.5,0,.7,.4)',fill:'both'})};
  var lp=$('.st.lp'),tk=$('.st.tk'),hv=$('.st.hv'),turn=$('.turn');
  fast(lp,[{transform:'none'},{transform:'scale(.04)'}],420,0,'cubic-bezier(.6,0,.5,1)');
  fast(tk,[{transform:'none',opacity:1},{transform:'none',opacity:1,offset:.5},{transform:'translate(40%,30%) scale(1.25)',opacity:0}],560,60);
  fast(hv,[{transform:'none',opacity:1},{transform:'translate(-26%,6%) rotate(-5deg)',opacity:1,offset:.6},{transform:'translate(-70%,14%) rotate(-12deg)',opacity:0}],620,330);
  fast($('.opener span'),[{opacity:1},{opacity:0}],200);
  setTimeout(function(){root.classList.add('opening');root.classList.remove('shut')},560);
  setTimeout(function(){fast($('.sticker'),[{opacity:1},{opacity:0}],160,250);
    var ax=stacked.matches?'rotateX(':'rotateY(',sg=stacked.matches?-1:1;
    var f=turn.animate([{transform:ax+'0deg)',easing:'cubic-bezier(.6,0,.7,.6)'},{transform:ax+sg*96+'deg)',offset:.55,easing:'cubic-bezier(.3,.4,.4,1)'},{transform:ax+sg*180+'deg)'}],{duration:1000,fill:'both'});
    f.onfinish=function(){root.classList.add('landed');setTimeout(function(){root.classList.remove('opening','landed')},240)}},1250);
}
$('#open').addEventListener('click',open);
if(root.classList.contains('shut')){
  ['wheel','touchmove','keydown'].forEach(function(t){addEventListener(t,function(e){if(t!=='keydown'||/Arrow|Page|Space|End| /.test(e.key))open()},{passive:true})});
  addEventListener('scroll',open,{passive:true});
  setTimeout(open,3200);
}
if(location.hash.length>1&&cells.some(function(c){return c.hash===location.hash})){
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  show(location.hash.slice(1),{quick:true});
  var settle=function(){scrollTo({top:stacked.matches?card.getBoundingClientRect().top+scrollY-10:0,behavior:'instant'});seatAgain()};
  addEventListener('load',function(){requestAnimationFrame(function(){requestAnimationFrame(settle)})});
}

/* your mom said */
$('#remind').addEventListener('click',function(){
  var t='Your mom said, don’t forget the peanut butter pie. Cakes by Debbie, 678-673-6707',s=$('#said');
  if(matchMedia('(pointer:coarse)').matches){location.href='sms:?&body='+encodeURIComponent(t);s.textContent='It’s in your messages. You pick who gets it.';return}
  var no=function(){s.textContent='Copy this and send it: '+t};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){s.textContent='Copied. Now paste it to whoever forgets.'},no);else no();
});
})();
