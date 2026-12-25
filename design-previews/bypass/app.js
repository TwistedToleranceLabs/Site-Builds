(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const root = document.documentElement, panel = $('.panel'), ask = $('.ask'), cv = $('.metal');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------ the painted metal
     One sheet, one row of long shop lights. Everything is measured in CSS pixels.
     The normal of the sheet comes from its crown, its crease, its rolled edge and the
     answers stamped into it; the lights are found by where that normal throws the eye. */
  const FS = `precision highp float;
uniform vec2 R,T,O;uniform float D,C,X,P,K,W,V,EB,G,Y;uniform vec4 A[4],B[4];uniform vec4 a,b;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float box(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 stamp(vec2 p,vec4 q,float r){vec2 c=p-q.xy-q.zw*.5,h=q.zw*.5;float s=box(c,h,r);vec2 e=vec2(.6,0.);
 return vec3(s,(box(c+e.xy,h,r)-box(c-e.xy,h,r))/1.2,(box(c+e.yx,h,r)-box(c-e.yx,h,r))/1.2);}
vec2 press(vec2 p,vec4 q,float d,inout float shade,inout float lip){if(q.z<1.)return vec2(0.);vec3 s=stamp(p,q,18.);
 float wall=smoothstep(3.6,1.2,s.x)*smoothstep(-5.2,-1.4,s.x);
 shade*=1.-.30*max(d,0.)*exp(-max(s.x-2.,0.)/4.5)*step(1.,s.x);
 lip+=wall*d*(max(-s.z,0.)*.20-max(s.z,0.)*.02);shade*=1.-.45*wall*max(s.z*d,0.);
 return s.yz*wall*.86*d;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D,m=p-O;
 // the sheet itself: the lower edge is rolled and one corner is rounded
 vec2 lo=vec2(-60.),hi=vec2(R.x+60.,R.y-EB);vec3 ed=stamp(p,vec4(lo,hi-lo),30.);
 float al=clamp(.5-ed.x*D,0.,1.);if(al<=0.){gl_FragColor=vec4(0.);return;}
 // the crease: crowned above, scooped below
 float u=m.x/R.x,yc=C+10.*u*u-7.*u-1.;float d=p.y-yc,x=max(-d,0.)/440.;
 float up=.03+.46*pow(x,1.3)/(1.+.22*x),dn=-.50*exp(-max(d,0.)/135.)+.05-.34*smoothstep(.40,1.2,d/max(R.y-C,1.));
 float t=smoothstep(-1.4,2.,d);
 vec2 n=vec2(.16*u+.12*u*mix(up,-dn,t),-mix(up,dn,t));
 float ridge=exp(-pow((d+2.6)/1.9,2.));n.y-=.22*ridge;
 // the answers, old ones until the light has gone by
 float shade=1.,lip=0.;float w=dot(m,T);float g=smoothstep(-60.,60.,(W-w)*V);
 vec2 s=vec2(0.);
 for(int i=0;i<4;i++){float da=i==0?a.x:i==1?a.y:i==2?a.z:a.w,db=i==0?b.x:i==1?b.y:i==2?b.z:b.w;
  if(g<1.)s+=press(p,A[i],da*(1.-g),shade,lip);if(g>0.)s+=press(p,B[i],db*g,shade,lip);}
 vec2 n0=n;n+=s;
 float roll=clamp(1.+ed.x/13.,0.,1.);n+=ed.yz*roll*roll*1.5;
 vec3 N=normalize(vec3(n,1.));
 // where the eye lands in the shop
 float q=w+K*dot(n0+s*.26,T+vec2(0.,.34*T.x));
 float l=mod(q-X+P*.5,P)-P*.5,h=G;
 // one long soft light: a clean edge on the far side, feathered on the near side
 float I=smoothstep(h+2.2,h-2.2,l)*1.5*exp(-pow(max(h-l,0.)/(h*1.7),1.6));
 I*=.62+.38*exp(-pow((dot(m,vec2(-T.y,T.x))-Y)/(max(R.x*T.y,R.y*T.x)*.42),2.));
 float l2=mod(q-X+P*.93,P)-P*.5,l3=mod(q-X+P*.98,P)-P*.5;
 float far=smoothstep(6.,2.,abs(l2))*.026+smoothstep(4.,1.,abs(l3))*.018;far*=step(T.y,.8);
 float el=-2.*n.y+(.5-p.y/R.y)*.25,lobe0=exp(-pow(abs(l)/(P*.16),1.3));
 float over=lip+ridge*(.05+.30*lobe0),low=smoothstep(-.5,-1.3,el);
 // red over silver, clear over red
 float lobe=exp(-pow(abs(l-h*.2)/(P*.19),1.2));
 float lift=clamp(.07+.62*lobe+.20*smoothstep(-.2,1.1,el),0.,1.);
 vec3 c=mix(vec3(.042,.0008,.0022),vec3(.62,.0075,.0135),lift*lift*.65+lift*.35);
 float fs=D>1.5?.72:1.;vec2 fc=floor(p/fs);float r1=hash(fc),r2=hash(fc+71.3),r3=hash(floor(p/(fs*2.))+13.7);
 float tw=pow(.5+.5*cos(6.2832*(r2+l/190.)),5.);
 c*=1.+(r1-.5)*(.10+.40*lobe);
 c+=vec3(.70,.05,.04)*smoothstep(.88,1.,r1)*tw*(.02+.70*lobe*lobe);
 c+=vec3(1.,.40,.30)*smoothstep(.985,1.,r3)*pow(.5+.5*cos(6.2832*(r1+l/120.)),9.)*.40*lobe*lobe;
 c*=shade*(1.-.35*low);
 c+=mix(vec3(1.,.10,.075),vec3(1.,.985,.96),smoothstep(.10,.62,I))*I;
 c+=vec3(1.,.93,.9)*far+vec3(1.,.80,.76)*over;
 c+=vec3(.80,.90,1.)*(smoothstep(.1,1.6,el)*.009+low*.008);
 c*=1.-.6*smoothstep(.5,1.,roll);
 c+=vec3((hash(gl_FragCoord.xy)-.5)/300.);
 c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
 gl_FragColor=vec4(c*al,al);}`;

  let gl = null, U = {}, dpr = 1, W = 0, H = 0, raf = 0;
  const S = { C: 0, C0: 0, C1: 0, rest: 0, P: 1, T: [1, 0], x: 0, old: [], now: [], dold: [1, 1, 1, 1], dnow: [1, 1, 1, 1], want: [1, 1, 1, 1], wipe: 1e5, dir: 1, eb: 0, G: 40, Y: 0, O: [0, 0], OT: 0, K: 500 };
  const start = () => {
    try { gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    if (!gl) return false;
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'v'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['R', 'T', 'O', 'D', 'C', 'X', 'P', 'K', 'W', 'V', 'EB', 'G', 'Y', 'A', 'B', 'a', 'b']) U[n] = gl.getUniformLocation(pr, n);
    return true;
  };
  const four = r => { const o = new Float32Array(16); r.slice(0, 4).forEach((q, i) => o.set(q, i * 4)); return o; };
  const draw = () => {
    if (!gl) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.R, W, H); gl.uniform2f(U.T, S.T[0], S.T[1]); gl.uniform2f(U.O, S.O[0], S.O[1]); gl.uniform1f(U.D, dpr); gl.uniform1f(U.C, S.C);
    gl.uniform1f(U.X, S.x); gl.uniform1f(U.P, S.P); gl.uniform1f(U.K, S.K); gl.uniform1f(U.W, S.wipe); gl.uniform1f(U.V, S.dir); gl.uniform1f(U.EB, S.eb); gl.uniform1f(U.G, S.G); gl.uniform1f(U.Y, S.Y);
    gl.uniform4fv(U.A, four(S.old)); gl.uniform4fv(U.B, four(S.now)); gl.uniform4fv(U.a, S.dold); gl.uniform4fv(U.b, S.dnow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /* ------------------------------------------------------------------ the questions */
  const qs = Object.fromEntries($$('.q').map(q => [q.dataset.q, q]));
  const order = ['people', 'car', 'paying', 'call'];
  const said = {}, leads = { people: $('.lead', qs.people).innerHTML, help: $('.lead', qs.help).innerHTML };
  let cur = 'people', trail = ['people'], glide = null;

  const variants = { car: [], paying: [] };
  $$('.ans li[data-go]').forEach(li => {
    const b = document.createElement('button'), q = li.closest('.q').dataset.q, words = $('b', li), after = $('span', li).innerHTML;
    b.type = 'button'; b.textContent = words.textContent; li.prepend(b);
    if (variants[li.dataset.go]) variants[li.dataset.go].push(after);
    b.addEventListener('click', () => {
      said[q] = { say: li.dataset.say, tow: 'tow' in li.dataset, claim: 'claim' in li.dataset };
      leads[li.dataset.go] = after;
      go(li.dataset.go, 1, true);
    });
  });

  const rects = q => { const o = panel.getBoundingClientRect(); return $$('.ans button,.ans a', q).map(b => { const r = b.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.width, r.height]; }); };

  const layout = () => {
    const tall = innerWidth < innerHeight, small = innerWidth <= 640;
    panel.style.minHeight = '';
    const base = parseFloat(getComputedStyle(panel).minHeight), head = $('.name').offsetTop + $('.name').offsetHeight + (small ? 24 : 14);
    let need = 0;
    for (const k of ['people', 'help', 'car', 'paying']) { const l = $('.lead', qs[k]), keep = l.innerHTML; for (const v of variants[k] || [keep]) { l.innerHTML = v; need = Math.max(need, $('.up', qs[k]).offsetHeight); } l.innerHTML = keep; }
    const c = Math.max(Math.round(base * (tall ? .585 : .565)), head + need), cl = Math.max(c, head + (tall ? 50 : 16) + $('.up', qs.call).offsetHeight);
    for (const k in qs) qs[k].style.setProperty('--c', (k === 'call' ? cl : c) + 'px');
    let tallest = 0; for (const k of ['people', 'help', 'car', 'paying']) tallest = Math.max(tallest, c + $('.ans', qs[k]).offsetHeight);
    if (cur !== 'call') { const m = tallest + (small ? 62 : 70); if (m > base) panel.style.minHeight = m + 'px'; }
    S.C1 = cur === 'call' ? cl : c;
    W = panel.clientWidth; H = panel.clientHeight;
    const an = tall ? 1.40 : .27; S.T = [Math.cos(an), Math.sin(an)]; S.O = [W / 2, base / 2]; S.OT = S.O[0] * S.T[0] + S.O[1] * S.T[1];
    S.P = (W * S.T[0] + H * S.T[1]) * (tall ? 1.5 : 1.22); S.K = tall ? 330 : 520;
    // where the light rests: out past the words on a wide screen, up above them on a phone
    const free = S.C1 - $('.up', qs[cur]).offsetHeight - head; S.G = tall ? Math.max(7, Math.min(28, free * .12)) : Math.min(W, base) * .044;
    const at = tall ? [0, free < 34 && cur !== 'call' ? -20 : head + free - Math.max(10, free * .2)] : [W * (cur === 'call' || base < 480 ? 1.25 : W < 1200 ? .87 : .83), base * .32];
    S.Y = tall ? W * .16 : (S.C1 - S.O[1]) * S.T[0] - W * .2 * S.T[1];
    // on a phone its clean lower edge meets the left side just above the first line of words
    const up = y => { const x = Math.max(0, S.C1 - y) / 440; return .03 + .46 * Math.pow(x, 1.3) / (1 + .22 * x); };
    const put = tall ? S.K * (-.08 * S.T[0] - up(at[1]) * (S.T[1] + .34 * S.T[0])) - S.G : 0;
    S.rest = at[0] * S.T[0] + at[1] * S.T[1] - S.OT + put;
    panel.style.setProperty('--ang', (90 + an * 180 / Math.PI) + 'deg');
    if (gl) { dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    // without the shader, the still photograph of the panel is scaled so its crease meets the same line
    const [iw, ih, ic] = innerWidth <= innerHeight ? [780, 986, 369] : [1600, 965, 542], z = Math.max(W / iw, S.C1 / ic, (H - S.C1) / (ih - ic));
    panel.style.setProperty('--bs', iw * z + 'px ' + ih * z + 'px'); panel.style.setProperty('--bp', '50% ' + (S.C1 - ic * z) + 'px');
    S.now = rects(qs[cur]);
    if (!glide) { S.C = S.C1; S.x = S.rest; S.wipe = 1e5; S.dir = 1; }
    draw();
  };

  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const frame = now => {
    raf = 0; let busy = false;
    if (glide) {
      const t = Math.min(1, (now - glide.t0) / glide.ms), e = glide.first ? 1 - Math.pow(1 - t, 3) : ease(t);
      const from = glide.x0 - glide.dir * S.P; S.x = from + (S.rest - from) * e; S.C = glide.c0 + (S.C1 - glide.c0) * e;
      const line = glide.dir > 0 ? S.x : S.x - S.P; // the light that crosses the words
      S.wipe = glide.first ? 1e5 : line; S.dir = glide.first ? 1 : glide.dir;
      panel.style.setProperty('--w', (S.OT + line) + 'px');
      if (t >= 1) finish(); else busy = true;
    }
    for (let i = 0; i < 4; i++) { const d = S.want[i] - S.dnow[i]; if (Math.abs(d) > .004) { S.dnow[i] += d * .28; busy = true; } else S.dnow[i] = S.want[i]; }
    draw(); if (busy) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const finish = () => { glide = null; panel.classList.remove('pass', 'rev'); $$('.ghost').forEach(g => g.remove()); S.x = S.rest; S.C = S.C1; S.wipe = 1e5; S.dir = 1; S.old = []; };

  const speak = () => {
    const s = ['Hi, I\u2019ve been in a wreck.']; for (const k of ['car', 'paying']) if (said[k] && said[k].say) s.push(said[k].say);
    s.push('I\u2019d like to schedule an estimate.');
    $('.script').textContent = s.length > 2 ? s.join(' ') : 'Hi, I\u2019ve been in a wreck, and I\u2019d like to schedule an estimate.';
    const show = { claim: !said.paying || said.paying.claim, tow: !said.car || said.car.tow };
    $$('[data-if]').forEach(li => li.hidden = !show[li.dataset.if]);
    $('.copy').textContent = 'Copy it';
    const d = document.getElementById('d'); if (!d.dataset.own) d.value = [said.car, said.paying].map(x => x && x.say.replace(' Can I have it towed to you?', '')).filter(Boolean).join(' ');
  };
  const marks = () => {
    const at = order.indexOf(cur === 'help' ? 'people' : cur);
    $$('.edge button').forEach((b, i) => { b.disabled = i > at && !trail.includes(order[i]); i === at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    panel.style.setProperty('--done', ['20%', '31%', '42%', '100%'][at]);
    $('.back').hidden = cur === 'people'; $('.over').hidden = cur !== 'call'; $('.see').textContent = cur === 'people' ? 'No wreck? See the shop' : 'See the shop';
  };
  const go = (to, dir, push) => {
    if (to === cur) return;
    if (glide) finish();
    const from = qs[cur], next = qs[to], c0 = S.C, x0 = S.x, was = S.now.slice(), dw = S.dnow.slice();
    if (leads[to]) $('.lead', next).innerHTML = leads[to];
    if (to === 'call') speak();
    let ghost = null;
    if (!calm.matches && gl) { ghost = from.cloneNode(true); ghost.classList.add('ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true; $$('[id]', ghost).forEach(e => e.removeAttribute('id')); $$('h2', ghost).forEach(e => e.removeAttribute('tabindex')); }
    from.classList.remove('on'); next.classList.add('on'); cur = to;
    if (push) { if (!trail.includes(to)) trail.push(to); try { history.pushState({ q: to }, ''); } catch (e) {} }
    panel.classList.toggle('grow', to === 'call'); marks();
    if (ghost) { ask.append(ghost); glide = { t0: performance.now(), ms: 1300, dir, c0, x0 }; panel.classList.add('pass'); panel.classList.toggle('rev', dir < 0); }
    S.old = was; S.dold = dw; S.dnow = [1, 1, 1, 1]; S.want = [1, 1, 1, 1];
    layout();
    const top = panel.getBoundingClientRect().top; if (top < -4 || top > innerHeight * .5) scrollTo({ top: Math.max(0, scrollY + top), behavior: 'instant' });
    $('h2', next).focus({ preventScroll: true });
    if (glide) kick(); else finish(), draw();
  };
  const rank = k => k === 'help' ? .5 : order.indexOf(k);
  $$('.edge button').forEach(b => b.addEventListener('click', () => go(b.dataset.to, rank(b.dataset.to) < rank(cur) ? -1 : 1, true)));
  $('.back').addEventListener('click', () => history.state && history.state.q ? history.back() : go('people', -1));
  $('.over').addEventListener('click', () => go('people', -1, true));
  addEventListener('popstate', e => { const q = e.state && e.state.q; if (qs[q]) go(q, rank(q) < rank(cur) ? -1 : 1); });

  // the metal gives a little under a hand
  const feel = (e, v) => { const b = e.target.closest && e.target.closest('.ans button,.ans a'); if (!b || b.closest('.ghost')) return; const i = $$('.ans button,.ans a', qs[cur]).indexOf(b); if (i < 0) return; S.want[i] = v; kick(); };
  ask.addEventListener('pointerover', e => e.pointerType === 'mouse' && feel(e, 1.5));
  ask.addEventListener('pointerout', e => feel(e, 1));
  ask.addEventListener('pointerdown', e => feel(e, -.8));
  ask.addEventListener('pointerup', e => feel(e, 1));
  ask.addEventListener('pointercancel', e => feel(e, 1));

  $('.copy').addEventListener('click', async e => {
    const b = e.currentTarget, t = $('.script').textContent + ' Bypass Body Shop, 770-251-2022.';
    try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; }
    catch (x) { const r = document.createRange(); r.selectNodeContents($('.script')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected. Now copy it.'; }
  });

  /* ------------------------------------------------------------------ hours, in Newnan's time */
  const hrs = $('.hours');
  try {
    const f = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(f.weekday), h = +f.hour, wk = day > 0 && day < 6;
    if (!(wk && h >= 8 && h < 17)) hrs.textContent = 'It\u2019s after hours right now. We answer Monday to Friday, 8 to\u00a05.';
  } catch (e) {}

  /* ------------------------------------------------------------------ the shop page */
  const rail = $$('.rail a'), places = $$('.page section');
  const seen = new IntersectionObserver(() => {
    let here = 'shop';
    places.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .46) here = s.id; });
    rail.forEach(a => a.hash === '#' + here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }, { rootMargin: '-45% 0px -54% 0px' });
  places.forEach(s => seen.observe(s));
  const hop = $('.hop');
  new IntersectionObserver(e => { const on = e[0].isIntersecting; hop.textContent = on ? 'The shop' : 'After a wreck'; hop.hash = on ? '#shop' : '#wreck'; }, { rootMargin: '-40% 0px 0px 0px' }).observe(panel);

  // on a wide screen the number moves to the side list once the page has one
  new IntersectionObserver(e => $('.reach').classList.toggle('off', e[0].isIntersecting || e[0].boundingClientRect.top < 0), { rootMargin: '0px 0px -30% 0px' }).observe($('.page'));

  const el = id => document.getElementById(id), form = $('.est form'), done = $('.done', form);
  const rules = { n: [v => v.length > 1, 'Please add your name.'], p: [v => v.replace(/\D/g, '').length >= 10, 'Please add all 10 digits.'], v: [v => v.length > 2, 'For example, 2019 Honda Pilot.'], d: [v => v.length > 2, 'A few words is plenty.'] };
  const test = id => { const ok = rules[id][0](el(id).value.trim()); el(id).setAttribute('aria-invalid', !ok); el('e-' + id).textContent = ok ? '' : rules[id][1]; return ok; };
  Object.keys(rules).forEach(id => el(id).addEventListener('input', () => el(id).getAttribute('aria-invalid') === 'true' && test(id)));
  el('d').addEventListener('input', () => { el('d').dataset.own = 1; });
  form.addEventListener('submit', e => {
    e.preventDefault(); done.textContent = '';
    const bad = Object.keys(rules).filter(id => !test(id)); if (bad.length) return el(bad[0]).focus();
    done.innerHTML = 'This is a design preview, so nothing was sent. To schedule your estimate, call <a href="tel:+17702512022">770-251-2022</a>.';
    done.scrollIntoView({ block: 'nearest' });
  });

  /* ------------------------------------------------------------------ begin */
  try { history.replaceState({ q: 'people' }, ''); } catch (e) {}
  qs.people.classList.add('on'); marks();
  if (!start()) root.classList.add('flat');
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; root.classList.add('flat'); if (glide) finish(); });
  layout();
  if (gl && !calm.matches) { glide = { t0: performance.now(), ms: 2100, dir: 1, c0: S.C1, x0: S.rest, first: true }; kick(); }
  if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs(panel.clientHeight - H) > 1) again(); }).observe(panel);
  let rz; const again = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); };
  addEventListener('resize', again); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
})();
