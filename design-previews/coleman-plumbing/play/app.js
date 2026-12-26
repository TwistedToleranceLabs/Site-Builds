// sides: 0 top 1 right 2 bottom 3 left
const N=6,P=[0,1,7,13,12,18,19,20,14,8,9,10,16,22,28,27,33,34,35],bd=document.querySelector('.bd'),say=document.querySelector('[role=status]'),root=document.querySelector('.g');
const dir=(a,b)=>b==a+1?1:b==a-1?3:b==a+N?2:0;let T=[];
for(let i=0;i<36;i++){const k=P.indexOf(i);let a;if(k>=0){const p=k?dir(i,P[k-1]):3,q=k<P.length-1?dir(i,P[k+1]):1;a=(p+2)%4==q?'s':'c'}else a=(i*7)%3?'c':'s';T.push({a,r:(i*5+1+(k>=0?1:0))%4})}
const sides=t=>(t.a=='s'?[1,3]:[1,2]).map(s=>(s+t.r)%4);
bd.innerHTML=T.map((t,i)=>{const d=t.a=='s'?'M0 50h100':'M100 50Q50 50 50 100';return `<button type="button" aria-label="Pipe ${i+1}, turn"><svg viewBox="0 0 100 100"><path class="o" d="${d}"/><path class="i" d="${d}"/></svg></button>`}).join('');
const B=[...bd.children];const turnsOK=(i,k)=>{const need=[k?dir(i,P[k-1]):3,k<P.length-1?dir(i,P[k+1]):1].sort().join();return sides(T[i]).sort().join()==need};
// leave the path a few turns short of solved
P.forEach((i,k)=>{while(!turnsOK(i,k))T[i].r=(T[i].r+1)%4;if([2,4,7,9,12,15,17].includes(k))T[i].r=(T[i].r+(T[i].a=='s'?1:2))%4});
function draw(){B.forEach((b,i)=>b.firstChild.style.transform=`rotate(${T[i].R??(T[i].R=T[i].r*90)}deg)`);
 const wet=new Set();let i=0,from=3,win=false;while(i!=null&&!wet.has(i)){const s=sides(T[i]);if(!s.includes(from))break;wet.add(i);const o=s[0]==from?s[1]:s[0];if(i==35&&o==1){win=true;break}const nx=o==0?i-N:o==2?i+N:o==1?(i%N<N-1?i+1:null):(i%N?i-1:null);if(nx==null||nx<0||nx>35)break;i=nx;from=(o+2)%4}
 B.forEach((b,j)=>b.classList.toggle('w',wet.has(j)));root.classList.toggle('win',win);say.textContent=win?'There it goes. Now picture doing that on your back, in the dark, with a flashlight in your teeth.':wet.size>14?'Almost there.':wet.size>8?'You’re pretty good at this.':'Tap a pipe to turn it. The water comes in at the top left.'}
B.forEach((b,i)=>b.onclick=()=>{T[i].r=(T[i].r+1)%4;T[i].R+=90;draw()});draw();window.__solve=()=>{P.forEach((i,k)=>{let n=0;while(!turnsOK(i,k)&&n++<4)B[i].click()})};
