const T=[['Coffee maker',7.5],['Toaster',7],['Microwave',10],['Phone charger',.1],['Lamp',.1],['Space heater',12.5],['Hair dryer',13]];
const ul=document.querySelector('.things'),R=document.documentElement,num=document.querySelector('.sum b'),say=document.querySelector('.sum span'),re=document.querySelector('.re'),load=document.querySelector('.load'),sw=document.querySelector('.sw');
ul.innerHTML=T.map(t=>`<li><button type="button" aria-pressed="false">${t[0]}</button></li>`).join('');
const B=[...ul.querySelectorAll('button')];
function calc(){const on=T.filter((t,i)=>B[i].getAttribute('aria-pressed')=='true'),a=on.reduce((s,t)=>s+t[1],0),x=Math.round(a*10)/10,trip=x>15;
 num.innerHTML=x+'<small> amps</small>';R.classList.toggle('trip',trip);re.hidden=!trip;
 say.textContent=trip?'Click. Everything goes dark, and it’s always dinner time.':!on.length?'Plug something in.':x>12?'That’s about all it wants to carry. Try one more.':x<1?'Barely notices.':'No trouble yet.';
 sw.setAttribute('transform',trip?'rotate(24 66 129)':'');sw.style.stroke=trip?'#f3a08c':'';
 load.innerHTML=on.map((t,i)=>`<g transform="translate(${170+i*118},${i%2?168:60})"><path class="ch" d="M44 ${i%2?-38:34}V${i%2?-4:70}" style="stroke-width:3.5"/><text x="44" y="22" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="24" fill="${trip?'#f3a08c':'#f8e08e'}">${t[0].split(' ')[0]}${innerWidth>820?', '+t[1]:''}</text></g>`).slice(0,5).join('')}
B.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');calc()});
re.onclick=()=>{B.forEach(b=>b.setAttribute('aria-pressed',false));calc();say.textContent='Good as new. Now try fewer things.'};
B[0].click();
