const L=document.querySelector('.line'),c=L.querySelector('canvas'),x=c.getContext('2d'),sw=document.querySelector('.sw'),range=document.querySelector('.range');let W,H,on=false,P=[],vis=true,last=0;
const puff=document.createElement('canvas');puff.width=puff.height=128;{const g=puff.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(252,253,253,.55)');r.addColorStop(.5,'rgba(240,243,243,.22)');r.addColorStop(1,'rgba(240,243,243,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
function size(){W=L.clientWidth;H=L.clientHeight;c.width=W;c.height=H}size();addEventListener('resize',size);
function emit(){const r=range.clientWidth,k=[.22,.5,.79][Math.random()*3|0];P.push({x:W/2+(k-.5)*r+(Math.random()-.5)*90,y:H-150,vx:(Math.random()-.5)*.5,vy:-1-Math.random()*.9,s:30+Math.random()*30,a:0,l:0})}
function step(n){for(let q=0;q<n;q++){if(P.length<(W<800?80:260)){emit();if(on||P.length<90)emit()}
 P=P.filter(p=>{p.l++;p.a=Math.min(1,p.a+.03);const mouth=290,hw=Math.min(560,W*.47);
 if(on){const dx=W/2-p.x,dy=mouth-p.y,near=Math.max(0,1-Math.abs(dy)/(H-300));p.vy+=(-4.6-p.vy)*.05;p.vx+=dx*.00045*(1+near*3);if(p.y<mouth+14)return false}
 else{p.vx+=(Math.random()-.5)*.09;if(p.y<mouth+110){p.vy*=.95;p.vx+=(p.x<W/2?-.035:.035)}p.s+=.28;if(p.l>620)p.a-=.05}
 p.x+=p.vx;p.y+=p.vy;return p.a>0&&p.x>-200&&p.x<W+200})}}
function draw(){x.clearRect(0,0,W,H);for(const p of P){x.globalAlpha=Math.max(0,Math.min(1,p.a))*(W<800?.6:1);x.drawImage(puff,p.x-p.s,p.y-p.s,p.s*2,p.s*2)}x.globalAlpha=1}
function loop(t){if(vis){step(1);draw()}requestAnimationFrame(loop)}
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(L);
sw.onclick=()=>{on=!on;sw.setAttribute('aria-pressed',on);sw.querySelector('span').textContent=on?'That’s better':'Turn on the hood';if(calm){P=on?[]:P;if(!on)step(340);draw()}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;step(340);draw();if(!calm)requestAnimationFrame(loop);
