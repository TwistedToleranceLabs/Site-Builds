(() => {
  const root = document.documentElement; root.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = c => c.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);

  /* ---------- the paint: a hand written shader, one door panel under shop lights ---------- */
  const FS = `precision highp float;
uniform vec2 R,L;uniform vec3 A,B;uniform float T,S,Q;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){
 vec2 p=gl_FragCoord.xy/R;p.y=1.-p.y;float asp=R.x/R.y;vec2 q=vec2(p.x*asp,p.y);float px=1./R.y*S;
 float yc=.60-.05*(p.x-.5)+.02*sin(p.x*2.6);float d=p.y-yc;
 float up=mix(-.10,.60,pow(clamp(-d/.6,0.,1.),.85));float dn=mix(.60,-.52,pow(clamp(d/.42,0.,1.),.62));
 vec2 n=vec2(.20*(p.x-.45),mix(up,dn,smoothstep(-2.5*px,2.5*px,d)));
 n+=.010*(vec2(ns(q*7.),ns(q*7.+9.))-.5);
 float occ=1.;
 float xs=Q-.03*(p.y-.5);float dx=(p.x-xs)*asp/px;
 n.x+=sign(dx)*.38*exp(-max(abs(dx)-2.5,0.)/2.6);occ*=smoothstep(1.4,3.2,abs(dx));
 vec2 hc=vec2((xs)*asp-.150,yc-.285+(asp<1.1?-9.:0.));
 vec2 e1=(q-hc)/vec2(.066,.030);float cup=length(e1);
 if(cup<1.){n+=vec2(-e1.x*.5,-e1.y*.85)*smoothstep(1.,.55,cup);occ*=mix(.55,1.,smoothstep(.0,1.,cup));}
 vec2 hp=q-hc-vec2(0.,-.002);float hs=box(hp,vec2(.088,.0125),.0125);
 occ*=mix(.45,1.,smoothstep(0.,.018,box(hp-vec2(0.,.011),vec2(.088,.0125),.0125)));
 if(hs<0.){float t=clamp(-hs/.0125,0.,1.);vec2 g=vec2(box(hp+vec2(.001,0.),vec2(.088,.0125),.0125)-box(hp-vec2(.001,0.),vec2(.088,.0125),.0125),box(hp+vec2(0.,.001),vec2(.088,.0125),.0125)-box(hp-vec2(0.,.001),vec2(.088,.0125),.0125))/.002;
  n=vec2(g.x*(1.-t)*.7,-g.y*(1.-t)*.8+.12);occ=1.;}
 vec3 N=normalize(vec3(n,1.));vec3 r=reflect(vec3(0.,0.,-1.),N);
 float e=r.y+L.y,f=r.x+p.x*.55+L.x;
 // which coat are we looking at
 float m=0.,mist=0.;
 for(int i=0;i<4;i++){float fi=float(i);float s=clamp(T*4.6-fi*1.12,0.,1.);float x=mod(fi,2.)<.5?p.x:1.-p.x;
  float yb=smoothstep(.20,.04,abs(p.y-(fi+.5)/4.));float fr=s*1.5-.25-x;
  float edge=smoothstep(-.10,.10,fr+.10*(ns(q*26.)-.5)+.07*(ns(q*90.)-.5));
  m=max(m,edge*step(.001,s)*smoothstep(.20,.14,abs(p.y-(fi+.5)/4.)+.03*(ns(q*40.)-.5)));
  mist=max(mist,exp(-pow(fr/.09,2.))*yb*step(.001,s)*step(s,.999));}
 m=max(m,step(.999,T));
 vec3 base=mix(A,B,m);float lum=dot(base,vec3(.3,.6,.1));
 float dif=.16+.92*pow(max(dot(N,normalize(vec3(.1,.66,.74))),0.),1.6);
 vec3 c=base*dif*mix(1.18,.55,smoothstep(.1,.75,length(n)));
 float fl=h1(floor(gl_FragCoord.xy/(1.15*S)));float glow=exp(-pow((e-.80)/.42,2.));
 c+=(base*.9+.05)*pow(fl,26.)*glow*.55;
 float seg=smoothstep(.03,.05,abs(fract(f*.92+.12)-.5)*2.-.03)*1.;
 float t1=exp(-pow((e-.80)/.036,6.)),t2=exp(-pow((e-.905)/.020,6.));
 float room=smoothstep(.05,1.1,e)*.075+smoothstep(-.02,.0,e)*.012;
 float fre=.55+.9*pow(1.-N.z,1.5);
 vec3 lamp=vec3(1.,.985,.96);
 c+=lamp*(t1*1.05+t2*.75)*seg*fre*mix(1.,.6,lum)*(asp<1.1?.45:1.)+vec3(.8,.88,1.)*room*fre*mix(1.,.45,lum);
 c+=lamp*glow*.045;
 c*=mix(.10,1.,occ);
 c=mix(c,B*.75+.12,mist*.55*(.55+.45*ns(q*60.)));
 c*=1.-.28*pow(abs(p.x-.5)*1.7,3.);
 c=c/(1.+max(c-.85,0.)*.6);
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
  const hero = document.querySelector('.hero'), cv = hero.querySelector('canvas');
  const gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  let u, A = lin(hex('#4b2aa6')), B = A, T = 1, t0 = 0, L = [still ? 0 : -.5, still ? 0 : .5], G = [0, 0], raf = 0, visible = true, dpr = 1;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      u = n => gl.getUniformLocation(pr, n);
    }
  }
  if (!u) cv.remove();
  const draw = () => {
    if (!u) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(u('R'), cv.width, cv.height); gl.uniform2f(u('L'), L[0], L[1]);
    gl.uniform3fv(u('A'), A); gl.uniform3fv(u('B'), B); gl.uniform1f(u('T'), T); gl.uniform1f(u('S'), dpr);
    gl.uniform1f(u('Q'), cv.clientWidth < 900 ? .9 : .722);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const size = () => { if (!u) return; dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; draw(); };
  const step = now => {
    raf = 0; if (!visible) return;
    const k = still ? 1 : .055; let mv = 0;
    for (const i of [0, 1]) { const dd = G[i] - L[i]; L[i] += dd * k; mv += Math.abs(dd); }
    if (T < 1) T = Math.min(1, (now - t0) / 2100);
    draw();
    if (mv > .002 || T < 1) kick();
  };
  const kick = () => { if (u && !raf) raf = requestAnimationFrame(step); };
  if (u) {
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; kick(); }).observe(hero);
    if (!still) {
      hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); G = [((e.clientX - r.left) / r.width - .5) * -.55, ((e.clientY - r.top) / r.height - .5) * -.42]; kick(); });
      addEventListener('scroll', () => { if (matchMedia('(hover:none)').matches) { G = [0, -scrollY / 1500]; kick(); } }, { passive: true });
    }
    kick();
  }

  /* ---------- chips ---------- */
  let chip = 'Office purple';
  const paint = (h, name) => {
    chip = name;
    const c = lin(hex(h)), y = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], light = y > .2;
    if (u) { A = T < 1 ? B : B; B = c; T = still ? 1 : 0; t0 = performance.now(); kick(); }
    root.style.setProperty('--paint', h);
    const ink = () => { root.style.setProperty('--ink', light ? '#141216' : '#fff'); root.style.setProperty('--inv', light ? '#fff' : '#17151a'); };
    clearTimeout(paint.t); paint.t = setTimeout(ink, still || !u ? 0 : 820);
  };
  document.querySelector('.deck').addEventListener('change', e => paint(e.target.value, e.target.nextElementSibling.textContent));
  document.querySelector('.deck').addEventListener('submit', e => e.preventDefault());

  /* ---------- car parts ---------- */
  const car = document.querySelector('.car'), parts = [...car.querySelectorAll('.p')];
  const show = on => {
    const w = on ? on.split(',') : [];
    car.classList.toggle('pick', w.length > 0 && w[0] !== 'all');
    parts.forEach(p => p.classList.toggle('on', w.includes(p.dataset.p) || (w.includes('lock') && p.dataset.p === 'door1')));
  };
  const btns = [];
  document.querySelectorAll('.jobs li').forEach(li => {
    if (li.dataset.on === 'none') return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = li.textContent; b.setAttribute('aria-pressed', 'false');
    li.textContent = ''; li.append(b); btns.push(b);
    b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && show(li.dataset.on));
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { const a = btns.find(x => x.getAttribute('aria-pressed') === 'true'); show(a ? a.parentElement.dataset.on : ''); } });
    b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; btns.forEach(x => x.setAttribute('aria-pressed', x === b && on)); show(on ? li.dataset.on : ''); });
  });

  /* ---------- photo list ---------- */
  const shots = document.querySelector('.shots'), left = shots.querySelector('p');
  shots.addEventListener('change', () => {
    const n = shots.querySelectorAll('input:not(:checked)').length;
    left.textContent = n ? `${n} to go.` : 'That\u2019s all of them. Now call us and we\u2019ll take it from there.';
  });
  shots.addEventListener('submit', e => e.preventDefault());

  /* ---------- estimate ---------- */
  const el = id => document.getElementById(id), form = document.querySelector('.ef'), done = form.querySelector('.done');
  const rules = { n: [v => v.length > 1, 'Please add your name.'], p: [v => v.replace(/\D/g, '').length >= 10, 'Please add a 10 digit phone number.'], v: [v => v.length > 2, 'Tell us the year, make and model.'], d: [v => v.length > 2, 'A few words about the damage helps.'] };
  const test = id => { const ok = rules[id][0](el(id).value.trim()); el(id).setAttribute('aria-invalid', !ok); el('e-' + id).textContent = ok ? '' : rules[id][1]; return ok; };
  Object.keys(rules).forEach(id => el(id).addEventListener('input', () => el(id).getAttribute('aria-invalid') === 'true' && test(id)));
  form.addEventListener('submit', e => {
    e.preventDefault(); done.textContent = '';
    const bad = Object.keys(rules).filter(id => !test(id));
    if (bad.length) return el(bad[0]).focus();
    done.innerHTML = '<span class="chip" aria-hidden="true"><b>' + chip + '</b></span><p>This is a design preview, so nothing was sent. To schedule your estimate, call <a href="tel:+17702512022">770-251-2022</a>.</p>';
    done.scrollIntoView({ block: 'nearest' });
  });
})();
