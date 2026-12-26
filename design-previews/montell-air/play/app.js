const h=document.querySelector('.h'),th=h.querySelector('.th'),s=h.querySelector('[role=status]'),[a,b]=h.querySelectorAll('.br button'),[pa,pb]=h.querySelectorAll('.pp svg');let v=71,ai=0,who=0,busy=false,n=0;
function set(){v=Math.max(62,Math.min(80,v));th.firstChild.textContent=Math.round(v);h.style.setProperty('--x',50+(71-v)/9*32+'%');pa.classList.toggle('sv',v<69);pb.style.transform=v>74?'translateY(12px) scale(1.02,.96)':''}
const L=['Did you hear something?','He got up. He’s in the hall.','“I didn’t touch it.”','She’s doing it with a broom handle.','The dog has moved to the garage.'];
function tap(d){v+=d*2;n++;set();s.textContent=v>=80?'It’s 80. Somebody’s sleeping on the porch.':v<=62?'It’s 62. There’s frost on the cat.':n%3==0?L[(n/3|0)%5]:d>0?'Up it goes.':'Down it goes.';clearTimeout(ai);if(v<80&&v>62)ai=setTimeout(()=>{v-=d*3;set();s.textContent='Somebody put it back.'},1500)}
a.onclick=()=>tap(1);b.onclick=()=>tap(-1);set();
