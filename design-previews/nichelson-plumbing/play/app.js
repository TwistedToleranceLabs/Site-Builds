const svg=document.querySelector('.phone'),dial=svg.querySelector('.dial'),nums=svg.querySelector('.nums'),holes=svg.querySelector('.holes'),I=[...document.querySelectorAll('.num i')],hint=document.querySelector('.hint'),want='4795355',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const A=n=>(-58-(n-1)*30)*Math.PI/180,abc=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','OPER'];let path='M200 28a172 172 0 1 0 .1 0z',at=0,busy=0;
for(let n=1;n<=10;n++){const a=A(n),x=200+128*Math.cos(a),y=200+128*Math.sin(a);path+=`M${x-24} ${y}a24 24 0 1 0 48 0a24 24 0 1 0-48 0z`;
 nums.innerHTML+=`<text x="${x}" y="${y+(abc[n-1]?15:11)}">${n%10}</text>`+(abc[n-1]?`<text x="${x}" y="${y-9}" font-size="11">${abc[n-1]}</text>`:'');
 holes.innerHTML+=`<circle class="hole" data-n="${n}" cx="${x}" cy="${y}" r="25" fill="transparent"/>`}
dial.querySelector('.plate').setAttribute('d',path);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const Q=[];async function turn(n){if(busy){if(Q.length<7)Q.push(n);return}busy=1;const deg=58+30*n;if(!calm){dial.style.transition=`transform ${.12+n*.045}s cubic-bezier(.4,0,.6,1)`;dial.style.transform=`rotate(${deg}deg)`;await wait(150+n*45);dial.style.transition=`transform ${.2+n*.09}s linear`;dial.style.transform='rotate(0)';await wait(210+n*90)}
 if(String(n%10)==want[at]){I[at++].className='d';hint.textContent=at==7?'It’s ringing. Well, tap the number and it will.':`Good. Now the ${want[at]}.`;if(at==7){await wait(5000);at=0;I.forEach(i=>i.className='')}}
 else{at=0;I.forEach(i=>i.className='');hint.textContent='Wrong number. Hang up and start with the 4.'}busy=0;if(Q.length)turn(Q.shift())}
holes.onclick=e=>{const n=e.target.dataset.n;if(n)turn(+n)};
