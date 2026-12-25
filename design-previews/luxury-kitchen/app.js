(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, set = $('#set'), book = $('#book'), now = $('#now');
const spreads = $$('.spread').map((s, i) => { const p = $$('.page', s); return i ? p : [null, p[0]]; });
const pages = $$('.page');
const single = matchMedia('(max-width:899px),(max-aspect-ratio:11/10)');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let at = 0, turn = null, raf = 0;            // at = spread index, or page index when one page shows

const add = (cls, to = book, first) => { const e = document.createElement('div'); e.className = cls; first ? to.prepend(e) : to.append(e); return e; };
add('board board-r', book, 1); add('board board-l', book, 1);
const castL = add('cast cast-l'), castR = add('cast cast-r');

const last = () => (single.matches ? pages.length : spreads.length) - 1;
const L = i => single.matches ? null : spreads[i][0], R = i => single.matches ? pages[i] : spreads[i][1];
const spreadOf = i => single.matches ? Math.ceil(i / 2) : i;
const indexOf = page => { const k = pages.indexOf(page); return single.matches ? k : Math.ceil(k / 2); };
const title = i => { const s = spreads[i]; return (s.find(p => p && p.id) || s[1]).dataset.name; };

/* page edges */
const mk = side => spreads.map((_, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'edge'; b.innerHTML = '<span></span>';
  b.firstChild.textContent = title(i); b.setAttribute('aria-label', 'Turn to: ' + title(i));
  b.onclick = () => { go(i, true); }; side.append(b); return b; });
const edL = mk($('#edgesL')), edR = mk($('#edgesR'));
function edges(i) {
  const s = spreadOf(i);
  edL.forEach((b, k) => b.hidden = k >= s); edR.forEach((b, k) => b.hidden = k <= s);
  set.style.setProperty('--le', s); set.style.setProperty('--re', spreads.length - 1 - s);
}
const shift = v => single.matches ? set.style.removeProperty('--shift') : set.style.setProperty('--shift', v);

function show(list) { pages.forEach(p => { const on = list.includes(p); p.classList.toggle('show', on); p.classList.toggle('off', !on); }); }
function warm(i) { [i - 1, i, i + 1, i + 2].forEach(k => { if (k < 0 || k > last()) return; [L(k), R(k)].forEach(p => p && $$('img', p).forEach(m => { m.loading = 'eager'; m.decode && m.decode().catch(() => {}); })); }); }
function rest(i, say) {
  at = i; show([L(i), R(i)].filter(Boolean)); edges(i); set.classList.toggle('shut', i === 0); shift(i ? 0 : -.5);
  castL.style.opacity = castR.style.opacity = 0;
  const name = single.matches ? pages[i].dataset.name : title(i);
  now.textContent = i ? name : 'Open the book';
  $('#prev').disabled = i === 0; $('#next').disabled = i === last();
  if (say) { const id = (single.matches ? pages[i] : spreads[i].find(p => p && p.id) || {}).id; history.replaceState(null, '', i && id ? '#' + id : location.pathname + location.search); }
  warm(i);
}

/* A leaf is cut into upright strips, each hinged on the one before, so the sheet can bend. */
function face(page, i, n, w, h, back) {
  const f = document.createElement('div'), sw = w / n; f.className = 'face';
  f.style.width = sw + 1.5 + 'px';
  if (back) f.style.transform = `translateX(-1.5px) rotateY(180deg)`;
  if (page) {
    const inn = document.createElement('div'); inn.className = 'in';
    inn.style.cssText = `width:${w}px;height:${h}px;left:${back ? -(w - (i + 1) * sw) : -i * sw}px`;
    const c = page.cloneNode(true); c.style.animation = 'none'; c.classList.add('show'); c.classList.remove('off');
    $$('[id]', c).forEach(e => e.removeAttribute('id')); c.removeAttribute('id');
    $$('.plate', c).forEach(e => e.style.animation = 'none');
    const a = $$('input', page); $$('input', c).forEach((e, k) => { e.removeAttribute('name'); e.value = a[k].value; e.checked = a[k].checked; });
    inn.append(c); f.append(inn);
  }
  const lit = document.createElement('i'); f.append(lit); return { f, lit };
}
function begin(to) {
  const from = at, lo = Math.min(from, to), hi = Math.max(from, to), one = single.matches;
  const front = R(lo), back = L(hi);
  if (one) { show([front]); }
  const w = pages[0].offsetWidth || $('.page.show').offsetWidth, h = Math.max(front.offsetHeight, book.offsetHeight);
  show([L(lo), R(hi)].filter(Boolean));
  const board = lo === 0, n = board ? 1 : one ? 7 : 12, leaf = add('leaf'); leaf.setAttribute('aria-hidden', 'true'); leaf.inert = true;
  leaf.style.height = h + 'px';
  const x0 = one ? 0 : w; leaf.style.perspectiveOrigin = x0 + 'px 42%';
  let host = leaf; const segs = [];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'seg'; s.style.width = w / n + 'px';
    const a = face(front, i, n, w, h), b = face(back, i, n, w, h, true); s.append(a.f, b.f); host.append(s); host = s;
    segs.push({ s, a, b, x: i ? w / n : x0 });
  }
  leaf.style.cursor = '';
  turn = { from, to, lo, hi, leaf, segs, w, board, one, p: from < to ? 0 : 1, dir: Math.sign(to - from), flipped: null };
  set.classList.remove('shut'); draw(turn.p);
}
const bell = (a, c, w) => Math.exp(-(((a - c) / w) ** 2));
/* shade and gloss for one angle of coated paper, as a single color laid over the strip */
function tone(a, at, gloss) {
  const r = Math.max(0, Math.sin(a * Math.PI / 180)), d = .3 * r, l = gloss * bell(a, at, 17) * Math.min(1, r * 2), al = 1 - (1 - d) * (1 - l);
  const v = al ? Math.round(255 * l / al) : 0; return `rgba(${v},${v},${v},${al.toFixed(3)})`;
}
function draw(p) {
  const t = turn; t.p = p; const n = t.segs.length, lag = t.board ? 0 : t.one ? .22 : .3; let prev = 0;
  const bend = i => 180 * clamp(p * (1 + lag) - lag * (1 - (n > 1 ? i / (n - 1) : 1)));
  t.segs.forEach((g, i) => {
    const a = bend(i), a0 = (a + bend(Math.max(0, i - 1))) / 2, a1 = (a + bend(Math.min(n - 1, i + 1))) / 2;
    g.s.style.transform = `translateX(${g.x}px) rotateY(${-(a - prev)}deg)`; prev = a;
    if (a < 91) g.a.lit.style.background = `linear-gradient(90deg,${tone(a0, 40, t.board ? .06 : .24)},${tone(a1, 40, t.board ? .06 : .24)})`;
    if (a > 89) g.b.lit.style.background = `linear-gradient(270deg,${tone(a0, 146, t.board ? .06 : .2)},${tone(a1, 146, t.board ? .06 : .2)})`;
  });
  const k = Math.sin(clamp(p) * Math.PI);
  castR.style.opacity = p < .62 ? k * .9 : k * .5; castL.style.opacity = p > .4 ? k * .8 : k * .15;
  if (t.board) { shift(-.5 * (1 - p)); set.classList.toggle('shut', p < .9); }
  const f = p > .5; if (f !== t.flipped) { t.flipped = f; edges(f ? t.hi : t.lo); }
}
function finish(i, say = true) {
  cancelAnimationFrame(raf); if (turn) { turn.leaf.remove(); turn = null; }
  rest(i, say); if (single.matches && scrollY > 0 && document.scrollingElement.scrollHeight > innerHeight + 4) scrollTo({ top: 0, behavior: 'instant' });
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function run(target, ms, done, fn = ease) {
  cancelAnimationFrame(raf); const a = turn.p, t0 = performance.now(); target = clamp(target);
  const f = t => { const q = clamp((t - t0) / ms); draw(a + (target - a) * fn(q)); if (q < 1) raf = requestAnimationFrame(f); else done && done(); }; raf = requestAnimationFrame(f);
}
let peek = false;
function go(i, focus) {
  i = clamp(i, 0, last()); if (turn) { const t = turn; finish(peek ? t.from : t.to); peek = false; }
  if (i === at) return;
  const end = () => { finish(i); if (focus) book.focus({ preventScroll: true }); };
  if (calm.matches) return end();
  begin(i); run(turn.dir > 0 ? 1 : 0, turn.one ? 720 : turn.board ? 1250 : 1080, end);
}
const step = d => go((turn && !peek ? turn.to : at) + d);
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);

/* links inside the book */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const p = document.getElementById(a.hash.slice(1)); if (!p) return;
  e.preventDefault(); if (a.classList.contains('skip')) finish(indexOf(p)); else go(indexOf(p)); book.focus({ preventScroll: true });
});
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (d) { e.preventDefault(); step(d); } else if (e.key === 'Home') { e.preventDefault(); go(0); } else if (e.key === 'End') { e.preventDefault(); go(last()); }
});
/* trackpad and wheel: sideways always turns; up and down turns only when there is nothing to scroll */
let wheelAt = 0, sum = 0;
addEventListener('wheel', e => {
  if (e.ctrlKey) return; const side = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = side ? e.deltaX : e.deltaY;
  if (!side && document.scrollingElement.scrollHeight > innerHeight + 4) return;
  const t = e.timeStamp; if (t - wheelAt > 220) sum = 0; const quiet = t - wheelAt; wheelAt = t;
  if (turn && !peek) return; if (sum === null && quiet < 220) return; sum = (sum || 0) + d;
  if (Math.abs(sum) > 50) { step(Math.sign(sum)); sum = null; }
}, { passive: true });

/* taking hold of a page */
let hold = null;
const zone = e => { // which way a press here would turn: 1, -1 or 0
  if (e.target.closest('a,button,input,label,form,legend')) return 0;
  const p = e.target.closest('.page'); if (!p) return 0; const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
  if (at === 0) return 1; if (single.matches) return x > .68 ? 1 : x < .26 ? -1 : 0;
  return p.classList.contains('left') ? (x < .4 ? -1 : 0) : (x > .6 && at < last() ? 1 : 0);
};
book.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('input,button,a,label')) return; const z = zone(e);
  if (e.pointerType === 'mouse' && !z) return;
  hold = { id: e.pointerId, x: e.clientX, y: e.clientY, z, t: e.timeStamp, live: false, mouse: e.pointerType === 'mouse' };
  if (hold.mouse) e.preventDefault();
});
addEventListener('pointermove', e => {
  if (!hold) { if (e.pointerType === 'mouse') hover(e); return; }
  if (e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
  if (!hold.live) {
    if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (turn) { finish(peek ? turn.from : turn.to); peek = false; }
    const to = at + (dx < 0 ? 1 : -1); if (to < 0 || to > last() || calm.matches) { hold.dead = true; if (!calm.matches) return; }
    hold.live = true; hold.dir = dx < 0 ? 1 : -1; hold.x0 = e.clientX; if (!calm.matches) begin(to); book.classList.add('drag');
    try { book.setPointerCapture(hold.id); } catch (x) {}
  }
  hold.vx = (e.clientX - (hold.lx ?? e.clientX)) / Math.max(1, e.timeStamp - (hold.lt ?? 0)); hold.lx = e.clientX; hold.lt = e.timeStamp;
  if (turn) { const q = clamp((e.clientX - hold.x0) * -hold.dir / (turn.w * (turn.one ? 1.15 : 1.8)), 0, 1); draw(hold.dir > 0 ? q : 1 - q); }
});
// once a page is in the hand the browser must not treat the swipe as a scroll, or it swallows the next tap
book.addEventListener('touchmove', e => { if (hold && hold.live && e.cancelable) e.preventDefault(); }, { passive: false });
const drop = e => {
  if (!hold || e.pointerId !== hold.id) return; const h = hold; hold = null; book.classList.remove('drag');
  if (!h.live) {
    if (e.type === 'pointerup' && h.z && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 9 && !String(getSelection())) step(h.z); return; }
  if (!turn) return h.live && calm.matches && e.type === 'pointerup' ? step(h.dir) : 0;
  const t = turn, q = t.dir > 0 ? t.p : 1 - t.p, on = e.type === 'pointerup' && (q > .42 || (h.vx || 0) * -h.dir > .35);
  const left = on ? 1 - q : q; run((on ? t.dir > 0 : t.dir < 0) ? 1 : 0, 260 + 620 * left, () => finish(on ? t.to : t.from), x => 1 - (1 - x) ** 3);
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

/* the lower corner lifts when a hand comes near it */
function hover(e) {
  if (single.matches) return;
  const inBook = book.contains(e.target) ? zone(e) : 0; book.classList.toggle('next', inBook > 0); book.classList.toggle('back', inBook < 0);
  if (calm.matches || (turn && !peek)) return;
  let want = 0; if (at > 0 && inBook) { const r = book.getBoundingClientRect(), d = inBook > 0 ? r.right - e.clientX : e.clientX - r.left; if (d < 110 && r.bottom - e.clientY < 190) want = inBook; }
  if (want && !turn) { peek = true; begin(at + want); run(want > 0 ? .075 : .925, 380, null, x => 1 - (1 - x) ** 3); }
  else if (!want && turn && peek) { const t = turn; peek = 'down'; run(t.dir > 0 ? 0 : 1, 260, () => { peek = false; finish(t.from); }); }
}

/* folded corners go on the appointment */
const folds = $$('.fold'), kept = $('#kept'), ask = kept.textContent;
folds.forEach(b => b.onclick = () => {
  const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.firstElementChild.textContent = on ? 'Folded' : 'Fold this corner';
  const s = spreads.findIndex(x => x.includes(b.closest('.page'))); edL[s].classList.toggle('kept', on); edR[s].classList.toggle('kept', on);
  const names = folds.filter(f => f.getAttribute('aria-pressed') === 'true').map(f => f.dataset.item);
  kept.textContent = names.length ? 'Pages you folded: ' + names.join(', ') + '.' : ask;
});

const form = $('#form'), msg = $('#msg');
form.onsubmit = e => {
  e.preventDefault(); let bad = null;
  $$('input[required]', form).forEach(i => { const ok = i.checkValidity() && (i.type !== 'tel' || i.value.replace(/\D/g, '').length > 9); i.setAttribute('aria-invalid', !ok); if (!ok && !bad) bad = i; });
  form.classList.toggle('done', !bad);
  if (bad) { msg.textContent = { n: 'Please add your name.', t: 'Please add a phone number with the area code.', e: 'Please check the email address.', d: 'Please pick a date.' }[bad.id]; bad.focus(); return; }
  msg.innerHTML = 'This is a design preview, so nothing was sent. To book, call <a href="tel:+17707557232">770-755-7232</a>.';
};

/* start, and when the window changes shape */
function place() { const id = location.hash.slice(1), p = id && document.getElementById(id); rest(p && p.classList.contains('page') ? indexOf(p) : 0); }
single.addEventListener('change', () => {
  const p = pages.find(x => x.classList.contains('show') && x.id) || pages.find(x => x.classList.contains('show')); cancelAnimationFrame(raf); if (turn) { turn.leaf.remove(); turn = null; } peek = false; rest(indexOf(p)); });
addEventListener('resize', () => { if (turn) { const t = turn.to; finish(peek ? turn.from : t); peek = false; } });
addEventListener('hashchange', place); place();
})();
