const b=document.querySelector('.ba'),i=b.querySelector('input'),set=v=>b.style.setProperty('--x',v+'%');i.oninput=()=>{set(i.value);clearInterval(b.t)};set(58);
b.onpointermove=e=>{if(e.pointerType=='mouse'){clearInterval(b.t);const v=e.offsetX/b.clientWidth*100;i.value=v;set(v)}};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let t=0;b.t=setInterval(()=>{t+=.02;set(58+Math.sin(t)*16);if(t>6.3)clearInterval(b.t)},24)}
