(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- what you can pick ---------- */
const SHIRTS={white:['White','#f3f3f1'],heather:['Heather gray','#b4b6ba'],charcoal:['Charcoal','#4a4d52'],black:['Black','#1b1c1f'],navy:['Navy','#1d2849'],
royal:['Royal blue','#2150b0'],sky:['Light blue','#93c1e1'],red:['Red','#bd182c'],maroon:['Maroon','#611628'],forest:['Forest green','#1f4d36'],
olive:['Olive','#77755a'],gold:['Gold','#f0b022'],orange:['Orange','#e8681e'],pink:['Pink','#f1a5bb'],purple:['Purple','#4d2f80']};
const INKS={white:['White','#fbfbf9'],black:['Black','#17181a'],stirling:['Dark red','#94162a'],red:['Red','#d3202f'],royal:['Royal blue','#2352b8'],navy:['Navy','#1a2546'],
sky:['Sky blue','#62b1df'],gold:['Gold','#fabd1f'],orange:['Orange','#f0701f'],green:['Green','#1f7546'],pink:['Hot pink','#ee4a90'],silver:['Silver','#bcc0c7']};
const CUTS={tee:['T-shirt','T-shirts'],long:['Long sleeve','long sleeve shirts'],crew:['Crewneck sweatshirt','crewneck sweatshirts'],jersey:['Pinstripe jersey','pinstripe jerseys']};
const LAY={tee:[.568,.505],long:[.568,.505],jersey:[.562,.5],crew:[.562,.5]}; /* metres up the back: name line, top of number */
const st={g:'tee',c:'heather',i:'stirling',o:'white',a:1,n:'',no:'',q:25,r:[],touched:false};

/* ---------- cloth ---------- */
const W=1000,H=1120,cv=$('#cloth'),cx=cv.getContext('2d',{willReadFrequently:true}),mini=$('#mini'),mx=mini.getContext('2d');
const lin=new Float32Array(256),enc=new Uint8ClampedArray(4097);
for(let i=0;i<256;i++){const v=i/255;lin[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
for(let i=0;i<=4096;i++){const v=i/4096;enc[i]=255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)}
const rgb=h=>[1,3,5].map(k=>lin[parseInt(h.slice(k,k+2),16)]),lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
/* yarn: a fixed field of short horizontal flecks */
const yarn=new Float32Array(W*H);{let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
for(let y=0;y<H;y++){let v=0;for(let x=0;x<W;x++){v=v*.8+(R()-.5)*.62;yarn[y*W+x]=v}}
for(let y=H-1;y>0;y--)for(let x=0;x<W;x++)yarn[y*W+x]=yarn[y*W+x]*.75+yarn[(y-1)*W+x]*.45}
const data=window.CLOTH=window.CLOTH||{},ready={};
const pix=(src,w,h)=>new Promise((ok,no)=>{const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data,o=new Uint8Array(w*h);for(let i=0;i<o.length;i++)o[i]=d[i*4];ok(o)};im.onerror=no;im.src=src});
function load(k){return ready[k]=ready[k]||(async()=>{
 if(!data[k])await new Promise((ok,no)=>{const s=document.createElement('script');s.src='g/'+k+'.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 const d=data[k],o={gain:d.gain,hgain:d.hgain};[o.d,o.h,o.a]=await Promise.all([pix(d.d,W,H),pix(d.h,W,H),pix(d.a,W,H)]);
 if(d.m)[o.st,o.tr]=await Promise.all([pix(d.m,W,H),pix(d.t,W,H)]);
 if(d.p)o.p=await pix(d.p,W,H);
 const b=atob(d.uv),n=b.length/4,u8=Uint8Array.from(b,c=>c.charCodeAt(0)),i16=new Int16Array(u8.buffer);o.u=new Float32Array(n);o.v=new Float32Array(n);
 for(const [arr,off] of [[o.u,0],[o.v,n]]){for(let y=0;y<d.gh;y++)for(let x=0,p=0;x<d.gw;x++){p+=i16[off+y*d.gw+x];arr[y*d.gw+x]=p/2e4}}
 o.box=d.box;o.gw=d.gw;o.gh=d.gh;o.sp=d.sp;return o})().catch(e=>{delete ready[k];throw e})}

/* ---------- lettering, set in pattern space ---------- */
const PX=1700,X0=-.2,Z1=.665,PW=680,PH=850,pc=document.createElement('canvas'),px=pc.getContext('2d',{willReadFrequently:true}),tc=document.createElement('canvas'),tx=tc.getContext('2d');pc.width=PW;pc.height=PH;tc.width=PW;tc.height=420;
const caps=t=>/^mc[a-z]/i.test(t)&&t.slice(0,2)!='MC'?'M\u0001'+t.slice(2).toUpperCase():t.toUpperCase();
function line(c,text,cap,maxW,yBase,out,heavy){ /* cap height in px, centred on c, baseline yBase */
 c.font='200px Graduate, Rockwell, serif';const k=cap/c.measureText('H').actualBoundingBoxAscent,run=[...text],gap=cap*.13;
 let w=-gap;const g=run.map(ch=>{const s=ch=='\u0001'?.72:1,t=s<1?'C':ch=='0'?'O':ch,m=c.measureText(ch=='0'?ch:t).width,h=ch=='0'?m/c.measureText('O').width:1,a=m*k*s;w+=a+gap;return[t,s,a,h]});
 let sx=Math.min(1.06,maxW/w),z=1;if(sx<.6){z=Math.max(.42,sx/.6);sx=maxW/(w*z)}
 const each=f=>{c.save();c.translate(PW/2-w*z*sx/2,yBase-(1-z)*cap*.4);c.scale(z*sx,z);let x=0;for(const[t,s,a,h]of g){c.save();c.translate(x,s<1?-cap*(1-s):0);c.scale(k*s*h,k*s);f(t,s);c.restore();x+=a+gap}c.restore()};
 c.lineJoin='miter';c.miterLimit=3;const ho=1/Math.max(.55,Math.min(1,sx*z));
 if(out){c.strokeStyle=c.fillStyle=out;for(const f of[1,.6,.3])each((t,s)=>{c.lineWidth=(heavy*2+cap*.15)/k/s*(z<1?ho*.8:1)*f;c.strokeText(t,0,0);if(f<.5)c.fillText(t,0,0)})}
 c.strokeStyle=c.fillStyle=INKS[st.i][1];each((t,s)=>{c.lineWidth=heavy/k/s;c.strokeText(t,0,0);c.fillText(t,0,0)});return Math.min(w*z*sx,maxW)}
const shown=()=>st.touched?[st.n.trim(),st.no.trim()]:['NEWNAN','12'];
function letter(){const[n,no]=shown(),[zn,zt]=LAY[st.g],out=st.o=='none'?null:INKS[st.o][1],Y=z=>(Z1-z)*PX;px.clearRect(0,0,PW,PH);
 if(no)line(px,no.toUpperCase(),.212*PX,.29*PX,Y((n?zt:zt+.03)-.212),out,.0055*PX);
 if(n){const cap=(no?.06:.076)*PX,base=300;tx.clearRect(0,0,PW,420);const w=line(tx,caps(n),cap,.305*PX,base,out,.0022*PX),sag=st.a?Math.min(.034*PX,w*.1):0,y0=Y(no?zn:zn-.05)-base+(st.a?0:.012*PX);
  if(!sag)px.drawImage(tc,0,y0);else for(let x=0;x<PW;x++){const t=(x+.5-PW/2)/(w/2);px.drawImage(tc,x,0,1,420,x,y0+sag*Math.min(1.35,t*t)-sag*.18,1,420)}}
 const D=px.getImageData(0,0,PW,PH).data;if(out)plug(D,parseInt(out.slice(1),16));return D}
/* ink closes any pinhole the outline leaves inside a corner */
function plug(D,c){const N=PW*PH,seen=new Uint8Array(N),st=new Int32Array(N);for(let i=0;i<N;i++){if(seen[i]||D[i*4+3]>200)continue;let n=0,q=0;st[n++]=i;seen[i]=1;while(q<n){const p=st[q++],x=p%PW;for(const k of[x&&p-1,x<PW-1&&p+1,p-PW,p+PW])if(k>0&&k<N&&!seen[k]&&D[k*4+3]<=200){seen[k]=1;st[n++]=k}}
 if(n<700)for(q=0;q<n;q++){const j=st[q]*4;D[j]=c>>16;D[j+1]=c>>8&255;D[j+2]=c&255;D[j+3]=255}}}

/* ---------- compose ---------- */
let cur=null,base=null,job=0;
function dye(o){const im=cx.createImageData(W,H),D=im.data,c=rgb(SHIRTS[st.c][1]),L=lum(c),sheen=o.hgain*(.16+.5*(1-Math.min(1,L*2.2))),he=st.c=='heather'?.17:st.c=='charcoal'?.1:.028;
 const s=rgb(INKS[st.o=='none'?st.i:st.o][1]),ts=o.st?o.st:null,trim=rgb(INKS[st.i][1]);
 for(let i=0,j=0;i<W*H;i++,j+=4){const a=o.a[i];if(!a)continue;let r=c[0],g=c[1],b=c[2];
  if(ts){const q=ts[i]/255*.9,t=o.tr[i]/255;if(q){r+=(s[0]-r)*q;g+=(s[1]-g)*q;b+=(s[2]-b)*q}if(t){r+=(trim[0]-r)*t;g+=(trim[1]-g)*t;b+=(trim[2]-b)*t}}
  const k=lin[o.d[i]]*o.gain*(1+yarn[i]*he),h=lin[o.h[i]]*sheen;
  D[j]=enc[Math.min(4096,(r*k+h)*4096)|0];D[j+1]=enc[Math.min(4096,(g*k+h)*4096)|0];D[j+2]=enc[Math.min(4096,(b*k+h)*4096)|0];D[j+3]=a}
 return im}
function print(o,im){const T=letter(),B=im.data,[x0,y0,x1,y1]=o.box,w=x1-x0,h=y1-y0,out=cx.createImageData(w,h),D=out.data,gw=o.gw;
 for(let y=0;y<h;y++){const gy=y/o.sp,iy=Math.min(o.gh-2,gy|0),fy=gy-iy;for(let x=0;x<w;x++){const j=(y*w+x)*4,I=(y+y0)*W+x+x0,J=I*4;D[j]=B[J];D[j+1]=B[J+1];D[j+2]=B[J+2];D[j+3]=B[J+3];
  if(!D[j+3]||(o.p&&o.p[I]<128))continue;const gx=x/o.sp,ix=Math.min(gw-2,gx|0),fx=gx-ix,p=iy*gw+ix,a=(1-fx)*(1-fy),b=fx*(1-fy),c=(1-fx)*fy,d=fx*fy;
  const u=((o.u[p]*a+o.u[p+1]*b+o.u[p+gw]*c+o.u[p+gw+1]*d)-X0)*PX-.5,v=(Z1-(o.v[p]*a+o.v[p+1]*b+o.v[p+gw]*c+o.v[p+gw+1]*d))*PX-.5;
  const ux=u|0,vy=v|0;if(ux<3||vy<3||ux>=PW-4||vy>=PH-4)continue;const q=(vy*PW+ux)*4,q2=((vy-2)*PW+ux-2)*4,q3=((vy+2)*PW+ux+2)*4;
  const lit=T[q+3]-T[q2+3],dim=T[q+3]-T[q3+3];
  if(!T[q+3]&&!T[q+7]&&!T[q+PW*4+3]&&!T[q+PW*4+7]){if(dim<0||lit<0){const s=1+Math.min(0,lit)/255*.13;D[j]*=s;D[j+1]*=s;D[j+2]*=s}continue}
  const fu=u-ux,fv=v-vy;let A=0,R=0,G=0,Bl=0;for(const[k,m]of[[q,(1-fu)*(1-fv)],[q+4,fu*(1-fv)],[q+PW*4,(1-fu)*fv],[q+PW*4+4,fu*fv]]){const al=T[k+3]/255*m;A+=al;R+=lin[T[k]]*al;G+=lin[T[k+1]]*al;Bl+=lin[T[k+2]]*al}
  if(A<.004)continue;R/=A;G/=A;Bl/=A;
  const D0=lin[o.d[I]]*o.gain,edge=(lit>0?lit/255*.09:0)-(dim>0?dim/255*.1:0),k=(D0*.94+.03)*(1+yarn[I]*.03)*(1+edge),L=.2126*R+.7152*G+.0722*Bl,gl=lin[o.h[I]]*o.hgain*(.2+.3*(1-L))+(lit>0?lit/255*.02:0);
  const cov=A*Math.min(1,.97+yarn[I]*.05),mix=(j2,val)=>{const n=enc[Math.min(4096,Math.max(0,val*k+gl)*4096)|0];D[j2]=D[j2]+(n-D[j2])*cov};mix(j,R);mix(j+1,G);mix(j+2,Bl)}}
 return out}
let pull=0,due=false; /* due: a full repaint was asked for but a newer draw overtook it */
async function draw(all,wipe){const id=++job;due=due||all;let o;try{o=await load(st.g)}catch(e){return}if(id!=job)return;cancelAnimationFrame(pull);
 all=all||due||cur!=o||!base;due=false;if(all){cur=o;base=dye(o)}const im=print(o,base),[x0,y0]=o.box;
 if(all){cx.clearRect(0,0,W,H);cx.putImageData(base,0,0)}
 const end=()=>{cx.putImageData(im,x0,y0);mx.clearRect(0,0,500,560);mx.drawImage(cv,0,0,500,560)};
 if(wipe&&!quiet&&!document.hidden){const t0=performance.now(),step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/420)),e=k<.5?2*k*k:1-2*(1-k)**2;cx.putImageData(im,x0,y0,0,0,im.width,Math.ceil(im.height*e));if(k<1)pull=requestAnimationFrame(step);else end()};pull=requestAnimationFrame(step)}else end();
 root.classList.add('on')}

/* ---------- ticket ---------- */
const up=t=>caps(t.trim()).replace('\u0001','c'),low=s=>s.toLowerCase(),art=(q,g)=>q==1?low(CUTS[g][0]).replace('t-shirt','T-shirt')+(g=='long'?' shirt':''):CUTS[g][1];
const inkWords=()=>low(INKS[st.i][0])+(st.o=='none'?'':' with a '+low(INKS[st.o][0])+' outline').replace('a orange','an orange');
function backWords(){if(!st.touched)return'a name and a number on the back';const n=up(st.n),k=st.no.trim().toUpperCase();return n&&k?n+(st.a?' arched over ':' over ')+k+' on the back':n?n+(st.a?' arched':'')+' across the back':k?'the number '+k+' on the back':''}
function say(){const q=+st.q||0,b=backWords();return'Hi, I need '+(q?q.toLocaleString('en-US')+' ':'some ')+art(q,st.g)+' in '+low(SHIRTS[st.c][0])+(b?', with '+b+' in '+inkWords()+'.':'. I’d like some help with the design.')+(st.r.length?' There '+(st.r.length==1?'is one name':'are '+st.r.length+' names')+' on the roster.':'')}
const cr=(a,b)=>{const x=lum(rgb(a)),y=lum(rgb(b));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function ticket(){const[n,k]=[up(st.n),st.no.trim().toUpperCase()],q=+st.q||0;
 $('#k-g').textContent=CUTS[st.g][0];$('#k-c').textContent=SHIRTS[st.c][0];$('#k-b').textContent=!st.touched?'Your name and number':[n,k].filter(Boolean).join(' ')||'Blank so far';
 $('#k-i').textContent=INKS[st.i][0]+(st.o=='none'?', no outline':', '+low(INKS[st.o][0])+' outline');
 $('#how').textContent=!q?'Not sure yet? A rough number is fine.':q<25?'Screen printing starts at 25 shirts. For a smaller run, ask about film transfers.':q==25?'Screen printing starts at 25 shirts, so you’re there.':'We can screen print that many.';
 $('#script').textContent='“'+say()+'”';$('#carry').textContent=[q?q.toLocaleString('en-US')+' '+art(q,st.g):CUTS[st.g][0],low(SHIRTS[st.c][0]),!st.touched?'your name and number':[n,k].filter(Boolean).join(' ')||'back left blank for now',inkWords()].join(', ')+(st.r.length?'. Roster: '+st.r.map(r=>[up(r[0]),r[1]].filter(Boolean).join(' ')).join(', '):'')+'.';
 cv.setAttribute('aria-label',CUTS[st.g][0]+' from behind in '+low(SHIRTS[st.c][0])+(st.touched&&!n&&!k?', nothing on the back':', lettered '+shown().map((t,i)=>i?t:up(t)).filter(Boolean).join(' ')+' in '+inkWords()));
 $('#cn').textContent=SHIRTS[st.c][0];$('#i1n').textContent=INKS[st.i][0];$('#i2n').textContent=st.o=='none'?'None':INKS[st.o][0];
 $('#c-now').style.background=SHIRTS[st.c][1];$('#i-now').style.setProperty('--i',INKS[st.i][1]);$('#i-now').style.setProperty('--o',st.o=='none'?INKS[st.i][1]:INKS[st.o][1]);
 const s=SHIRTS[st.c][1],a=cr(INKS[st.i][1],s),o=st.o=='none'?1:cr(INKS[st.o][1],s),io=st.o=='none'?1:cr(INKS[st.i][1],INKS[st.o][1]);
 $('#warn').textContent=(st.touched&&!n&&!k)||a>=1.7||(o>=1.7&&io>=1.7)?'':'That will be hard to read from the bleachers. '+(st.o=='none'?'An outline would help.':'Try a lighter or darker ink.')}
const all=(w)=>{ticket();draw(true,w)},ink=()=>{ticket();draw(st.g=='jersey',true)};

/* ---------- controls ---------- */
const radio=(box,name,key,label,face,val,go)=>{const l=document.createElement('label');l.innerHTML='<input type="radio" name="'+name+'" value="'+key+'">'+face;const i=l.firstChild;if(label)i.setAttribute('aria-label',label);i.checked=key==val;i.addEventListener('change',()=>go(key));box.append(l)};
for(const k in CUTS)radio($('.cuts'),'cut',k,'','<span><img src="img/t-'+k+'.webp" width="124" height="139" alt="" loading="lazy">'+CUTS[k][0]+'</span>',st.g,v=>{st.g=v;all()});
for(const k in SHIRTS)radio($('#p-color fieldset'),'col',k,SHIRTS[k][0],'<i style="--c:'+SHIRTS[k][1]+'" title="'+SHIRTS[k][0]+'"></i>',st.c,v=>{st.c=v;all()});
for(const k in INKS)radio($('#ink1'),'ink',k,INKS[k][0],'<i style="--c:'+INKS[k][1]+'" title="'+INKS[k][0]+'"></i>',st.i,v=>{st.i=v;ink()});
radio($('#ink2'),'out','none','No outline','<i class="none" title="No outline"></i>',st.o,v=>{st.o=v;ink()});
for(const k in INKS)if(k!='pink')radio($('#ink2'),'out',k,INKS[k][0]+' outline','<i style="--c:'+INKS[k][1]+'" title="'+INKS[k][0]+'"></i>',st.o,v=>{st.o=v;ink()});
const tabs=$$('.tools button');function pick(t,f){tabs.forEach(b=>{const on=b==t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;document.getElementById(b.getAttribute('aria-controls')).hidden=!on});if(f)t.focus({preventScroll:true})}
tabs.forEach((b,i)=>{b.addEventListener('click',()=>{pick(b);if(innerWidth<=700)$('#desk').scrollIntoView();else if(scrollY>200)$('#design').scrollIntoView()});b.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],1)}else if(e.key=='Home'||e.key=='End'){e.preventDefault();pick(tabs[e.key=='Home'?0:tabs.length-1],1)}})});
const nm=$('#nm'),no=$('#no'),clean=s=>s.replace(/[^\p{L}\p{N} .,'’&\-!#+]/gu,'').replace(/[’]/g,"'");
let raf=0;const typed=()=>{const a=clean(nm.value).slice(0,26),b=clean(no.value).slice(0,4);if(a!=nm.value)nm.value=a;if(b!=no.value)no.value=b;st.n=a;st.no=b;st.touched=true;roster();ticket();cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>draw(false))};
nm.addEventListener('input',typed);no.addEventListener('input',typed);
$$('[name=arch]').forEach(r=>r.addEventListener('change',()=>{st.a=+r.value;ticket();draw(false)}));
/* click the lettering on the shirt to edit it */
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),y=(e.clientY-r.top)/r.height,x=(e.clientX-r.left)/r.width;if(x<.3||x>.7||y<.15||y>.62)return;pick(tabs[0]);(y<.31?nm:no).focus({preventScroll:innerWidth>700})});
cv.classList.add('pick');
/* roster */
const same=(r)=>r[0]==st.n.trim()&&r[1]==st.no.trim();
function roster(){const u=$('#roster');u.textContent='';st.r.forEach((r,i)=>{const li=document.createElement('li'),a=document.createElement('button'),x=document.createElement('button'),t=[up(r[0]),r[1]].filter(Boolean).join(' ');a.type=x.type='button';a.textContent=t;a.setAttribute('aria-label','Show '+t);if(same(r)){li.className='now';a.setAttribute('aria-current','true')}x.textContent='×';x.setAttribute('aria-label','Take '+t+' off the roster');a.onclick=()=>{nm.value=st.n=r[0];no.value=st.no=r[1];st.touched=true;roster();ticket();draw(false,true);$$('#roster li>button:first-child')[i]?.focus({preventScroll:true})};x.onclick=()=>{st.r.splice(i,1);roster();ticket();($$('#roster li>button:first-child')[Math.max(0,i-1)]||nm).focus({preventScroll:true})};li.append(a,x);u.append(li)});$('#rosterhint').hidden=st.r.length>0}
const add=()=>{const r=[st.n.trim(),st.no.trim()];if(!r[0]&&!r[1]){nm.focus();return}if(!st.r.some(same)&&st.r.length<60)st.r.push(r);nm.value=no.value='';st.n=st.no='';roster();ticket();nm.focus({preventScroll:true})};
$('#add').addEventListener('click',add);for(const f of[nm,no])f.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();add()}});
/* how many */
const q=$('#q'),setq=v=>{st.q=Math.max(0,Math.min(99999,v|0));ticket()};q.addEventListener('input',()=>{q.value=q.value.replace(/\D/g,'');setq(+q.value)});q.addEventListener('blur',()=>{if(!q.value)q.value=st.q||''});
const step=d=>{const v=+q.value||0,n=v>=100?25:v>=25?5:1;setq(d>0?v+n:v-(v>100?25:v>25?5:1));q.value=st.q||1;if(!st.q)setq(1)};$('#more').onclick=()=>step(1);$('#less').onclick=()=>step(-1);
/* start from a finished order */
const sync=()=>{for(const[n,v]of[['cut',st.g],['col',st.c],['ink',st.i],['out',st.o],['arch',st.a]]){const r=$('[name='+n+'][value="'+v+'"]');if(r)r.checked=true}nm.value=st.n;no.value=st.no;q.value=st.q||''};
$$('[data-try]').forEach(b=>b.addEventListener('click',()=>{const[g,c,i,o,a]=b.dataset.try.split('.');Object.assign(st,{g,c,i,o,a:+a});sync();all();pick(tabs[0]);$(innerWidth<=700?'#desk':'#design').scrollIntoView();nm.focus({preventScroll:true})}));

/* ---------- pass it along ---------- */
const done=$('#done'),url=()=>{const p=new URLSearchParams({shirt:[st.g,st.c,st.i,st.o,st.a,st.q].join('.')});if(st.touched){p.set('n',st.n.trim());p.set('no',st.no.trim())}if(st.r.length)p.set('r',st.r.map(r=>r.join('*')).join('_'));return location.href.split('#')[0]+'#'+p};
function read(){const h=location.hash.slice(1);if(!/^shirt=/.test(h))return;const p=new URLSearchParams(h),[g,c,i,o,a,n]=(p.get('shirt')||'').split('.');if(CUTS[g])st.g=g;if(SHIRTS[c])st.c=c;if(INKS[i])st.i=i;if(INKS[o]||o=='none')st.o=o;st.a=a=='0'?0:1;st.q=Math.min(99999,parseInt(n)||0);
 if(p.has('n')||p.has('no')){st.touched=true;st.n=clean(p.get('n')||'').slice(0,26);st.no=clean(p.get('no')||'').slice(0,4)}
 if(p.get('r'))st.r=p.get('r').split('_').slice(0,60).map(x=>{const[a,b='']=x.split('*');return[clean(a).slice(0,26),clean(b).slice(0,4)]}).filter(r=>r[0]||r[1]);sync();roster();return true}
$('#link').onclick=async()=>{const u=url();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Our shirt',url:u});return}catch(e){if(e.name=='AbortError')return}}
 let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){const t=document.createElement('textarea');t.value=u;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove();$('#link').focus({preventScroll:true})}
 if(ok)done.textContent='Copied. Paste it to your team and they’ll see this shirt.';else{history.replaceState(null,'',u);done.textContent='The link is in the address bar now. Copy it from there.'}};
$('#save').onclick=()=>{const c=document.createElement('canvas');c.width=W;c.height=H+70;const x=c.getContext('2d');x.fillStyle='#eceef1';x.fillRect(0,0,W,H+70);x.drawImage(cv,0,0);x.fillStyle='#1c212b';x.textAlign='center';x.font='26px "Familjen Grotesk",sans-serif';x.fillText('A sketch for Stirling Promotions, Newnan, Georgia. 770-692-0485',W/2,H+20);
 c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=((up(st.n)||'shirt')+' '+st.no).trim().toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);done.textContent='Saved to your downloads.'})};
$('#form').addEventListener('submit',e=>{e.preventDefault();let bad=null;const chk=(id,msg)=>{const f=$('#'+id),m=msg(f.value.trim());$('#e-'+id).textContent=m;f.setAttribute('aria-invalid',!!m);if(m&&!bad)bad=f};
 chk('who',v=>v?'':'We need a name to put on the ticket.');chk('reach',v=>!v?'Leave a phone number or an email so we can answer.':/@/.test(v)?(/^\S+@\S+\.\S{2,}$/.test(v)?'':'That email looks unfinished.'):v.replace(/\D/g,'').length>=10?'':'That number looks short. Include the area code.');
 const s=$('#sent');if(bad){s.textContent='';bad.focus();return}s.innerHTML='This is a design preview, so nothing was sent. Call <a href="tel:+17706920485">770-692-0485</a> and read us your ticket.';s.focus()});

read();ticket();
const face=document.fonts?Promise.race([document.fonts.load('40px Graduate','AN12'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):Promise.resolve();
/* on a phone the shirt stays pinned: keep a focused control clear of it */
$('.panels').addEventListener('focusin',e=>{if(innerWidth>700)return;const t=e.target.closest('label')||e.target;for(const ms of[60,450])setTimeout(()=>{if(document.activeElement!=e.target)return;const d=t.getBoundingClientRect().top-$('.tools').getBoundingClientRect().bottom;if(d<34)scrollBy({top:d-46,behavior:'instant'})},ms)});
face.then(()=>draw(true));addEventListener('hashchange',()=>{if(read())all()});
if(document.fonts)document.fonts.ready.then(()=>{if(document.fonts.check('40px Graduate'))draw(false)});
})();
