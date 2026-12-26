(()=>{const $=(s,r=document)=>[...r.querySelectorAll(s)],t=$('.top')[0],m=$('.menu')[0];
if(m){m.onclick=()=>{const o=t.classList.toggle('open');m.setAttribute('aria-expanded',o);m.textContent=o?'Close':'Menu'};$('nav a',t).forEach(a=>a.addEventListener('click',()=>t.classList.contains('open')&&m.click()))}
const io='IntersectionObserver'in window&&new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});$('.rv').forEach(e=>io?io.observe(e):e.classList.add('in'));
const hk=$('.hook')[0],pb=$('#play')[0];if(hk){const B=()=>$('main a,main button,main input,main [role=status],main p,main h1,main h2'),hit=()=>{const r=hk.getBoundingClientRect();return[...B()].some(e=>{const q=e.getBoundingClientRect();return q.width&&q.left<r.right+6&&q.right>r.left-6&&q.top<r.bottom+6&&q.bottom>r.top-6})},fit=()=>{if(scrollY>40){hk.classList.remove('wait');return}hk.classList.remove('l','wait');if(hit()){hk.classList.add('l');if(hit()){hk.classList.remove('l');hk.classList.add('wait')}}};fit();addEventListener('load',fit);document.fonts&&document.fonts.ready.then(fit);{const k=setInterval(fit,500);setTimeout(()=>clearInterval(k),7000)}addEventListener('resize',fit);addEventListener('scroll',fit,{passive:true})}if(hk&&pb&&io){new IntersectionObserver(e=>{hk.classList.toggle('off',e[0].isIntersecting||e[0].boundingClientRect.top<0)}).observe(pb)}
$('form.ask').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f),g={};for(const[k,v]of d)if(v)(g[k]=g[k]||[]).push(v);const b=Object.entries(g).map(([k,v])=>k+': '+v.join(', ')).join('\n');location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent(f.dataset.subject)+'&body='+encodeURIComponent('Hello,\n\n'+b+'\n\nThank you')}));
const L=$('[data-lb]');if(L.length){const D=document.createElement('dialog');D.className='lb';D.innerHTML='<button type="button">Close</button><img alt="">';document.body.append(D);const i=D.querySelector('img');D.onclick=()=>D.close();L.forEach(b=>b.onclick=()=>{const q=b.querySelector('img');i.src=b.dataset.lb||q.src;i.alt=q.alt;D.showModal()})}})();
(()=>{const c=document.querySelector('.pool'),g=c.getContext('webgl',{antialias:false});if(!g)return;const still=matchMedia('(prefers-reduced-motion:reduce)').matches,N=9;
const V='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',F=`precision highp float;uniform vec2 R;uniform float T;uniform vec3 D[${N}];
float hz=.74;vec2 pl(vec2 s){float y=max(hz-s.y,.002);float z=.32/y;return vec2((s.x-.5)*R.x/R.y*z*1.5,z);}
void main(){vec2 s=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 mo=vec2(.5,.865);vec3 col;
if(s.y>hz){float k=(s.y-hz)/(1.-hz);col=mix(vec3(.10,.22,.32),vec3(.022,.065,.11),pow(k,.6));}
else{vec2 p=pl(s);vec2 gr=vec2(0.);gr+=.016*vec2(cos(p.x*5.+T*.7+p.y*2.),cos(p.y*7.-T*.9+p.x));gr+=.012*vec2(cos(p.x*11.-T*1.1),cos(p.y*15.+T*1.3+p.x*3.));
for(int i=0;i<${N};i++){float t=T-D[i].z;if(t>0.&&t<7.){vec2 q=p-pl(D[i].xy);float d=length(q)+.0001;float fr=t*.42;float e=exp(-abs(d-fr*.72)*6.5)*exp(-t*.55)*smoothstep(fr,fr-.06,d);gr+=q/d*cos(d*46.-t*17.)*e*.42;}}
float fz=clamp(1.6/p.y,0.,1.);gr*=mix(.35,1.,fz);
float ry=hz+(hz-s.y)*.55+gr.y*.85;float rx=s.x+gr.x*.42;
vec3 sky=mix(vec3(.09,.20,.29),vec3(.014,.045,.08),clamp((ry-hz)/.32,0.,1.));
float dx=(rx-mo.x)*asp;float dy=(ry-mo.y);float gl=exp(-dx*dx*34.)*exp(-dy*dy*26.);
col=sky+vec3(1.,.86,.62)*gl*1.05+vec3(.35,.5,.6)*pow(clamp(gr.y*1.4+.1,0.,1.),2.)*.55;
col*=mix(.42,1.,smoothstep(.12,.7,s.y));}
vec2 m=vec2((s.x-mo.x)*asp,s.y-mo.y);float r=length(m);col+=vec3(1.,.9,.72)*(smoothstep(.043,.040,r)*.95+exp(-r*9.)*.17);
for(int i=0;i<${N};i++){float t=T-D[i].z;if(t<0.&&t>-.5){vec2 q=vec2((s.x-D[i].x)*asp,s.y-D[i].y-t*t*3.2);q.y*=.45;col+=vec3(.8,.92,1.)*smoothstep(.0055,.002,length(q));}}
col+=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)*.012;gl_FragColor=vec4(col,1.);}`;
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,V));g.attachShader(P,sh(g.FRAGMENT_SHADER,F));g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);
const U=n=>g.getUniformLocation(P,n),uR=U('R'),uT=U('T'),uD=U('D'),D=new Float32Array(N*3).fill(-99);let k=0,next=0,on=true;const drop=(x,y,t)=>{D.set([x,y,t],k*3);k=(k+1)%N};
const size=()=>{const q=Math.min(devicePixelRatio||1,1.5);c.width=c.clientWidth*q;c.height=c.clientHeight*q;g.viewport(0,0,c.width,c.height)};size();
const draw=T=>{g.uniform2f(uR,c.width,c.height);g.uniform1f(uT,T);g.uniform3fv(uD,D);g.drawArrays(g.TRIANGLES,0,3)};
if(still){drop(.5,.55,8.2);drop(.24,.45,8.9);drop(.8,.4,9.2);drop(.66,.63,10.3);draw(10);addEventListener('resize',()=>{size();draw(10)});return}
addEventListener('resize',size);new IntersectionObserver(e=>on=e[0].isIntersecting).observe(c);c.addEventListener('pointerdown',e=>{const b=c.getBoundingClientRect(),y=1-(e.clientY-b.top)/b.height;if(y<.7)drop((e.clientX-b.left)/b.width,y,performance.now()/1000+.3)});
drop(.5,.55,.8);next=2;(function f(n){const T=n/1000;if(on){if(T>next){drop(.12+Math.random()*.76,.2+Math.random()*.45,T+.5);next=T+1.1+Math.random()*1.3}draw(T)}requestAnimationFrame(f)})(performance.now())})();
