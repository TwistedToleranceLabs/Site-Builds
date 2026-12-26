const site=document.getElementById('site'),run=document.querySelector('.run'),svg=run.querySelector('svg');
function lay(){
  const W=run.clientWidth,H=run.clientHeight,b=run.getBoundingClientRect(),m=W<=760;
  const v=document.querySelector('.valve button').getBoundingClientRect(),vx=v.left+v.width/2-b.left,vy=v.top+v.height/2-b.top;
  const stops=[...document.querySelectorAll('.stop')].map(s=>{const r=s.getBoundingClientRect();return{y:r.top-b.top,h:r.height}});
  const L=m?34:W*.5-W*.035,R=m?34:W*.5+W*.035;
  let d=`M${W+40} ${vy-0}H${vx}`;const f=[];
  const y0=stops[0].y+ (m?-14:10);
  d+=`V${y0}`;
  let x=vx;f.push([vx,y0]);
  stops.forEach((s,i)=>{const nx=m?34:(i%2?L:R),y=i?s.y:y0;if(nx!==x){if(i){d+=`V${y}`;f.push([x,y])}d+=`H${nx}`;f.push([nx,y]);x=nx}});
  d+=`V${H+4}`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
  const k=m?17:25;
  svg.querySelector('.fits').innerHTML=f.map(([a,c])=>`<rect class="fit" x="${a-k}" y="${c-k}" width="${2*k}" height="${2*k}" rx="${k*.55}"/><circle cx="${a}" cy="${c}" r="${k*.45}" fill="#b9652f"/>`).join('');
}
lay();addEventListener('resize',lay);document.fonts&&document.fonts.ready.then(lay);
const btn=document.querySelector('.valve button'),b=document.querySelector('.valve b'),s=document.querySelector('.valve span');
btn.onclick=()=>{const off=site.classList.toggle('off');btn.setAttribute('aria-pressed',off);
  b.textContent=off?'Good. That’s off.':'Got a leak right now?';
  s.innerHTML=off?'Now it can wait for a plumber. <a href="tel:+17705511111">Call&nbsp;Tom</a>.':'Turn this one first. Go on, it works.'};
