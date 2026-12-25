(function(){
var d=document,still=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width: 820px)');

/* The list: the house you point at, or scroll to, stands behind its name. */
var list=d.getElementById('names'),pic=d.getElementById('pic');
if(list&&pic){
  var links=[].slice.call(list.querySelectorAll('a')),say=d.getElementById('say'),imgs={},now=null,z=1;
  imgs[links[0].dataset.pic]=pic.querySelector('img');
  var get=function(a){var k=a.dataset.pic;if(!imgs[k]){var i=new Image();i.alt='';i.decoding='async';i.src='img/'+k+'.webp';i.style.objectPosition=a.dataset.pos;i.style.opacity=0;pic.appendChild(i);imgs[k]=i}return imgs[k]};
  pic.querySelector('img').style.objectPosition=links[0].dataset.pos;
  var show=function(a){if(a===now)return;now=a;
    links.forEach(function(l){l.classList.toggle('on',l===a)});
    var b=d.createElement('b');b.textContent=a.querySelector('.nm').textContent+'.';
    say.textContent=' '+(a.dataset.say||a.querySelector('.ft').textContent+'.');say.prepend(b);
    var i=get(a),go=function(){if(now!==a)return;i.style.zIndex=++z;i.style.opacity=1;
      if(i.animate&&!still.matches)i.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'})};
    i.decode?i.decode().then(go,go):go()};
  var pointed=null;
  links.forEach(function(a){
    a.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){pointed=a;show(a)}});
    a.addEventListener('pointerleave',function(){pointed=null});
    a.addEventListener('focus',function(){if(a.matches(':focus-visible'))show(a)})});
  var tick=0,read=function(){tick=0;if(pointed)return;
    if(list.contains(d.activeElement)&&d.activeElement.matches(':focus-visible'))return;
    var P=pic.getBoundingClientRect(),L=list.getBoundingClientRect(),T=phone.matches?P.bottom:P.top,B=phone.matches?innerHeight-64:P.bottom;
    if(L.bottom<0)return;
    var p=Math.min(1,Math.max(0,(T-L.top)/Math.max(1,L.height-(B-T)))),y=L.top+p*(L.height-1),r=links.length-1;
    for(var i=0;i<links.length;i++)if(links[i].parentNode.getBoundingClientRect().bottom>y){r=i;break}
    show(links[r])};
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(read)},{passive:true});
  addEventListener('resize',read);
  d.documentElement.classList.add('live');read();
  addEventListener('load',function(){var i=1;(function next(){if(i<links.length){var m=get(links[i++]);m.complete?next():(m.onload=m.onerror=next)}})()});
}

/* The note to Karl. This is a preview, so nothing leaves the page. */
[].forEach.call(d.querySelectorAll('form'),function(f){
  var want=(location.search.match(/house=([\w-]+)/)||[])[1],sel=f.elements.plan;if(want&&sel)[].some.call(sel.options,function(o){if(o.value===want){sel.value=want;return true}});
  f.addEventListener('submit',function(e){e.preventDefault();var first=null;
    [].forEach.call(f.querySelectorAll('[required]'),function(i){var w=i.parentNode,m=w.querySelector('.err'),bad=!i.value.trim();
      i.setAttribute('aria-invalid',bad);
      if(bad&&!m){m=d.createElement('span');m.className='err';m.id=i.id+'-e';m.textContent=i.dataset.msg;w.appendChild(m);i.setAttribute('aria-describedby',m.id)}
      if(!bad&&m){m.remove();i.removeAttribute('aria-describedby')}
      if(bad&&!first)first=i});
    if(first){first.focus();return}
    var s=f.querySelector('.said'),h=d.createElement('h3'),p=d.createElement('p'),b=d.createElement('button');
    h.textContent='Thank you, '+f.elements.name.value.trim().split(/\s+/)[0]+'.';h.tabIndex=-1;
    p.innerHTML='This is a design preview, so nothing was sent. To reach Karl today, call <a href="tel:+17703185026">770-318-5026</a>.';
    b.type='button';b.textContent='Go back to my note';b.onclick=function(){f.classList.remove('done');s.hidden=true;f.elements.name.focus()};
    s.textContent='';s.append(h,p,b);s.hidden=false;f.classList.add('done');h.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:still.matches?'auto':'smooth'})})});

/* Every choice on one sheet of paper. */
var pr=d.getElementById('print');if(pr){pr.hidden=false;pr.onclick=function(){print()}}

/* The small list of names on the plans page keeps your place. */
var side=d.querySelector('.side');
if(side&&window.IntersectionObserver){var by={};[].forEach.call(side.querySelectorAll('a'),function(a){by[a.hash.slice(1)]=a});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){for(var k in by)by[k].removeAttribute('aria-current');by[e.target.id].setAttribute('aria-current','true')}})},{rootMargin:'-45% 0px -54% 0px'});
  [].forEach.call(d.querySelectorAll('.house'),function(h){io.observe(h)})}
})();
