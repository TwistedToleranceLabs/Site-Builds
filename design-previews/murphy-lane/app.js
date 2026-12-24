(function(){
  var d=document,root=d.documentElement,body=d.body,NS='http://www.w3.org/2000/svg';
  var still=matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- the sun ---- */
  var hours=[].slice.call(d.querySelectorAll('[data-hour]'));
  if(hours.length){
    var arc=d.createElementNS(NS,'svg');arc.setAttribute('class','arc');arc.setAttribute('aria-hidden','true');
    var path=d.createElementNS(NS,'path');arc.appendChild(path);body.appendChild(arc);
    var sun=d.createElement('div');sun.className='sun hint';sun.tabIndex=0;
    sun.setAttribute('role','slider');sun.setAttribute('aria-label','Time of day. Moves you through the page');
    sun.setAttribute('aria-valuemin','0');sun.setAttribute('aria-valuemax','100');
    sun.innerHTML='<i></i><b>Drag the sun</b>';
    body.insertBefore(sun,d.getElementById('main'));
    var tag=sun.querySelector('b'),pts=[],stops=[],dusk=0,max=1,W,H,used=false;

    function measure(){
      W=root.clientWidth;H=innerHeight;max=Math.max(1,root.scrollHeight-H);
      pts=[];var small=W<=820,i,a,x,y,n=3.5;
      for(i=0;i<=240;i++){
        a=Math.PI*i/240;
        if(small){x=26+(W-52)*i/240;var u=x/W;y=H-54-24+20-36*2*u*(1-u)-13}
        else{var c=Math.cos(a),s=Math.sin(a);
          x=W*.5-W*.466*Math.sign(c)*Math.pow(Math.abs(c),2/n);y=H*.66-(H*.66-46)*Math.pow(Math.max(0,s),2/n)}
        pts.push([x,y]);
      }
      path.setAttribute('d','M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L'));
      var len=0;pts[0][2]=0;for(i=1;i<pts.length;i++){len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);pts[i][2]=len}
      pts.forEach(function(p){p[2]/=len});
      stops=hours.map(function(h){return{y:h.getBoundingClientRect().top+scrollY,n:h.dataset.hour}});
      var dk=d.querySelector('.dinner');dusk=dk?dk.getBoundingClientRect().top+scrollY-H*.45:1e9;
      place();
    }
    function at(t){for(var i=1;i<pts.length;i++)if(pts[i][2]>=t){var a=pts[i-1],b=pts[i],k=(t-a[2])/((b[2]-a[2])||1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}return pts[pts.length-1]}
    function place(){
      var t=Math.min(1,Math.max(0,scrollY/max)),p=at(t),now=stops[0];
      stops.forEach(function(s){if(scrollY+H*.5>=s.y)now=s});
      sun.style.transform='translate('+p[0]+'px,'+p[1]+'px)';
      sun.classList.toggle('right',p[0]>W*.55);
      body.classList.toggle('night',scrollY>dusk);
      sun.setAttribute('aria-valuenow',Math.round(t*100));sun.setAttribute('aria-valuetext',now.n);
      if(used||t>.02){sun.classList.remove('hint');tag.textContent=now.n}
      else{sun.classList.add('hint');tag.textContent='Drag the sun'}
      arc.classList.toggle('show',scrollY<H*.6||sun.classList.contains('drag'));
    }
    function go(t,smooth){scrollTo({top:t*max,behavior:smooth&&!still.matches?'smooth':'instant'})}
    sun.addEventListener('pointerdown',function(e){sun.setPointerCapture(e.pointerId);sun.classList.add('drag','byhand');used=true;e.preventDefault();sun.focus({preventScroll:true});place()});
    sun.addEventListener('pointermove',function(e){
      if(!sun.classList.contains('drag'))return;
      var best=0,bd=1e12;pts.forEach(function(p){var q=(p[0]-e.clientX)*(p[0]-e.clientX)+(p[1]-e.clientY)*(p[1]-e.clientY);if(q<bd){bd=q;best=p[2]}});go(best)});
    ['pointerup','pointercancel'].forEach(function(n){sun.addEventListener(n,function(){sun.classList.remove('drag');place()})});
    sun.addEventListener('keydown',function(e){sun.classList.remove('byhand');
      var i=0;stops.forEach(function(s,k){if(scrollY+4>=s.y)i=k});
      var to=null;
      if(e.key=='ArrowRight'||e.key=='ArrowDown'||e.key=='PageDown')to=Math.min(stops.length-1,i+1);
      else if(e.key=='ArrowLeft'||e.key=='ArrowUp'||e.key=='PageUp')to=Math.max(0,scrollY>stops[i].y+8?i:i-1);
      else if(e.key=='Home')to=0;else if(e.key=='End')to=stops.length-1;
      if(to===null)return;e.preventDefault();used=true;go(stops[to].y/max,true)});
    addEventListener('scroll',function(){requestAnimationFrame(place)},{passive:true});
    addEventListener('resize',measure);addEventListener('load',measure);
    if(window.ResizeObserver)new ResizeObserver(measure).observe(d.getElementById('main'));
    measure();
    if(innerWidth<=820)setTimeout(function(){used=true;place()},6000);
  }

  /* ---- the logo, written like a signature: a mask follows the pen, then the plain file is left ---- */
  var PEN=[
    ['M50 84C54 75 30 74 18 88C3 104 -2 130 9 139C24 146 38 126 50 108C64 82 76 48 102 30',12,5],
    ['M81 50C75 80 71 112 60 131',13,2],['M60 131C74 94 104 44 149 28',12,3],
    ['M149 30C112 40 86 78 86 110C86 142 106 152 122 148C138 144 150 138 160 124',15,5],
    ['M96 110H172',34,3],['M154 98C142 140 128 176 108 176',17,2],
    ['M166 124C180 88 198 44 211 44C218 62 200 88 172 106',14,3],['M176 110H223',34,2],
    ['M216 98C206 140 188 178 164 179C154 170 172 130 224 105',14,3],
    ['M291 55C288 40 242 42 238 78C238 104 270 94 296 76C322 58 342 32 330 27C312 26 296 56 280 84C266 112 250 136 236 136C222 130 232 106 254 108C282 112 296 147 326 147C346 147 362 138 373 124',14,9],
    ['M293 110H373',34,3],['M114 5H250',14,1],['M50 200H312',16,2]];
  function sign(img,ms,wait){
    if(still.matches||!img||!img.animate)return;
    var n='pen'+Math.random().toString(36).slice(2),s=d.createElementNS(NS,'svg');
    s.setAttribute('viewBox','0 0 372 206');s.setAttribute('class','signing');s.setAttribute('aria-hidden','true');
    s.innerHTML='<mask id="'+n+'" maskUnits="userSpaceOnUse" x="-10" y="-10" width="400" height="230">'+PEN.map(function(p){return'<path pathLength="1" stroke-dasharray="1 1.1" stroke-dashoffset="1" stroke-width="'+p[1]+'" d="'+p[0]+'"/>'}).join('')+'</mask><image href="'+img.src+'" width="372" height="206" mask="url(#'+n+')"/>';
    s.style.cssText='left:'+img.offsetLeft+'px;top:'+img.offsetTop+'px;width:'+img.clientWidth+'px;height:'+img.clientHeight+'px';
    img.parentNode.appendChild(s);img.style.opacity=0;
    var sum=PEN.reduce(function(a,p){return a+p[2]},0),t=wait||0,last;
    [].forEach.call(s.querySelectorAll('path'),function(p,i){var w=PEN[i][2]/sum*ms;last=p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:w,delay:t,fill:'both',easing:'ease-in-out'});t+=w});
    last.onfinish=function(){img.style.opacity='';s.remove()};
  }
  var first=d.querySelector('.logo img'),sky=d.querySelector('.sky-name');
  if(sky){
    first.parentNode.style.position='relative';
    if(first.complete)sign(first,2300,250);else first.onload=function(){sign(first,2300,250)};
    if(window.IntersectionObserver&&!still.matches){var so=new IntersectionObserver(function(e){if(e[0].isIntersecting&&sky.complete&&sky.naturalWidth){so.disconnect();sign(sky,2500,200)}},{threshold:.9});so.observe(sky)}
  }

  /* ---- six places ---- */
  var spots=[].slice.call(d.querySelectorAll('.places li'));
  spots.forEach(function(li){
    function on(){spots.forEach(function(x){x.classList.toggle('on',x===li)})}
    li.addEventListener('mouseenter',on);li.addEventListener('focusin',on)});

  /* ---- where am I on the grounds ---- */
  var rail=[].slice.call(d.querySelectorAll('.rail a'));
  if(rail.length&&window.IntersectionObserver){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)rail.forEach(function(a){
      if(a.hash=='#'+e.target.id){a.setAttribute('aria-current','true');var ol=a.closest('ol');if(ol.scrollWidth>ol.clientWidth)ol.scrollTo({left:a.offsetLeft-24,behavior:still.matches?'instant':'smooth'})}
      else a.removeAttribute('aria-current')})})},{rootMargin:'-40% 0px -55% 0px'});
    rail.forEach(function(a){var t=d.getElementById(a.hash.slice(1));t&&io.observe(t)});
  }

  /* ---- form: checks, then says so ---- */
  [].forEach.call(d.querySelectorAll('form'),function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();var first=null;
      [].forEach.call(f.querySelectorAll('[required]'),function(i){
        var w=i.parentNode,m=w.querySelector('.err'),bad=!i.value.trim();
        w.classList.toggle('bad',bad);i.setAttribute('aria-invalid',bad);
        if(bad&&!m){m=d.createElement('span');m.className='err';m.id=i.id+'-e';m.textContent=i.dataset.msg;w.appendChild(m);i.setAttribute('aria-describedby',m.id)}
        if(!bad&&m)m.remove();
        if(bad&&!first)first=i});
      var say=f.querySelector('.f-say');
      if(first){say.hidden=true;first.focus();return}
      say.hidden=false;say.textContent='';f.classList.add('done');
      var h=d.createElement('h3'),p=d.createElement('p'),w=f.querySelector('[name=when]:checked'),b=d.createElement('button');
      h.textContent='Thank you, '+f.querySelector('[name=name]').value.trim()+'.';h.tabIndex=-1;
      p.innerHTML=(w?{morning:'A morning walk sounds good to us. ',afternoon:'An afternoon walk sounds good to us. ',evening:'An evening walk sounds good to us, and the light is better then too. '}[w.value]:'')+'This is a design preview, so nothing was sent. To book a tour today, call Kara and Hank at <a href="tel:+17702628241">770-262-8241</a>.';
      b.type='button';b.textContent='Change something';b.onclick=function(){f.classList.remove('done');say.hidden=true;f.querySelector('[name=name]').focus()};
      say.append(h,p,b);h.focus({preventScroll:true});if(h.getBoundingClientRect().top<20)f.scrollIntoView({block:'center'})})});

  /* ---- the way to reach them stays close once the header is gone ---- */
  var stay=d.getElementById('stay'),top=d.querySelector('.top');
  if(stay&&window.IntersectionObserver){
    var seen=new Set(),ends=[top].concat([].slice.call(d.querySelectorAll('.hero,.visit,.call,.foot')));
    var sw=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.isIntersecting?'add':'delete'](e.target)});stay.classList.toggle('on',!seen.size)},{rootMargin:'0px 0px -25% 0px'});
    ends.forEach(function(x){x&&sw.observe(x)})}

  /* ---- sunset at Murphy Lane, worked out from the date (standard solar equations) ---- */
  var gs=d.getElementById('g-sun');
  if(gs){
    var gd=d.getElementById('g-date'),gp=d.getElementById('g-say'),now=new Date();gs.hidden=false;
    gd.min=now.getFullYear()+'-'+('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2);
    var sunset=function(y,m,day){
      var R=Math.PI/180,la=33.38,lo=-84.86,n=Math.round((Date.UTC(y,m-1,day)-Date.UTC(2000,0,1))/864e5),J=n+.0008-lo/360;
      var g=(357.5291+.98560028*J)%360,C=1.9148*Math.sin(g*R)+.02*Math.sin(2*g*R)+.0003*Math.sin(3*g*R),l=(g+C+282.9372)%360;
      var T=2451545+J+.0053*Math.sin(g*R)-.0069*Math.sin(2*l*R),s=Math.sin(l*R)*Math.sin(23.44*R);
      var w=Math.acos((Math.sin(-.833*R)-Math.sin(la*R)*s)/(Math.cos(la*R)*Math.cos(Math.asin(s))))/R;
      return new Date((T+w/360-2440587.5)*864e5)};
    var clock=function(t){return t.toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'}).replace(/\s?PM/i,'')};
    gd.addEventListener('change',function(){
      var a=gd.value.split('-').map(Number);if(a.length<3||a[0]<2000)return;
      var t=sunset(a[0],a[1],a[2]),out=new Date(Math.round((t-30*6e4)/3e5)*3e5),day=new Date(Date.UTC(a[0],a[1]-1,a[2],12)).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric'});
      gp.textContent='On '+day+', the sun goes down here at about '+clock(t)+'. Be out in the vineyard by '+clock(out)+'.';
      var fd=d.getElementById('f-date');if(fd)fd.value=day+', '+a[0]});
  }

})();
