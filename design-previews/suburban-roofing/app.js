(()=>{const $=(s,r=document)=>[...r.querySelectorAll(s)],t=$('.top')[0],m=$('.menu')[0];
if(m){m.onclick=()=>{const o=t.classList.toggle('open');m.setAttribute('aria-expanded',o);m.textContent=o?'Close':'Menu'};$('nav a',t).forEach(a=>a.addEventListener('click',()=>t.classList.contains('open')&&m.click()))}
const io='IntersectionObserver'in window&&new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});$('.rv').forEach(e=>io?io.observe(e):e.classList.add('in'));
const hk=$('.hook')[0],pb=$('#play')[0];if(hk){const B=()=>$('main a,main button,main input,main [role=status],main p,main h1,main h2'),hit=()=>{const r=hk.getBoundingClientRect();return[...B()].some(e=>{const q=e.getBoundingClientRect();return q.width&&q.left<r.right+6&&q.right>r.left-6&&q.top<r.bottom+6&&q.bottom>r.top-6})},fit=()=>{if(scrollY>40){hk.classList.remove('wait');return}hk.classList.remove('l','wait');if(hit()){hk.classList.add('l');if(hit()){hk.classList.remove('l');hk.classList.add('wait')}}};fit();addEventListener('load',fit);document.fonts&&document.fonts.ready.then(fit);{const k=setInterval(fit,500);setTimeout(()=>clearInterval(k),7000)}addEventListener('resize',fit);addEventListener('scroll',fit,{passive:true})}if(hk&&pb&&io){new IntersectionObserver(e=>{hk.classList.toggle('off',e[0].isIntersecting||e[0].boundingClientRect.top<0)}).observe(pb)}
$('form.ask').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f),g={};for(const[k,v]of d)if(v)(g[k]=g[k]||[]).push(v);const b=Object.entries(g).map(([k,v])=>k+': '+v.join(', ')).join('\n');location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent(f.dataset.subject)+'&body='+encodeURIComponent('Hello,\n\n'+b+'\n\nThank you')}));
const L=$('[data-lb]');if(L.length){const D=document.createElement('dialog');D.className='lb';D.innerHTML='<button type="button">Close</button><img alt="">';document.body.append(D);const i=D.querySelector('img');D.onclick=()=>D.close();L.forEach(b=>b.onclick=()=>{const q=b.querySelector('img');i.src=b.dataset.lb||q.src;i.alt=q.alt;D.showModal()})}})();
(()=>{const c=document.querySelector('.hero canvas'),g=c.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});if(!g)return;
const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',F=`precision highp float;uniform vec2 r;uniform float t,d;uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fold(vec2 p){float a=0.;vec2 q=p+vec2(n(p*1.1+t*.10),n(p*1.3-t*.08))*.55;
a+=.55*n(vec2(q.x*1.3+q.y*.55-t*.16,q.y*.5));a+=.30*(1.-abs(2.*n(vec2(q.x*2.1-q.y*1.2,q.y*.9+t*.07))-1.));a+=.13*(1.-abs(2.*n(q*vec2(4.6,1.7)+vec2(t*.12,3.))-1.));a+=.05*n(q*9.);
float k=length(p-m);a+=.16*exp(-k*k*7.);return a;}
void main(){vec2 u=gl_FragCoord.xy/d;vec2 p=u/430.;float e=.011;float a=fold(p),bx=fold(p+vec2(e,0.)),by=fold(p+vec2(0.,e));
vec3 N=normalize(vec3((a-bx)/e*.5,(a-by)/e*.5,1.));vec3 L=normalize(vec3(-.55,.72,.62));float l=clamp(dot(N,L),0.,1.);
vec3 H=normalize(L+vec3(0.,0.,1.));float s=pow(clamp(dot(N,H),0.,1.),38.);
vec2 w=u/3.4+N.xy*2.;float wx=sin(w.x*3.14159),wy=sin(w.y*3.14159);float wv=.5+.5*wx*wy;
vec3 col=mix(vec3(.012,.09,.30),vec3(.10,.42,.88),l*1.05);col*=.90+.16*wv;col+=vec3(.75,.87,1.)*s*.27*(.75+.25*wv);col*=.80+.34*a;
vec2 R=r/d;float hem=min(min(u.x,R.x-u.x),min(u.y,R.y-u.y));float he=smoothstep(30.,31.,hem);col*=mix(1.13,1.,he);col*=1.-.38*exp(-pow((hem-31.)/2.,2.));
vec2 gr=vec2(16.,16.);float sp=(R.x-32.)/floor((R.x-32.)/190.);float sy=(R.y-32.)/floor((R.y-32.)/190.);
vec2 q=vec2(mod(u.x-gr.x+sp*.5,sp)-sp*.5,mod(u.y-gr.y+sy*.5,sy)-sy*.5);
if(hem<32.){float o=length(q);float ring=smoothstep(11.5,10.5,o)*smoothstep(5.,6.,o);float hole=smoothstep(6.,5.,o);float ry=atan(q.y,q.x);col=mix(col,vec3(.72,.74,.74)*(.72+.5*sin(ry-.8)),ring);col=mix(col,vec3(.03,.035,.04),hole);}
gl_FragColor=vec4(col,1.);}`;
const S=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.log(g.getShaderInfoLog(o));return o},P=g.createProgram();g.attachShader(P,S(g.VERTEX_SHADER,V));g.attachShader(P,S(g.FRAGMENT_SHADER,F));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
const U=k=>g.getUniformLocation(P,k),r=U('r'),t=U('t'),d=U('d'),m=U('m'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let mx=-9,my=-9,tx=-9,ty=-9,D=1,on=true;
function size(){D=Math.min(1.5,devicePixelRatio||1);c.width=c.clientWidth*D;c.height=c.clientHeight*D;g.viewport(0,0,c.width,c.height)}
function f(T){g.uniform2f(r,c.width,c.height);g.uniform1f(d,D);g.uniform1f(t,still?3:T/1000+3);mx+=(tx-mx)*.08;my+=(ty-my)*.08;g.uniform2f(m,mx,my);g.drawArrays(g.TRIANGLES,0,3);if(!still&&on)requestAnimationFrame(f)}
size();f(0);addEventListener('resize',()=>{size();if(still)f(0)});new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(f)}on=v}).observe(c);
c.parentNode.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();tx=(e.clientX-b.left)/430;ty=(b.bottom-e.clientY)/430;if(mx<-8){mx=tx;my=ty}})})()
