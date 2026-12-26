const D=[
['Burst pipe','Shut main','Shut off the main.','Turn the big valve where water enters the house, all the way to the right. Then open a faucet downstairs so the pipes empty into a sink and not your ceiling.'],
['Main backed up','Stop water','Don’t run anything.','No flushing, no laundry, no dishwasher. Whatever you send down will come up in the lowest drain. Leave the cleanout cap for the plumber.'],
['No hot water','Check gas','Look at the bottom of the tank.','If it’s dry, check the breaker or the pilot. If there’s a puddle, shut the cold valve on top and keep things you like off the floor.'],
['Toilet rising','Lift lid','Take the lid off the tank.','Push the flapper down and the water stops. Then turn the little valve on the wall behind it. Now you can put the towels away.'],
['Sink is slow','Skip acid','Skip the drain cleaner.','It sits in the pipe, and then somebody has to open that pipe. Tell us how long it’s been slow and if any other drain is slow too.'],
['Not sure','Just call','Then just describe it.','Where you hear it, where it’s wet, and when it started. That’s enough to go on.']];
const tb=document.querySelector('.board tbody'),A=' ABCDEFGHIJKLMNOPQRSTUVWXYZ',n=document.querySelector('.now'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cells=(t,l)=>[...t.toUpperCase().padEnd(l)].map(c=>`<i>${c}</i>`).join('');
tb.innerHTML=D.map((d,i)=>`<tr class="row" data-i="${i}"><td><button type="button" aria-label="${d[0]}"><span class="fl" aria-hidden="true">${cells(d[0],14)}</span></button></td><td aria-label="${d[1]}"><span class="fl" aria-hidden="true">${cells(d[1],10)}</span></td></tr>`).join('');
function flip(r,wait){if(calm)return;r.querySelectorAll('.fl i').forEach((e,k)=>{const end=e.dataset.c||(e.dataset.c=e.textContent);let t=5+(k%14)*.7|0;clearInterval(e._t);setTimeout(()=>{e._t=setInterval(()=>{if(t--<=0){clearInterval(e._t);e.textContent=end}else e.textContent=A[Math.random()*27|0]},48)},wait)})}
function pick(i,f){[...tb.children].forEach((r,k)=>r.setAttribute('aria-current',k==i));n.querySelector('b').textContent=+i+1;n.querySelector('h2').textContent=D[i][2];n.querySelector('p').textContent=D[i][3];if(f)flip(tb.children[i],0)}
tb.onclick=e=>{const r=e.target.closest('.row');if(r)pick(r.dataset.i,1)};
pick(0);[...tb.children].forEach((r,i)=>flip(r,i*110));
