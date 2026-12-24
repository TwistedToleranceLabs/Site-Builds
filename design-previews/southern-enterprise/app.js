(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const sec = $('#scale'), n = x => Math.round(x).toLocaleString('en-US');
  const words = { park: a => { const c = Math.max(1, Math.round(a / 162)); return c + (c === 1 ? ' parking space' : ' parking spaces'); }, tennis: a => { const t = Math.round(a / 280.8) / 10; return t < .1 ? 'a corner of a tennis court' : t + (t === 1 ? ' tennis court' : ' tennis courts'); } };

  /* measure in */
  $$('[data-set]').forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.set; sec.dataset.m = m;
    sec.classList.remove('sw'); void sec.offsetWidth; sec.classList.add('sw');
    $$('[data-set]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.ct').forEach(c => { c.textContent = c.dataset[m]; });
    show();
  }));

  /* your slab */
  const lot = $('#lot'), mine = $('#mine'), grip = $('#grip'), len = $('#len'), wid = $('#wid');
  let L = 80, B = 40;
  const ft = () => $('.slab').getBoundingClientRect().width / 118.32;
  const room = () => { const f = ft(), r = lot.getBoundingClientRect(), o = innerWidth > 560 ? 20 : 8; return [Math.floor(r.width / f - o), Math.floor(r.height / f - o)]; };
  const fleet = $('#fleet'); fleet.querySelectorAll('use').forEach(u => u.remove());
  const trucks = yd => {
    const t = Math.max(1, Math.ceil(yd / 10)), k = Math.min(18, t), have = fleet.querySelectorAll('use');
    $('#loads').textContent = `That’s around ${t} mixer ${t === 1 ? 'load' : 'loads'} at 10 yards each.`;
    for (let i = have.length - 1; i >= k; i--) have[i].remove();
    for (let i = have.length; i < k; i++) { const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#mx'); u.setAttribute('x', i * 73.5); u.setAttribute('class', 'in-t'); fleet.append(u); }
  };
  const show = () => {
    const [mx, my] = room(), a = L * B, fits = L <= mx && B <= my;
    const k = fits ? 1 : Math.min(mx / L, my / B);
    mine.style.setProperty('--l', L * k); mine.style.setProperty('--b', B * k);
    $('#sf').textContent = n(a) + ' SF';
    trucks(Math.round(a / 81));
    const s = $('#says'); s.textContent = '';
    const b = document.createElement('b'); b.textContent = n(a) + ' SF'; s.append(b, ` is about ${words[sec.dataset.m](a)}. At four inches thick you’d need around ${n(a / 81)} cubic yards, before waste.` + (fits ? '' : ' It’s too big for this screen, so we shrank the drawing.'));
  };
  const set = (l, b, typed) => { L = Math.max(8, Math.min(400, Math.round(l) || 8)); B = Math.max(8, Math.min(400, Math.round(b) || 8)); if (!typed) { len.value = L; wid.value = B; } show(); };
  [len, wid].forEach(i => { i.addEventListener('input', () => set(+len.value, +wid.value, true)); i.addEventListener('change', () => set(+len.value, +wid.value)); });
  grip.addEventListener('pointerdown', e => {
    e.preventDefault(); grip.focus({ preventScroll: true }); grip.setPointerCapture(e.pointerId);
    const r = mine.getBoundingClientRect(), f = ft(), dx = e.clientX - r.right, dy = e.clientY - r.bottom;
    const mv = m => { const [mx, my] = room(); set(Math.min(mx, (m.clientX - dx - r.left) / f), Math.min(my, (m.clientY - dy - r.top) / f)); };
    const up = () => { grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up); };
    grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
  });
  grip.addEventListener('keydown', e => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (!d) return;
    e.preventDefault(); const k = e.shiftKey ? 10 : 2; set(L + d[0] * k, B + d[1] * k);
  });
  addEventListener('resize', show); show();
  $('#ask').addEventListener('click', () => { $('#z').value = `${L} x ${B} ft, ${n(L * B)} SF`; });

  const menu = $('.dock details'); menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.firstElementChild.focus(); } });

  /* form */
  const form = $('form'), note = $('.note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const need = [...form.elements].filter(i => i.required), bad = need.filter(i => !i.value.trim() || !i.checkValidity());
    need.forEach(i => i.setAttribute('aria-invalid', bad.includes(i)));
    note.classList.toggle('ok', !bad.length);
    if (bad.length) { note.textContent = 'Still need: ' + bad.map(i => i.labels[0].textContent.toLowerCase()).join(', ') + '.'; bad[0].focus(); return; }
    note.textContent = `Thanks, ${$('#n').value.trim().split(/\s+/)[0]}. This is a design preview, so nothing was sent. Call SEG at 404-434-0423.`; note.focus();
  });
})();
