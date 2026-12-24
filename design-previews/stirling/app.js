(function(){
var $=function(s){return document.querySelector(s)},all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var logo=$('.head .logo');
if(!still&&logo){
  [['r','red','#99132a'],['b','blue','#26348f']].forEach(function(k){var i=new Image();i.src='img/logo-sep-'+k[1]+'.png';i.alt='';i.className='sep '+k[0];logo.appendChild(i);var s=document.createElement('span');s.className='bar-sq '+k[0];s.style.setProperty('--c',k[2]);logo.appendChild(s)});
  logo.classList.add('inking');
  setTimeout(function(){logo.classList.remove('inking');all('.sep,.bar-sq',logo).forEach(function(e){e.remove()})},2050);
}
var press=$('#press');
if(press){
  var names=all('.inks button').map(function(b){return b.textContent}),cols=all('.inks button').map(function(b){return b.style.getPropertyValue('--c')});
  var ring=$('.ring'),lay=all('.hub .lay'),nums=all('.hub .num'),heads=all('.head-k'),chips=all('.inks button'),say=$('#say'),spin=$('#spin');
  var shirts=all('.sh').map(function(g){return{p:+g.dataset.p,u:all('.m',g)}});
  var n=12,timer=null;
  function pos(s){return((s.p+n)%12+12)%12}
  function draw(anim,prev){
    ring.style.rotate=(n*30)+'deg';
    shirts.forEach(function(s){var p=pos(s),k=(p===0&&s.p===0&&n===12)?12:p;s.u.forEach(function(u,i){u.style.opacity=i<k?1:0})});
    lay.forEach(function(u,i){u.style.opacity=i<n?1:0});
    chips.forEach(function(b,i){b.classList.toggle('on',i<n);b.setAttribute('aria-pressed',i<n)});
    nums.forEach(function(t,i){t.setAttribute('fill',i===n-1?'#b5152b':'#26348f')});
    say.firstElementChild.style.setProperty('--c',n?cols[n-1]:'#fff');
    say.lastElementChild.textContent=n===0?'Blank shirt loaded':n===12?'All twelve inks down':n+' of 12: '+names[n-1];
    spin.textContent=n===12?'Load a new shirt':'Next color';
    press.setAttribute('aria-valuenow',n);press.setAttribute('aria-valuetext',say.lastElementChild.textContent);
    if(anim&&n>prev&&n>0&&!still){var h=heads[n-1];h.classList.remove('hit');void h.getBoundingClientRect();h.classList.add('hit')}
  }
  function go(v,anim){var p=n;n=Math.max(0,Math.min(12,v));draw(anim!==false,p)}
  function stop(){clearInterval(timer);timer=null}
  function reload(){ring.style.transition='none';go(0,false);void ring.getBoundingClientRect();ring.style.transition=''}
  spin.hidden=false;
  press.tabIndex=0;
  [['role','slider'],['aria-label','Spin the press, one ink per station'],['aria-valuemin',0],['aria-valuemax',12]].forEach(function(a){press.setAttribute(a[0],a[1])});
  spin.addEventListener('click',function(){var was=timer;stop();if(was)return go(n+1);n===12?reload():go(n+1)});
  chips.forEach(function(b){b.addEventListener('click',function(){stop();go(+b.dataset.k)})});
  press.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();stop();go(n+d)}else if(e.key==='Home'){e.preventDefault();stop();go(0)}else if(e.key==='End'){e.preventDefault();stop();go(12)}});
  var last=null,acc=0;
  function ang(e){var r=press.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
  press.addEventListener('pointerdown',function(e){stop();if(n===12)reload();last=ang(e);acc=0;press.classList.add('drag');press.setPointerCapture(e.pointerId)});
  press.addEventListener('pointermove',function(e){if(last===null)return;var a=ang(e),d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;acc+=d;
    while(acc>=24&&n<12){acc-=30;go(n+1)}while(acc<=-24&&n>0){acc+=30;go(n-1)}
    ring.style.rotate=(n*30+Math.max(-24,Math.min(24,acc)))+'deg'});
  function up(){if(last===null)return;last=null;press.classList.remove('drag');ring.style.rotate=(n*30)+'deg'}
  press.addEventListener('pointerup',up);press.addEventListener('pointercancel',up);
  if(still){draw()}else{reload();setTimeout(function(){if(n===0&&timer===null)timer=setInterval(function(){go(n+1);if(n===12)stop()},430)},500);
    press.addEventListener('pointerdown',function(){},{once:true})}
}

/* what should we make */
var item=$('#item');
if(item){
  var qty=$('#qty'),box=$('#pick');
  var M={
    screen:['Screen print','#26348f','#fff'],emb:['Embroider','#7b1230','#fff'],dtf:['Use DTF for','#ffa51e','#17171b'],las:['Engrave','#17171b','#fff'],promo:['','#1c6b3c','#fff'],sign:['','#c4162c','#fff']};
  function advise(q,k){
    var one=q===1,it=one?'it':'them';
    if(k==='tee')return q>=25?['screen','Screen print them.','At 25 shirts and up, screen printing is the way to go. Ink goes straight onto the fabric, big designs and bright colors come out well, and larger runs cost less per shirt.']:['dtf','Go with DTF.','Our screen printing starts at 25 shirts. For a smaller run we print your design in full color on film and transfer it to the shirt. It holds up, and it stays comfortable to wear.'];
    if(k==='hood')return q>=25?['screen','Screen print them.','With 25 or more hoodies, screen printing handles a large design well. For a small logo on the chest, ask us about embroidery too.']:q>=5?['emb','Stitch '+it+', or use DTF.','Embroidery starts at 5 pieces and looks sharp as a chest logo. If you want a big, full-color design, DTF is the better fit.']:['dtf','Go with DTF.','Embroidery starts at 5 pieces and screen printing at 25, so DTF is the one for a small run. Full color, on sweatshirts of all kinds.'];
    if(k==='polo')return q>=5?['emb','Embroider '+it+'.','A stitched logo on the left chest is the classic company uniform. It wears well and resists fading.']:['dtf','Give us a call.','Embroidery is the usual choice for polos, and it starts at 5 pieces. For fewer than that, we can talk about DTF or adding a few extras.'];
    if(k==='hat')return q>=5?['emb','Embroider '+it+'.','For most business hats, go with stitching. A very detailed logo may need simplifying so it still reads in thread, and we’ll show you how that looks.']:['emb','Hats start at 5.','Embroidery is the right way to do a hat, and our minimum is 5 pieces. If you need fewer, call and ask.'];
    if(k==='bag')return q>=25?['screen','Screen print them.','Totes take ink well, and 25 or more makes screen printing worthwhile. Bags can be embroidered as well.']:q>=5?['emb','Stitch '+it+', or use DTF.','Embroidery starts at 5 pieces. DTF is the pick when the design is full color.']:['dtf','Go with DTF.','It works on a wide range of materials, tote bags and backpacks included, and it suits a small run.'];
    if(k==='team')return q>=25?['screen','Outfit the whole team.','Jerseys, warm-ups, hats and fan gear, with your colors, mascot, names and numbers. Our team apparel starts at 25.']:['dtf','Go with DTF.','Our team apparel starts at 25 pieces. For a smaller roster, DTF prints names, numbers and logos on sports jerseys in full color.'];
    if(k==='cup'||k==='plaque')return['las','Engrave '+it+'.',k==='cup'?'The mark is cut into the tumbler, so there’s nothing to peel or fade.':'Plaques, awards and nameplates are engraved, so the name stays sharp for good. Tell us who you’re honoring.'];
    if(k==='pen')return['promo','That is a promo order.','Pens, notepads, lanyards, chargers and thousands of other things people keep. Tell us your budget and who will get them, and we’ll help you choose.'];
    return['sign',one?'We make that.':'We make those.','Yard signs, banners, window decals and storefront displays. Our designers can lay it out for you.'];
  }
  var run=function(){
    var q=Math.max(1,parseInt(qty.value,10)||1),r=advise(q,item.value),m=M[r[0]];
    $('#ah').textContent=r[1];$('#ap').textContent=r[2];
    box.style.setProperty('--g',m[1]);box.style.setProperty('--f',m[2]);box.classList.toggle('dark',m[2]!=='#fff');
    $('#q').value=q;$('#i').value=item.value;
  };
  qty.addEventListener('input',run);item.addEventListener('change',run);
  qty.addEventListener('blur',function(){qty.value=Math.max(1,parseInt(qty.value,10)||1);run()});
  all('.step button').forEach(function(b){b.addEventListener('click',function(){var q=parseInt(qty.value,10)||1,s=q>=100?25:q>=24?(+b.dataset.d<0&&q<=25?1:q>=48?12:1):1;qty.value=Math.max(1,q+s*b.dataset.d);run()})});
  $('#pf').addEventListener('submit',function(e){e.preventDefault()});
  var f=$('#of');
  f.addEventListener('submit',function(e){e.preventDefault();
    var bad=null,T={n:'Please add your name.',c:'We need a phone number or email to reply to.',q:'How many pieces, roughly?'};
    Object.keys(T).forEach(function(k){var el=$('#'+k),v=el.value.trim(),no=!v||(k==='c'&&!/@.+\./.test(v)&&v.replace(/\D/g,'').length<10)||(k==='q'&&+v<1);
      el.setAttribute('aria-invalid',no);el.setAttribute('aria-describedby',k+'-e');$('#'+k+'-e').textContent=no?T[k]:'';if(no&&!bad)bad=el});
    if(bad){$('#ok').textContent='';return bad.focus()}
    $('#ok').textContent='This is a design preview, so nothing was sent. To order from Stirling Promotions, call 770-692-0485.'});
}
/* on a phone, the number stays within reach once the first button scrolls away */
var cb=$('.callbar');if(cb&&'IntersectionObserver'in window){var seen={};var ob=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.target.dataset.cb]=e.isIntersecting});cb.classList.toggle('up',!Object.keys(seen).some(function(k){return seen[k]}))});all(cb.dataset.hide).forEach(function(n,i){n.dataset.cb=i;ob.observe(n)})}
})();
