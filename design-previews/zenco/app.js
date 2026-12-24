(function(){
  var d=document,NS='http://www.w3.org/2000/svg',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fmt=function(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')};
  var size=d.getElementById('size'),say=d.getElementById('say'),lo=2000,hi=5600;
  function at(v){size.closest('.scale-in').style.setProperty('--at',(v-lo)/(hi-lo))}

  /* ---- home page: slide to a size, see the house ---- */
  var data=d.getElementById('homes');
  if(size&&data){
    var H=JSON.parse(data.textContent),cur=6,imgs=d.querySelectorAll('.frame img'),sq=d.querySelectorAll('.nest>rect'),plan=d.getElementById('p');
    var near=function(v){var b=0,bd=1e9;H.forEach(function(h,i){var q=Math.abs(h.s-v);if(q<bd||(q===bd&&v>=h.s&&h.s===3415)){bd=q;b=i}});return b};
    var show=function(i,quiet){
      cur=i;var h=H[i];
      [].forEach.call(imgs,function(m){m.classList.toggle('on',m.dataset.p===h.p)});
      [].forEach.call(sq,function(r){r.classList.toggle('on',r.dataset.p===h.p)});
      d.getElementById('nm').textContent=h.n;d.getElementById('sf').textContent=fmt(h.s);d.getElementById('lv').textContent=h.l||'';
      size.setAttribute('aria-valuetext',h.n+', '+fmt(h.s)+' square feet');
      if(!quiet){say.textContent=h.n+', '+fmt(h.s)+' square feet';if(plan)plan.value=h.p}
    };
    var snap=function(){size.value=H[cur].s;at(H[cur].s)};
    size.addEventListener('input',function(){at(+size.value);var i=near(+size.value);if(i!==cur)show(i)});
    size.addEventListener('change',snap);
    size.addEventListener('keydown',function(e){
      var s={ArrowRight:1,ArrowUp:1,PageUp:1,ArrowLeft:-1,ArrowDown:-1,PageDown:-1}[e.key],i;
      if(s)i=Math.min(H.length-1,Math.max(0,cur+s));else if(e.key==='Home')i=0;else if(e.key==='End')i=H.length-1;else return;
      e.preventDefault();show(i);snap()});
    show(6,true);at(H[6].s);
    addEventListener('load',function(){[].forEach.call(imgs,function(m){m.loading='eager'})});
  }

  /* ---- plan book: the pages reorder ---- */
  var pages=d.querySelector('.pages');
  if(size&&pages){
    var li=[].slice.call(pages.children),order='';
    var sort=function(v,move){
      var next=li.slice().sort(function(a,b){return Math.abs(a.dataset.s-v)-Math.abs(b.dataset.s-v)||a.dataset.s-b.dataset.s});
      var key=next.map(function(x){return x.dataset.n}).join();
      if(key===order)return;order=key;
      var was=li.map(function(x){return x.getBoundingClientRect()});
      next.forEach(function(x){pages.appendChild(x)});
      if(move&&!still)li.forEach(function(x,i){var n=x.getBoundingClientRect(),o=was[i];
        if(!n.width||(o.left===n.left&&o.top===n.top))return;
        x.animate([{transformOrigin:'0 0',transform:'translate('+(o.left-n.left)+'px,'+(o.top-n.top)+'px) scale('+o.width/n.width+')'},{transformOrigin:'0 0',transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})});
      var top=next[0];size.setAttribute('aria-valuetext',fmt(v)+' square feet. Closest: '+top.dataset.n);
      if(move)say.textContent=top.dataset.n+', '+fmt(top.dataset.s);
    };
    size.step=20;
    size.addEventListener('input',function(){at(+size.value);sort(+size.value,true)});
    size.addEventListener('keydown',function(e){var s={ArrowRight:100,ArrowUp:100,ArrowLeft:-100,ArrowDown:-100}[e.key];if(!s)return;e.preventDefault();size.value=+size.value+s;at(+size.value);sort(+size.value,true)});
    size.addEventListener('change',function(){var r=pages.getBoundingClientRect();if(r.top<-80)pages.scrollIntoView({behavior:still?'auto':'smooth',block:'start'})});
    at(+size.value);sort(+size.value,false);
  }

  /* ---- how a house happens: each stage pencils itself in ---- */
  var house=d.querySelector('.house');
  if(house&&!still&&window.IntersectionObserver){
    d.body.classList.add('anim');
    var gs=[].slice.call(house.querySelectorAll('g[data-g]')),lis=[].slice.call(d.querySelectorAll('.stages li')),seen=0;
    var to=function(n){gs.forEach(function(g){var k=+g.dataset.g,on=k<=n;
      if(on&&!g.classList.contains('on')){[].forEach.call(g.querySelectorAll('path'),function(p){if(!p.getTotalLength||g.classList.contains('g-dash'))return;var L=p.getTotalLength();p.animate([{strokeDasharray:L+' '+L,strokeDashoffset:L,fillOpacity:0},{strokeDasharray:L+' '+L,strokeDashoffset:0,fillOpacity:0,offset:.7},{strokeDasharray:L+' '+L,strokeDashoffset:0,fillOpacity:1}],{duration:900,easing:'ease-out'})})}
      g.classList.toggle('on',on)})};
    var tick=function(){var n=1,line=innerWidth<=820?innerHeight*.8:innerHeight*.62;lis.forEach(function(x){if(x.getBoundingClientRect().top<line)n=+x.dataset.i});if(n!==seen){seen=n;to(n)}};
    addEventListener('scroll',function(){requestAnimationFrame(tick)},{passive:true});tick();
  }

  /* ---- the logo, pencilled. Then the pencil goes to work on the scale ---- */
  var logo=d.querySelector('.logo img'),pencil=d.querySelector('.book .pencil');
  var PEN=[['M2 22C26 5 60 3 92 5C108 7 98 13 84 23C62 38 46 54 36 72',19,6],['M34 70C50 68 58 62 74 63',18,1.6],
   ['M70 48C78 38 86 36 90 46C96 56 104 48 110 44C116 56 122 40 128 46C134 54 142 50 148 44C156 40 156 54 162 52C170 40 180 42 184 47C192 48 198 44 208 41',31,6],['M176 61H244',16,2.4]];
  function sign(){
    var w=logo.clientWidth,k=w/244,s=d.createElementNS(NS,'svg');
    s.setAttribute('viewBox','0 0 244 75');s.setAttribute('class','signing');s.setAttribute('aria-hidden','true');
    s.innerHTML='<mask id="lead" maskUnits="userSpaceOnUse" x="-10" y="-10" width="270" height="100">'+PEN.map(function(p){return'<path pathLength="1" stroke-dasharray="1 1.1" stroke-dashoffset="1" stroke-width="'+p[1]+'" d="'+p[0]+'"/>'}).join('')+'</mask><image href="'+logo.src+'" width="244" height="75" mask="url(#lead)"/>';
    logo.parentNode.style.position='relative';s.style.cssText='left:0;top:0;width:'+w+'px;height:'+logo.clientHeight+'px';
    logo.parentNode.appendChild(s);logo.style.opacity=0;pencil.style.visibility='hidden';
    var fly=pencil.cloneNode(true);fly.setAttribute('class','flying');fly.style.visibility='';d.body.appendChild(fly);
    var ps=s.querySelectorAll('path'),sum=0,box=logo.getBoundingClientRect(),t0=null,ms=1750,rest=650;
    PEN.forEach(function(p){sum+=p[2]});
    var ph=fly.clientHeight||160,put=function(x,y,r){fly.style.transform='translate('+(x-11)+'px,'+(y-ph)+'px) rotate('+r+'deg)'},last=[0,0];
    var done=function(){logo.style.opacity='';s.remove();fly.remove();pencil.style.visibility=''};
    if(scrollY>40)return done();
    requestAnimationFrame(function step(t){
      t0=t0||t+150;var e=Math.max(0,t-t0);
      if(e<ms){var u=e/ms*sum,i=0;while(u>PEN[i][2]){ps[i].setAttribute('stroke-dashoffset',0);u-=PEN[i][2];i++}
        var f=u/PEN[i][2];ps[i].setAttribute('stroke-dashoffset',1-f);
        var q=ps[i].getPointAtLength(ps[i].getTotalLength()*f);last=[box.left+q.x*k,box.top+q.y*k];put(last[0],last[1],28)}
      else{[].forEach.call(ps,function(p){p.setAttribute('stroke-dashoffset',0)});logo.style.opacity='';
        var g=Math.min(1,(e-ms)/rest),c=g<.5?4*g*g*g:1-Math.pow(-2*g+2,3)/2,b=pencil.closest('.scale-in').getBoundingClientRect(),a=parseFloat(pencil.closest('.scale-in').style.getPropertyValue('--at'))||.468;
        var X=b.left+22+(b.width-44)*a,Y=b.top+5;
        put(last[0]+(X-last[0])*c,last[1]+(Y-last[1])*c-Math.sin(g*Math.PI)*60,28-14*c);
        if(g>=1)return done()}
      requestAnimationFrame(step)});
  }
  if(logo&&pencil&&!still){if(logo.complete&&logo.naturalWidth)sign();else logo.onload=sign}

  /* ---- form ---- */
  [].forEach.call(d.querySelectorAll('form'),function(f){f.addEventListener('submit',function(e){
    e.preventDefault();var first=null;
    [].forEach.call(f.querySelectorAll('[required]'),function(i){var w=i.parentNode,m=w.querySelector('.err'),bad=!i.value.trim();i.setAttribute('aria-invalid',bad);
      if(bad&&!m){m=d.createElement('span');m.className='err';m.id=i.id+'-e';m.textContent=i.dataset.msg;w.appendChild(m);i.setAttribute('aria-describedby',m.id)}
      if(!bad&&m)m.remove();if(bad&&!first)first=i});
    var s=f.querySelector('.f-say');if(first){s.hidden=true;first.focus();return}
    s.hidden=false;s.textContent='';f.classList.add('done');
    var h=d.createElement('h3'),p=d.createElement('p'),b=d.createElement('button'),o=f.querySelector('select'),c=o&&o.value?o.options[o.selectedIndex].textContent:'';
    h.textContent='Thanks, '+f.querySelector('[name=name]').value.trim().split(/\s+/)[0]+'.';h.tabIndex=-1;
    p.innerHTML=(c?'You’re starting from '+c+'. ':'')+'This is a design preview, so nothing was sent. Karl’s number is <a href="tel:+17703185026">770-318-5026</a>.';
    b.type='button';b.textContent='Change something';b.onclick=function(){f.classList.remove('done');s.hidden=true;f.querySelector('[name=name]').focus()};
    s.append(h,p,b);h.focus({preventScroll:true});f.scrollIntoView({block:'center'})})});

  /* ---- Karl's number stays close once the header is gone ---- */
  var tag=d.getElementById('tagcall');
  if(tag&&window.IntersectionObserver){var inview=new Set(),io2=new IntersectionObserver(function(es){es.forEach(function(e){inview[e.isIntersecting?'add':'delete'](e.target)});tag.classList.toggle('on',!inview.size)});
    [].forEach.call(d.querySelectorAll('.top,.lot,.foot'),function(x){io2.observe(x)})}

  /* ---- the choices, as a sheet to print and tick ---- */
  var pb=d.getElementById('print');
  if(pb){pb.parentNode.hidden=false;pb.onclick=function(){print()};
    [].forEach.call(d.querySelectorAll('.choices p:not(.pr)'),function(p){var u=d.createElement('ul');u.className='ticks-list';u.setAttribute('aria-hidden','true');
      p.textContent.split(/\.\s*/).filter(Boolean).forEach(function(t){var l=d.createElement('li');l.textContent=t;u.appendChild(l)});p.after(u);p.classList.add('scr')})}

})();
