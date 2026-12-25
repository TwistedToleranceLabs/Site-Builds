(function(){
  var d=document,root=d.documentElement;root.className+=' js';
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,panels=[].slice.call(d.querySelectorAll('.panel'));
  // hold a panel still until most of it can be seen, then let it move once
  if('IntersectionObserver' in window&&!calm){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}})},{rootMargin:'0px 0px -28% 0px'});
    panels.forEach(function(p){if(p.getBoundingClientRect().top>innerHeight*.72){p.classList.add('wait');io.observe(p)}});
  }
  // the small call tag waits while a big number is already in view
  var tag=d.querySelector('.stick');
  if('IntersectionObserver' in window){
    var seen=new Set(),io2=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});tag.classList.toggle('off',seen.size>0)},{threshold:.35});
    [d.getElementById('call'),d.querySelector('.tel9')].forEach(function(x){io2.observe(x)});
  }
  var b=d.getElementById('print');if(window.print){b.hidden=false;b.addEventListener('click',function(){window.print()})}
})();
