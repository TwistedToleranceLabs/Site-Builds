(function(){
var d=document,root=d.documentElement,$=function(i){return d.getElementById(i)},all=function(s,e){return [].slice.call((e||d).querySelectorAll(s))};
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* index: the panel */
var run=$('run');
if(run){
 var wide=matchMedia('(min-width:900px) and (min-height:560px)'),rooms=all('.room'),N=rooms.length,left=$('left'),door=$('door'),crew=$('crew'),tray=$('tray'),slots=$('slots'),fix=$('fix'),mainb=$('mainb'),out=$('out');
 var links=[all('.dir .ckt'),all('#slots .ckt')],cur=0,lit=true,last=0,timer,hold=0,wake;
 run.style.setProperty('--steps',N);
 var near=function(i){rooms.forEach(function(r,k){if(Math.abs(k-i)<3)r.classList.remove('off')})};
 rooms.forEach(function(r,k){if(k>2)r.classList.add('off')});
 addEventListener('load',function(){setTimeout(function(){rooms.forEach(function(r){r.classList.remove('off')})},2500)});
 var show=function(i,on){
  if(i===cur&&on===lit)return;
  root.classList.remove('boot');near(i);last=Date.now();
  rooms.forEach(function(r,k){r.classList.toggle('is',k===i&&on);r.classList.toggle('dark',k===i&&!on)});
  links.forEach(function(L){L.forEach(function(a,k){
   if(a.classList.contains('is')&&!(k===i&&on))a.classList.add('was');
   a.classList.toggle('is',k===i&&on);
   if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})});
  cur=i;lit=on;
  if(!wide.matches){var c=links[1][i];slots.scrollTo({left:c.offsetLeft-(slots.clientWidth-c.offsetWidth)/2-slots.offsetLeft,behavior:rm?'auto':'smooth'})}
 };
 var mainOn=function(on){if((mainb.getAttribute('aria-pressed')==='true')===on)return;mainb.classList.add('thrown');mainb.setAttribute('aria-pressed',on)};
 /* no more than one change every quarter second, however fast you scroll */
 var ask=function(i){clearTimeout(timer);if(i===cur)return;var w=250-(Date.now()-last);if(w<=0)settle(i);else timer=setTimeout(function(){settle(i)},w)};
 var settle=function(i){clearTimeout(wake);run.classList.remove('mainoff');rooms[N-1].classList.remove('byitself');mainOn(true);out.textContent='';rooms.forEach(function(r){r.classList.remove('dark')});if(i===cur&&lit)rooms[i].classList.add('is');show(i,true)};
 var step=function(){return innerHeight*.5},top=function(){return run.getBoundingClientRect().top+scrollY};
 var tick=function(){
  q=false;
  if(wide.matches){
   var y=scrollY-top(),i=Math.max(0,Math.min(N-1,Math.floor(y/step()))),f=(y-N*step())/innerHeight;
   if(Date.now()>hold)ask(i);
   var p=rm?(f>.25?1:0):Math.max(0,Math.min(1,f/.42)),s=rm?(f>.25?1:0):Math.max(0,Math.min(1,(f-.56)/.46));
   p=p*p*(3-2*p);s=s*s*(3-2*s);
   door.style.visibility=p>0?'visible':'hidden';door.style.transform='rotateY('+(-108*(1-p)).toFixed(2)+'deg)';
   var shut=p>=1;run.classList.toggle('shut',shut);crew.classList.toggle('is',shut);
   left.style.transform=s?'translateX('+(-112*s).toFixed(2)+'%)':'';left.style.visibility=s>=1?'hidden':'';
   fix.classList.toggle('up',s>=1);
  }else{
   var mid=(innerHeight-tray.offsetHeight)*.45,b=0,bd=1e9;
   rooms.forEach(function(r,k){var g=r.getBoundingClientRect(),m=Math.abs(g.top+g.height*.38-mid);if(m<bd){bd=m;b=k}});
   if(Date.now()>hold)ask(b);
   tray.classList.toggle('down',rooms[N-1].getBoundingClientRect().bottom<innerHeight*.6);
  }
 },q=false;
 addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(tick)}},{passive:true});
 var reset=function(){left.style.transform=left.style.visibility='';crew.classList.remove('is');run.classList.remove('shut');tick()};
 addEventListener('resize',reset);
 var go=function(i,smooth){
  hold=Date.now()+(smooth?700:260);
  if(wide.matches)scrollTo({top:top()+(i+.4)*step(),behavior:'instant'});
  else scrollTo({top:rooms[i].getBoundingClientRect().top+scrollY,behavior:smooth&&!rm?'smooth':'instant'});
  settle(i);
 };
 links.forEach(function(L){L.forEach(function(a,i){
  a.addEventListener('click',function(e){e.preventDefault();
   if(navigator.vibrate)navigator.vibrate(14);
   if(i===cur&&lit&&!run.classList.contains('shut')&&Math.abs(rooms[i].getBoundingClientRect().top)<innerHeight*.4){show(i,false);hold=Date.now()+300;return}
   if(i===cur&&!lit){show(i,true);return}
   go(i,Math.abs(i-cur)<2)});
  a.addEventListener('pointerenter',function(){near(i)});
  a.addEventListener('keydown',function(e){var s={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!s)return;e.preventDefault();var n=(i+s+N)%N;L[n].focus({preventScroll:true});go(n)});
 })});
 /* throw the main and the generator does what a generator does */
 mainb.addEventListener('click',function(){
  if(mainb.getAttribute('aria-pressed')==='false'){settle(cur);return}
  root.classList.remove('boot');mainOn(false);run.classList.add('mainoff');rooms[cur].classList.add('dark');rooms[cur].classList.remove('is');lit=true;near(N-1);
  out.textContent='Power’s out.';
  clearTimeout(wake);
  wake=setTimeout(function(){
   if(run.classList.contains('shut')||scrollY>top()+N*step()+40){settle(cur);show(cur,true);return}
   run.classList.remove('mainoff');rooms[N-1].classList.add('byitself');rooms[cur].classList.remove('dark');
   hold=Date.now()+260;scrollTo({top:top()+(N-.6)*step(),behavior:'instant'});
   if(cur===N-1)rooms[cur].classList.add('is');else show(N-1,true);
   out.textContent='The generator came on by itself.';
  },2600);
 });
 var h=location.hash.slice(1),at=rooms.map(function(r){return r.id}).indexOf(h);
 if(at>0)setTimeout(function(){go(at)},60);
 tick();
}
/* generators: what should stay on */
var keep=$('keep');
if(keep){
 var list=$('list'),bs=all('.ckt',keep);
 var write=function(){
  var on=bs.filter(function(b){return b.getAttribute('aria-pressed')==='true'});
  all('li',list).forEach(function(l,i){l.hidden=bs[i].getAttribute('aria-pressed')!=='true'});
  $('none').hidden=on.length>0;
 };
 bs.forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-pressed')!=='true';b.classList.toggle('was',!o);b.classList.toggle('is',o);b.setAttribute('aria-pressed',o);if(navigator.vibrate)navigator.vibrate(14);write()})});
 write();
}
/* form */
var f=$('form'),msg=$('msg');
if(f)f.addEventListener('submit',function(e){
 e.preventDefault();var bad=[];
 ['n','t','m'].forEach(function(i){var x=$(i),v=x.value.trim(),ok=i==='t'?v.replace(/\D/g,'').length>=10:v.length>1;x.setAttribute('aria-invalid',!ok);if(!ok)bad.push(x)});
 if(bad.length){msg.className='msg err';msg.textContent='Please add '+bad.map(function(x){return{n:'your name',t:'a phone number with area code',m:'a line about the job'}[x.id]}).join(', ')+'.';bad[0].focus();return}
 msg.className='msg';msg.innerHTML='This is a design preview, so nothing was sent. To reach PowerWorks Electric, call <a class="ph" href="tel:+17706899620">770-689-9620</a>.';msg.focus();
});
})();
