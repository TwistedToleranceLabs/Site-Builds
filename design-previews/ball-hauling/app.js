(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  /* cones: they watch the pointer, hop when touched, and the first one paints himself */
  const cones = $$('.cone');
  addEventListener('pointermove', e => cones.forEach(c => {
    const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const dx = e.clientX - (r.left + Math.min(r.width, r.height) * .45), dy = e.clientY - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90);
    c.querySelector('.pup').style.transform = `translate(${(dx / d * 4.5 * k).toFixed(1)}px,${(dy / d * 4 * k).toFixed(1)}px)`;
  }), { passive: true });
  const replay = (el, cls) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
  const self = $('.s4 .cone'), coats = ['#ffffff', '#f7cf1d', '#1c1d1f']; let coat = 0;
  self.classList.add('self');
  $('.s4 .tap').addEventListener('click', () => { coat = (coat + 1) % 3; self.style.setProperty('--c', coats[coat]); replay(self, 'self'); });
  const watcher = $('.watcher .cone'); $('.watcher').addEventListener('click', () => replay(watcher, 'hop'));

  /* fix this lot */
  const lot = $('#lotsvg'), say = $('#say'), all = $('#all'), order = ['haul', 'patch', 'crack', 'pour', 'seal', 'stripe'];
  const needs = { seal: ['patch', 'crack'], stripe: ['patch', 'crack', 'seal'] };
  const line = { haul: 'Dirt pile’s gone.', patch: 'Potholes cut out and patched.', crack: 'Cracks are filled.', pour: 'New sidewalk’s poured.', seal: 'Sealcoat’s down.', stripe: 'Lines are painted.' };
  const done = new Set(); let busy = 0;
  const paint = () => {
    order.forEach(j => { lot.classList.toggle('d-' + j, done.has(j)); const b = $(`[data-job=${j}]`); b.closest('li').classList.toggle('did', done.has(j)); b.setAttribute('aria-pressed', done.has(j)); });
    all.textContent = done.size === 6 ? 'Wear it out again' : 'Do the whole lot';
  };
  const wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));
  const run = async list => {
    const me = ++busy;
    for (const j of list) { if (me !== busy) return; if (done.has(j)) continue; done.add(j); paint(); say.textContent = line[j]; await wait(j === 'haul' ? 1900 : j === 'crack' || j === 'seal' ? 1200 : 750); }
    if (me !== busy) return;
    if (done.size === 6) { await wait(900); if (me !== busy) return; say.textContent = 'Done. That’s a whole lot better.'; }
    replay(watcher, 'hop');
  };
  paint(); void lot.getBoundingClientRect(); lot.classList.add('live');
  order.forEach(j => $(`[data-job=${j}]`).addEventListener('click', () => {
    if (done.has(j)) { busy++; [j, ...order.filter(k => (needs[k] || []).includes(j))].forEach(k => done.delete(k)); paint(); say.textContent = 'Okay, back how it was.'; return; }
    const first = (needs[j] || []).filter(k => !done.has(k));
    run([...first, j]).then(() => { if (first.length && done.has(j) && done.size < 6) say.textContent = line[j] + j === 'stripe' ? ' We patched and sealed it first.' : ' We did the patching and cracks first.'; });
  }));
  all.addEventListener('click', () => { if (done.size === 6) { busy++; done.clear(); paint(); say.textContent = 'Tap one job or have us do all six.'; } else run(order); });

  /* the aisle: he stripes it as you scroll */
  const aisle = $('.aisle'), pusher = $('.aisle .cone'); let rest;
  const roll = () => {
    const r = aisle.getBoundingClientRect(), span = innerWidth - (innerWidth > 760 ? 330 : 210);
    const t = calm.matches ? 1 : Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .75)));
    const x = -60 + t * (span + 60), was = +aisle.style.getPropertyValue('--x') || 0;
    if (Math.abs(x - was) < .5) return;
    aisle.style.setProperty('--x', x.toFixed(1));
    if (!calm.matches) { pusher.classList.add('walk'); clearTimeout(rest); rest = setTimeout(() => pusher.classList.remove('walk'), 220); }
  };
  roll(); let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; roll(); }); }, { passive: true }); addEventListener('resize', roll);

  const menu = $('.dock details'); menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.firstElementChild.focus(); } });

  /* form: whoever is asking gets their own stall, stencilled as they type */
  const who = $('#who'), first = () => $('#n').value.trim().split(/\s+/)[0];
  $('#n').addEventListener('input', () => { who.textContent = (first() || 'You').slice(0, 12); });
  const form = $('form'), note = $('.note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const need = [...form.elements].filter(i => i.required), bad = need.filter(i => !i.value.trim());
    need.forEach(i => i.setAttribute('aria-invalid', bad.includes(i)));
    note.classList.toggle('ok', !bad.length);
    if (bad.length) { note.textContent = 'Still need: ' + bad.map(i => i.labels[0].textContent.toLowerCase().replace('?', '')).join(', ') + '.'; bad[0].focus(); return; }
    note.textContent = `Thanks, ${first()}, we painted you a spot. This is a design preview, so nothing was sent. Call us at 404-509-8942.`; note.focus();
  });
})();
