const w=document.querySelector('.wire'),D=document.querySelector('.draw'),V=D.querySelector('svg'),L=w.getTotalLength(),on=[...document.querySelectorAll('.on')];w.style.strokeDasharray=L;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// map how far down the drawing the reader is to a length along the wire
const Y=[];for(let i=0;i<=300;i++)Y.push(w.getPointAtLength(L*i/300).y);
function s(){const r=V.getBoundingClientRect(),y=calm?1e4:(innerHeight*.72-r.top)/r.height*2300;let i=0;while(i<300&&Math.max(...Y.slice(0,i+1))<y)i++;const f=i/300;w.style.strokeDashoffset=L*(1-f);on.forEach(e=>e.classList.toggle('y',f>=e.dataset.at))}
addEventListener('scroll',s,{passive:true});addEventListener('resize',s);s();
