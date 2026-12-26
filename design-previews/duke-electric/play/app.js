const say=['That’s the boat, the boards and the ladder.','Now you can find the steps.','And somebody left the kitchen on.'],p=document.querySelector('.panel p'),bs=[...document.querySelectorAll('.panel button')];
bs.forEach((b,i)=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',on);document.querySelector(`[data-g="${i}"]`).classList.toggle('on',on);
 const n=bs.filter(x=>x.getAttribute('aria-pressed')=='true').length;p.textContent=n==3?'There it is. Yours could look like this.':on?say[i]:n?'Off again.':'Dark again. Flip one.'});
setTimeout(()=>{if(!bs.some(b=>b.getAttribute('aria-pressed')=='true')){bs[0].click();p.textContent='We got the dock. You get the other two.'}},900);
