(()=>{'use strict';
const root=document.documentElement,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
// ---------- the request form works in both versions of the page ----------
const form=$('form'),done=$('.done');
const wrong=(id,t)=>{const i=$('#'+id);$('#e-'+id).textContent=t;t?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid');return t?i:null};
form.addEventListener('submit',e=>{e.preventDefault();done.textContent='';const v=$('#how').value.trim();
 const a=wrong('who',$('#who').value.trim()?'':'Craig will want to know who’s asking.'),b=wrong('how',/@.+\..+|(\d\D*){10}/.test(v)?'':'A ten-digit phone number or an email, please.');
 if(a||b){(a||b).focus();return}
 done.innerHTML='This is a design preview, so nothing was sent. To reach Craig now, call <a href="tel:+14043528420">404-352-8420</a>.';done.scrollIntoView({block:'nearest'})});
form.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid'))wrong(e.target.id,'')});
$$('.back',form).forEach(b=>root.classList.contains('js')||(b.hidden=true));
const plain=()=>{root.className='';$$('.back',form).forEach(b=>b.hidden=true);const p=$('.plain');p.textContent='See the ceiling';p.href='index.html'};
if(!root.classList.contains('js')){const p=$('.plain');p.textContent='See the ceiling';p.href='index.html';return}

const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){plain();return}
const calm=matchMedia('(prefers-reduced-motion:reduce)');
// ---------- the room, in inches. ZW is the far wall; a phone gets a shallower, narrower room.
// x right, y up from the ceiling face, z away from you ----------
const G=24,EYE=56,Z0=-72,LX=120,LZ=120,LX0=60,LZ0=120;
const LIT=(m,n)=>!((m===-2&&n===0)||(m===2&&n===0)||(m===-1&&n===2));
const SPAN={framing:24,insulation:24,drywall:24,acoustical:48,specialty:48,demolition:48},KEYS=Object.keys(SPAN);
// which tile is which: [column,row], and for the 4 ft openings which way the other three lie
const WIDE={framing:[-2,1],insulation:[0,1],drywall:[-1,2],acoustical:[1,2,-1,1],specialty:[-2,3,1,1],demolition:[0,3,1,-1]};
const TALL={framing:[-1,1],insulation:[0,1],drywall:[-1,2],acoustical:[0,2,-1,1],specialty:[-1,3,1,1],demolition:[0,3,-1,1]};

let W=0,H=0,DPR=1,wide=true,map=WIDE,ZW=0,XR=0,tex=null,room=null;
const common=`#version 300 es
precision highp float;
const float G=24.;uniform sampler2D uCeil;uniform vec4 uRoom;uniform vec4 uL;uniform vec4 uQ;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 show(float l,vec2 fc){l=clamp(l,0.,1.);vec3 c=pow(vec3(l),vec3(1./2.2));c*=mix(vec3(.945,.975,1.012),vec3(1.),smoothstep(.45,.95,l));return c+(hash(fc)-.5)/255.;}
// exact share of a pixel covered by the repeating strips |x mod 24| < h
float pw(float x,float h){float t=x/G;return floor(t)*2.*h+min(fract(t)*G,2.*h);}
float strips(float x,float w,float h){w=max(w,1e-3);return clamp((pw(x+h+w*.5,h)-pw(x+h-w*.5,h))/w,0.,1.);}
float slab(float d,float h,float w){return clamp((h-d)/max(w,1e-3)+.5,0.,1.);}
float lit(vec2 i){return ((i.x==-2.&&i.y==0.)||(i.x==2.&&i.y==0.)||(i.x==-1.&&i.y==2.))?0.:1.;}
// luminance of the ceiling seen from the room at plan point p
float ceilingAt(vec2 p,vec2 w,bool tees){
 float e=texture(uCeil,vec2((p.x+uRoom.x)/(2.*uRoom.x),(p.y-uRoom.y)/(uRoom.z-uRoom.y))).r;
 vec2 q=abs(p-G*floor(p/G+.5));float mw=max(w.x,w.y);
 float near=1.-smoothstep(.12,.9,mw);
 float tile=e*(.985+.03*hash(floor(p/G)));
 // mineral fibre: fine pinholes and a few short fissures, gone once a pixel is wider than they are
 if(near>0.){float a=noise(p*9.1),b=noise(p*vec2(2.6,4.3)+7.),s=noise(p*.9+30.);
  float pin=smoothstep(.74,.84,a),fis=smoothstep(.80,.86,b)*smoothstep(.4,.7,s);tile*=1.-near*(.07*pin+.085*fis-.010);}
 // the tile lies on the flange: a hairline of shadow along each side of it
 if(tees){float h=.47;
  // next to a 4 ft opening the ceiling is one large panel, so the words have a clear place to sit
  vec2 pq=abs(p-uQ.xy);float in4=uQ.w*step(max(pq.x,pq.y),uQ.z-h),sX=1.-in4*step(pq.x,3.),sZ=1.-in4*step(pq.y,3.);float cx=strips(p.x,w.x,h)*sX,cz=strips(p.y,w.y,h)*sZ;
  tile=mix(tile,tile/(.985+.03*hash(floor(p/G))),in4);
  // no cross tee through the middle of a light
  vec2 li=vec2(floor((p.x-uL.x)/uL.z+.5),floor((p.y-uL.y)/uL.w+.5)),lc=vec2(uL.x+li.x*uL.z,uL.y+li.y*uL.w),d=abs(p-lc);
  float inside=slab(d.x,11.53,w.x)*slab(d.y,23.53,w.y);
  float sx=strips(p.x,w.x,h+.17)*sX-cx,sz=strips(p.y,w.y,h+.17)*sZ-cz;
  tile*=1.-.34*clamp(sx+sz,0.,1.)-.07*near*sX*sZ*exp(-max(min(q.x,q.y)-.47,0.)/.9);
  float tee=1.-(1.-cx)*(1.-cz);float c=mix(tile,min(e*1.13,1.),tee);
  float on=lit(li);
  float bez=slab(d.x,10.7,w.x)*slab(d.y,22.7,w.y);
  float fall=.5+.5*smoothstep(0.,2.4,min(10.7-d.x,22.7-d.y));
  float lens=on>.5?mix(.93,1.,fall):e*.80*(.97+.03*fall);
  float fr=on>.5?min(1.,e*1.2):e*.95;
  c=mix(c,mix(fr,lens,bez),inside);
  // light spilling off the lens on to what is next to it
  if(on>.5){vec2 o=max(d-vec2(11.,23.),0.);c+=(1.-inside)*.10*exp(-length(o)/7.)*(1.-c);}
  // a wall angle where the ceiling meets the wall
  float wa=clamp((p.y-(uRoom.z-.94))/max(w.y,1e-3)+.5,0.,1.);c=mix(c,min(e*1.1,1.),wa);
  return c;}
 return tile;}
`;
const VS_CAM=`#version 300 es
precision highp float;uniform vec3 uCam;uniform vec4 uP;uniform vec2 uT;uniform vec2 uS;
vec4 cam(vec3 w){vec3 d=w-uCam;float c=uT.x,s=uT.y;float z=d.y*s+d.z*c,y=d.y*c-d.z*s;
 float X=uP.y*z+uP.x*d.x,Y=uP.z*z-uP.x*y;return vec4(2.*X/uS.x-z,z-2.*Y/uS.y,z*1.004-5.01,z);}
`;
const P={
 room:[VS_CAM+`in vec3 a;out vec3 p;void main(){p=a;gl_Position=cam(a);}`,
 common+`in vec3 p;out vec4 o;uniform int uK;uniform sampler2D uWall;uniform vec4 uH[8];uniform int uN;uniform float uKeep[8];
 void main(){float l;
 if(uK==0){vec2 w=fwidth(p.xz);
  for(int i=0;i<uN;i++){vec2 d=abs(p.xz-uH[i].xy);float h=uH[i].z;if(max(d.x,d.y)<h-.47){vec2 q=abs(p.xz-G*floor(p.xz/G+.5));if(uKeep[i]<.5||min(q.x,q.y)>.47)discard;}}
  l=ceilingAt(p.xz,w,true);}
 else if(uK==1){float t=texture(uWall,vec2((p.x+uRoom.x)/(2.*uRoom.x),-p.y/120.)).r;l=t;
  float w=fwidth(p.y);l*=1.-.30*exp(p.y/1.3)*slab(-p.y,6.,w);
  float ang=slab(-p.y,.94,w);l=mix(l,min(t*1.1,1.),ang);}
 else l=.40;
 o=vec4(show(l,gl_FragCoord.xy),1.);}`],
 body:[VS_CAM+`in vec3 a;uniform mat4 uM;uniform vec3 uD;uniform vec2 uC;out vec2 p;out vec3 n;out float up;
 void main(){vec3 q=a*uD;p=uC+q.xz;up=a.y;vec4 w=uM*vec4(q,1.);n=a;gl_Position=cam(w.xyz);}`,
 common+`in vec2 p;in vec3 n;in float up;out vec4 o;uniform float uF,uTee;uniform vec3 uD;
 void main(){float l;if(uF<.5)l=uTee>.5?.93:ceilingAt(p,fwidth(p),false);else l=uTee>.5?.3:.20+.25*(1.-up);
 o=vec4(show(l,gl_FragCoord.xy),1.);}`],
 plenum:[VS_CAM+`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;layout(location=2)in float m;layout(location=3)in float e;uniform vec4 uO;centroid out vec3 p,q,n;flat out int k;centroid out float E;
 void main(){p=a/128.;n=nn;k=int(m+.5);E=e*e;q=uO.w<.5?p:vec3(-p.z,p.y,p.x);gl_Position=cam(q+vec3(uO.x,0,uO.y));}`,
 common+`centroid in vec3 p,q,n;flat in int k;centroid in float E;out vec4 o;uniform vec4 uO;uniform vec3 uCam;uniform float uHalf;
 vec3 loc(vec3 v){return uO.w<.5?v:vec3(v.z,v.y,-v.x);}
 // how much of the bright room a shiny surface sees through the opening
 float mirror(vec3 N,vec3 V,float r){vec3 R=reflect(-V,N);if(R.y>-.02)return 0.;float t=-p.y/R.y;vec2 h=abs(p.xz+R.xz*t);float s=r*t+1.;return smoothstep(uHalf+s,uHalf-s,h.x)*smoothstep(uHalf+s,uHalf-s,h.y);}
 void main(){if(p.y<.05)discard;vec3 N=normalize(n);vec3 V=normalize(loc(uCam-vec3(uO.x,0,uO.y))-p);if(dot(N,V)<0.&&(k==5||k==6||k==2))N=-N;
 float L=pow(max(E,0.),.86)*uO.z;vec3 c;float w=max(length(fwidth(p)),1e-3);
 if(k==0||k==10||k==1||k==9){ // galvanized steel, deck, black pipe
  vec2 uv=abs(N.x)>.5?p.zy:abs(N.y)>.5?p.xz:p.xy;float sp=noise(uv*vec2(1.6,1.1))*.6+noise(uv*3.7+9.)*.4;float fade=1.-smoothstep(.2,.9,w);
  float a=k==1?.36:k==9?.17:.50;c=vec3(.93,.97,1.02)*a*L*(1.+fade*(sp-.5)*(k==9?.1:.30));
  float r=k==1?.55:k==9?.35:.28;float s=mirror(N,V,r)*(k==9?.20:k==1?.13:.34);c+=s*vec3(.96,.98,1.)*(.35+min(L,1.)*.9)*(1.+fade*(sp-.5)*.5);}
 else if(k==2){float f=noise(p.zy*vec2(1.3,.8))*.5+noise(p.zy*vec2(4.5,2.4))*.3+noise(p.zy*vec2(11.,6.)+3.)*.2;
  c=vec3(1.,.90,.66)*L*(.72+.6*f);}
 else if(k==3){c=vec3(.80,.81,.80)*L; // grey face paper
  if(p.x>-30.2){float fade=1.-smoothstep(.15,.8,w);
   // sheets hung sideways: one long joint, one coat over the tape, as far as both sheets go
   float j=abs(p.y-34.);float edge=2.6+.4*noise(vec2(p.z*.6,3.));float mud=(1.-smoothstep(edge-.25,edge+.25,j))*(1.-smoothstep(3.1,3.5,p.z+.6*noise(vec2(p.y*1.5,1.))));
   float st=abs(mod(p.z-3.8+8.,16.)-8.);float y=abs(mod(p.y-4.+6.,12.)-6.);
   float dy=length(vec2(st*.8,y));float spot=(1.-smoothstep(.75,1.05,dy+.25*noise(p.zy*2.)));
   float k2=max(mud,spot);float str=noise(vec2(p.y*9.,p.z*.35));
   c=mix(c,vec3(.965,.965,.95)*L*(.96+.07*str),k2*.9);
   c*=1.-.10*(1.-smoothstep(.0,.18,abs(j-.98)))*mud*fade;c*=1.+.03*(noise(p.zy*7.)-.5)*fade;}
  else c*=.75;}
 else if(k==4){c=vec3(.97,.985,1.)*L*.95;}
 else if(k==5){c=vec3(.80,.84,.88)*(L*.75+.05)+mirror(N,V,.5)*.35;}
 else if(k==6){float f=noise(p.zy*vec2(2.5,2.5))*.5+noise(p.zy*7.)*.5;c=vec3(.115,.235,.70)*(L*.92+.03)*(.90+.2*f);c+=vec3(.05,.07,.12)*L*pow(1.-abs(dot(N,V)),3.);}
 else if(k==7){c=vec3(.40,.43,.47)*L;c+=mirror(N,V,.5)*.08;}
 else c=vec3(.95,.95,.92)*L*(.94+.1*noise(p.yz*6.));
 c=1.-exp(-c*1.25);c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c+(hash(gl_FragCoord.xy)-.5)/255.,1.);}`]};
const prog={};
for(const k in P){const p=gl.createProgram();P[k].forEach((s,i)=>{const h=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(k,gl.getShaderInfoLog(h));gl.attachShader(p,h)});
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){plain();return}const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}prog[k]={p,u}}

// ---------- light: every lamp on the floor and walls, then the floor back up to the ceiling ----------
function light(){const lamps=[],A=24*24,fx=wide?46:24,fz=16;for(let m=-9;m<=8;m++)for(let n=-1;n<=3;n++){const x=LX0+m*LX,z=LZ0+n*LZ;if(LIT(m,n)&&z<ZW-20&&Math.abs(x)<XR)for(const o of[-12,12])lamps.push([x,z+o])}
 const dx=2*XR/fx,dz=(ZW-Z0)/fz,F=[];
 for(let j=0;j<fz;j++)for(let i=0;i<fx;i++){const x=-XR+(i+.5)*dx,z=Z0+(j+.5)*dz;let e=0;for(const l of lamps){const r=(x-l[0])**2+(z-l[1])**2+14400;e+=14400/(r*r)}F.push([x,z,e*A/Math.PI])}
 const av=F.reduce((a,f)=>a+f[2],0)/F.length,make=(w,h,fn)=>{const d=new Float32Array(w*h*4);let i=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){d[i]=fn(x/(w-1),y/(h-1));i+=4}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.FLOAT,d);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
 const dA=dx*dz;
 const ceil=make(wide?90:36,24,(u,v)=>{const x=-XR+u*2*XR,z=Z0+v*(ZW-Z0);let e=0;for(const f of F){const r=(x-f[0])**2+(z-f[1])**2+14400;e+=f[2]*14400/(r*r)}e*=dA/Math.PI;return .25+(e/av)*.67+.05*Math.exp(-(ZW-z)/60)});
 const wall=make(wide?160:56,20,(u,v)=>{const x=-XR+u*2*XR,y=-v*120;let e=0,b=0;for(const l of lamps){const a=ZW-l[1],r=(x-l[0])**2+a*a+y*y;e+=a*-y/(r*r)}for(const f of F){const a=ZW-f[1],h=y+120,r=(x-f[0])**2+a*a+h*h;b+=f[2]*a*h/(r*r)}
  return .50+(e*A/Math.PI)/av*.42+(b*dA/Math.PI)/av*.30});
 return{ceil,wall}}
// ---------- meshes ----------
const mesh=(pr,d)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);const l=gl.getAttribLocation(prog[pr].p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);return{v,n:d.length/3}};
const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d];
const build=()=>{if(tex)for(const k in tex)gl.deleteTexture(tex[k]);ZW=G*(wide?13:11)+15;XR=wide?1080:440;tex=light();room={ceil:mesh('room',quad([-XR,0,Z0],[XR,0,Z0],[XR,0,ZW],[-XR,0,ZW])),wall:mesh('room',quad([-XR,0,ZW],[XR,0,ZW],[XR,-600,ZW],[-XR,-600,ZW]))}};
const h=.5,cube=mesh('body',[...quad([-h,0,-h],[h,0,-h],[h,0,h],[-h,0,h]),...quad([-h,0,-h],[-h,0,h],[-h,1,h],[-h,1,-h]),...quad([h,0,-h],[h,0,h],[h,1,h],[h,1,-h]),...quad([-h,0,-h],[h,0,-h],[h,1,-h],[-h,1,-h]),...quad([-h,0,h],[h,0,h],[h,1,h],[-h,1,h])]);
const scenes={};
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function scene(k){if(scenes[k])return scenes[k];const d=window.PLENUM&&PLENUM[k];if(!d)return null;const v=gl.createVertexArray();gl.bindVertexArray(v);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bytes(d.v),gl.STATIC_DRAW);const i=bytes(d.i);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
 [[0,3,gl.SHORT,false,0],[1,3,gl.BYTE,true,6],[2,1,gl.UNSIGNED_BYTE,false,9],[3,1,gl.UNSIGNED_SHORT,true,10]].forEach(([l,n,t,m,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,m,12,o)});gl.bindVertexArray(null);d.v=d.i='';return scenes[k]={v,n:i.length/2}}
// ---------- cameras ----------

const D2R=Math.PI/180;
const homeCam=()=>{const yw=H-$('.wall').offsetHeight; // height of the wall that shows
 // wide: stand well back, so the far tiles stay big; step in only where the window is too narrow for the near row
 const at=cz=>{const th=(wide?34:39)*D2R,zt=wide?24.6:23,ft=Math.atan2(EYE,zt-cz),fw=Math.atan2(EYE,ZW-cz),a=Math.tan(ft-th),b=Math.tan(fw-th),f=yw/(a-b);return{x:0,y:-EYE,z:cz,th,f,px:W/2,py:f*a}};
 let c=at(wide?-40:-6);while(wide&&c.z<-7&&48*c.f/(EYE*Math.sin(c.th)+(24.6-c.z)*Math.cos(c.th))>W/2-6)c=at(c.z+3);return c};
const place=k=>{const[c,r,dc=0,dr=0]=map[k],s=SPAN[k];return s===24?{x:(c+.5)*G,z:(r+.5)*G,s}:{x:(c+(dc>0?1:0))*G,z:(r+(dr>0?1:0))*G,s}};
const hole=()=>{const r=$('.gauge').getBoundingClientRect(),o=$('#room').getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top,t:r.width}};
const openCam=k=>{const g=hole(),p=place(k),D=1.5*p.s,s=g.t/p.s,ox=g.x+g.t/2,oy=g.y+g.t/2,px=wide?ox+.80*g.t:ox,py=wide?oy+.06*g.t:oy+.84*g.t;return{x:p.x+(px-ox)/s,y:-D,z:p.z+(py-oy)/s,th:Math.PI/2,f:s*D,px,py}};
const lampCam=()=>{const s=Math.max(W/20.6,H/44.6),D=34;return{x:LX0,y:-D,z:LZ0,th:Math.PI/2,f:s*D,px:W/2,py:H/2}};
const camFor=s=>s==='home'?homeCam():s==='drawings'?lampCam():openCam(s);
// ---------- state ----------
let state='home',cam,from,to,t0=0,dur=0,sway=[0,0],swayTo=[0,0],raf=0,last=0;
const lift={},goal={},rate={};KEYS.forEach(k=>lift[k]=goal[k]=0);
let shown=null,wait=0; // the one opening whose inside is drawn
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,sm=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
const mix=(a,b,t)=>{const o={};for(const k in a)o[k]=a[k]+(b[k]-a[k])*t;return o};
// one tile: pushed up off the grid, one edge first, then slid over the tees and let down on its neighbour
const PEEK=.13;
function pose(t){return{up:2.9*sm(0,.26,t)-1.05*sm(.86,1,t),tilt:.085*sm(.02,.18,t)-.085*sm(.22,.5,t),go:Math.pow(sm(.24,.94,t),1.0)}}
// the four modules of a 4 ft opening, the labelled one first. The grid keeps one tile in, to show what goes where
function cells(k){const p=place(k),m=[(map[k][0]+.5)*G,(map[k][1]+.5)*G];return[[-12,12,-25.2],[12,12,25.2],[-12,-12,-25.2],[12,-12,25.2]].filter((c,i)=>k!=='acoustical'||i!==1).map(([x,z,g])=>({x:p.x+(wide?x:-z),z:p.z+(wide?z:x),g})).sort((a,b)=>(b.x===m[0]&&b.z===m[1])-(a.x===m[0]&&a.z===m[1]))}
function bodies(k){const p=place(k),a=lift[k],L=[];
 if(p.s===24){const q=pose(a);L.push({c:[p.x,p.z],o:[0,0],q,d:23.75,D:23.75,h:.625});return L}
 cells(k).forEach((c,i)=>{const q=pose(i?Math.min(1,Math.max(0,a*1.4-.12-i*.09)):a);q.go*=c.g/22.4;L.push({c:[c.x,c.z],q,d:23.75,D:23.75,h:.625})});
 if(k!=='acoustical'){const t=sm(.5,1,a),q={up:4.4*sm(.46,.62,a)+t*2,tilt:0,go:t*56/22.4};L.push({c:[p.x,p.z],q,d:.94,D:47,h:.3,tee:1},{c:[p.x,p.z],q,d:47,D:.94,h:.3,tee:1})}
 return L}
function matrix(b){const g=b.q.go*22.4,s=Math.sin(b.q.tilt),c=Math.cos(b.q.tilt),r=11.9;
 // tilt about the edge that stays down, along the slide
 if(wide){const pv=-r;return[c,s,0,0,-s,c,0,0,0,0,1,0,b.c[0]+g+(pv-pv*c),b.q.up+.03-pv*s,b.c[1],1]}
 return[1,0,0,0,0,c,-s,0,0,s,c,0,b.c[0],b.q.up+.03+r*s,b.c[1]+g+(-r+r*c),1]}
function setCam(p){const u=p.u;gl.useProgram(p.p);gl.uniform3f(u.uCam,V.x,V.y,V.z);gl.uniform4f(u.uP,V.f,V.px,V.py,0);gl.uniform2f(u.uT,Math.cos(V.th),Math.sin(V.th));gl.uniform2f(u.uS,W,H);if(u.uRoom)gl.uniform4f(u.uRoom,XR,Z0,ZW,0);if(u.uL)gl.uniform4f(u.uL,LX0,LZ0,LX,LZ);if(u.uCeil)gl.uniform1i(u.uCeil,0);if(u.uWall)gl.uniform1i(u.uWall,1);return u}
let V;
function draw(){V=cam;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.09,.10,.12,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.ceil);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.wall);
 const open=KEYS.filter(k=>lift[k]>0);let u=setCam(prog.room);const H4=[],K=[];
 for(const k of open){const p=place(k);if(p.s===24||lift[k]<=PEEK+.001){const[c,r]=map[k];H4.push((c+.5)*G,(r+.5)*G,12,0);K.push(1)}
  else if(k==='acoustical')for(const c of cells(k)){H4.push(c.x,c.z,12,0);K.push(1)}
  else{H4.push(p.x,p.z,24,0);K.push(0)}}
 {const k=open.find(k=>SPAN[k]===48&&k===state&&lift[k]>PEEK);if(k){const p=place(k);gl.uniform4f(u.uQ,p.x+(wide?48:0),p.z+(wide?0:48),24,sm(.15,.6,lift[k]))}else gl.uniform4f(u.uQ,0,0,0,0)}
 gl.uniform1i(u.uN,K.length);if(K.length){gl.uniform4fv(u.uH,H4);gl.uniform1fv(u.uKeep,K)}
 for(const[i,k]of['ceil','wall'].entries()){gl.uniform1i(u.uK,i);gl.bindVertexArray(room[k].v);gl.drawArrays(gl.TRIANGLES,0,room[k].n)}
 if(open.length){u=setCam(prog.body);gl.bindVertexArray(cube.v);for(const k of open)for(const b of(lift[k]<=PEEK+.001?[{c:[(map[k][0]+.5)*G,(map[k][1]+.5)*G],q:pose(lift[k]),d:23.75,D:23.75,h:.625}]:bodies(k))){gl.uniformMatrix4fv(u.uM,false,matrix(b));gl.uniform3f(u.uD,b.d,b.h,b.D);gl.uniform2f(u.uC,b.c[0],b.c[1]);gl.uniform1f(u.uTee,b.tee?1:0);gl.uniform1f(u.uF,0);gl.drawArrays(gl.TRIANGLES,0,6);gl.uniform1f(u.uF,1);gl.drawArrays(gl.TRIANGLES,6,24)}}
 const k=shown&&lift[shown]>0?shown:null,s=k&&scene(k);if(s){const p=place(k);u=setCam(prog.plenum);gl.uniform4f(u.uO,p.x,p.z,p.s===24?17.:7.6,wide?0:1);gl.uniform1f(u.uHalf,p.s/2-.5);gl.bindVertexArray(s.v);gl.drawElements(gl.TRIANGLES,s.n,gl.UNSIGNED_SHORT,0)}
 gl.bindVertexArray(null)}
// each label is a real link laid on its tile by the same camera
const E=10,links=$$('.tiles a');
function labels(){const c=Math.cos(cam.th),s=Math.sin(cam.th),see=(x,y,z)=>{const w=y*s+z*c,v=y*c-z*s;return[cam.px*w+cam.f*x,cam.py*w-cam.f*v,w]};
 for(const a of links){const k=a.dataset.k,[i,r]=map[k],m=matrix({c:[(i+.5)*G,(r+.5)*G],q:pose(Math.min(lift[k],PEEK))}),o=-11.4;
  const p=see(m[12]+o*(m[0]+m[8])-cam.x,m[13]-.03+o*(m[1]+m[9])-cam.y,m[14]+o*(m[2]+m[10])-cam.z),u=see(m[0]/E,m[1]/E,m[2]/E),v=see(m[8]/E,m[9]/E,m[10]/E);
  a.style.transform=`matrix3d(${[u[0],u[1],0,u[2], v[0],v[1],0,v[2], 0,0,1,0, p[0],p[1],0,p[2]].map(n=>(n/p[2]).toFixed(7)).join()})`}}
function frame(now){raf=0;const dt=Math.min(50,now-last||16);last=now;let busy=false;
 if(dur){const t=Math.min(1,(now-t0)/dur);cam=mix(from,to,ease(t));if(t<1)busy=true;else{dur=0;cam=to;root.classList.remove('moving')}}
 for(const k of KEYS)if(lift[k]!==goal[k]&&now>=wait*(k===state)){const r=dt/(rate[k]||1250);lift[k]=lift[k]<goal[k]?Math.min(goal[k],lift[k]+r):Math.max(goal[k],lift[k]-r*1.7);busy=true}else if(lift[k]!==goal[k])busy=true;
 const d=[swayTo[0]-sway[0],swayTo[1]-sway[1]];if(Math.abs(d[0])+Math.abs(d[1])>.01){const q=1-Math.exp(-dt/160);sway[0]+=d[0]*q;sway[1]+=d[1]*q;busy=true}
 const base=cam;if(sway[0]||sway[1]){const g=state==='home'?1:state==='drawings'?0:.35;cam={...cam,x:cam.x+sway[0]*g,px:cam.px+sway[0]*g*cam.f*0,z:cam.z+sway[1]*g}}
 draw();if(state==='home'||dur)labels();cam=base;if(!cv.classList.contains('on'))cv.classList.add('on');if(busy)kick();else last=0}
const kick=()=>{raf||(raf=requestAnimationFrame(frame))};
function size(){root.classList.toggle('tall',innerWidth/innerHeight<.9);const r=$('#room').getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);const ow=wide;wide=!root.classList.contains('tall');map=wide?WIDE:TALL;if(!room||ow!==wide)build();DPR=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 dur=0;root.classList.remove('moving');cam=to=camFor(state);kick()}
const arts=$$('article');
function go(s,quiet){const was=state;if(s===was&&!quiet)return;state=s;root.dataset.at=s==='home'?'home':s==='drawings'?'form':'tile';
 arts.forEach(a=>a.classList.toggle('open',a.id===s));KEYS.forEach(k=>{goal[k]=k===s?1:0;rate[k]=k===s?(SPAN[k]===48?1900:1300):900});
 if(SPAN[s]){const n=KEYS[(KEYS.indexOf(s)+1)%6],x=$('.next');x.href='#'+n;x.textContent='Next: '+{framing:'Framing',insulation:'Insulation',drywall:'Drywall',acoustical:'Acoustical',specialty:'Specialty',demolition:'Demolition'}[n]}
 to=camFor(s);from={...cam};const still=calm.matches||quiet===2;
 if(still){dur=0;cam=to;KEYS.forEach(k=>lift[k]=goal[k]);if(SPAN[s])shown=s;root.classList.remove('moving')}
 else{dur=was==='home'||s==='home'?1350:1500;t0=performance.now();root.classList.add('moving');
  if(SPAN[s]){const d=was==='home'?420:620;wait=t0+d;clearTimeout(go.t);go.t=setTimeout(()=>{shown=s;kick()},was==='home'?0:d)}else wait=0}
 if(quiet!==2){const f=s==='home'?(SPAN[was]?$('.tiles [data-k='+was+']'):$('.send')):s==='drawings'?$('#dh'):$('#'+s+' h2');setTimeout(()=>f.focus({preventScroll:true}),still?0:60)}
 kick()}
const read=()=>{const k=location.hash.slice(1);return SPAN[k]||k==='drawings'?k:'home'};
addEventListener('hashchange',()=>{if(root.classList.contains('js'))go(read())});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip'))return;e.preventDefault();if(a.classList.contains('send')&&SPAN[state]){const c=$('input[value='+state+']');c.checked=true}if(location.hash!==a.hash)history.pushState(null,'',a.hash);go(read())});
addEventListener('popstate',()=>go(read()));
const home=()=>{if(state==='home')return;history.pushState(null,'',location.pathname+location.search);go('home')};
$$('.back').forEach(b=>b.addEventListener('click',home));
addEventListener('keydown',e=>{if(e.key==='Escape')home();else if(SPAN[state]&&(e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();const i=(KEYS.indexOf(state)+(e.key==='ArrowRight'?1:5))%6;history.pushState(null,'','#'+KEYS[i]);go(KEYS[i])}});
// a tile you point at rises off the grid
links.forEach(a=>{const k=a.dataset.k,on=()=>{if(state!=='home'||dur)return;KEYS.forEach(j=>goal[j]=0);goal[k]=PEEK;rate[k]=calm.matches?1:1500;if(!KEYS.some(j=>j!==k&&lift[j]>0)||1)shown=k;kick()},off=()=>{if(state==='home'){goal[k]=0;rate[k]=1500;kick()}};
 a.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&on());a.addEventListener('pointerleave',off);a.addEventListener('focus',()=>a.matches(':focus-visible')&&on());a.addEventListener('blur',off)});
if(matchMedia('(hover:hover) and (pointer:fine)').matches)addEventListener('pointermove',e=>{if(calm.matches)return;swayTo=[(e.clientX/innerWidth-.5)*7,(e.clientY/innerHeight-.5)*-3];kick()},{passive:true});
let rs;addEventListener('resize',()=>{cancelAnimationFrame(rs);rs=requestAnimationFrame(size)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();plain()});
$('.plain').addEventListener('click',e=>{e.preventDefault();location.href='?plain'});
state=read();size();if(state!=='home'){const s=state;state='home';go(s,2)}else root.dataset.at='home';
const more=()=>{const s=document.createElement('script');s.src='plenum.js';s.onload=kick;document.body.append(s)};
document.readyState==='complete'?more():addEventListener('load',more);
document.fonts&&document.fonts.ready.then(size);
// once, on arrival: the six loose tiles give themselves away
if(state==='home'&&!calm.matches)KEYS.forEach((k,i)=>{setTimeout(()=>{if(state==='home'&&!goal[k]){goal[k]=PEEK;rate[k]=1700;kick()}},1100+i*140);setTimeout(()=>{if(state==='home'&&!links.some(a=>a.dataset.k===k&&a.matches(':hover,:focus-visible'))){goal[k]=0;kick()}},1480+i*140)});
window.__room={go,size,get cam(){return cam},get busy(){return !!raf}};
})();
