(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const sizes = [9, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 75, 80, 100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 600, 750, 800, 900, 1000, 1250, 1500, 1750, 2000];
  const pos = k => Math.log(k / 9) / Math.log(2000 / 9);
  const range = $('#size'), face = $('#face'), kw = $('#kw'), fit = $('#fit'), ask = $('#ask'), field = $('#k');
  const bands = { d: [9, 2000], g: [25, 275], t: [20, 175], x: [500, 2000] };
  let mine = false;
  range.max = sizes.length - 1;
  const set = i => {
    const k = sizes[i], on = n => k >= bands[n][0] && k <= bands[n][1], name = k.toLocaleString('en-US');
    range.value = i; range.setAttribute('aria-valuetext', name + ' kilowatts');
    kw.textContent = name; face.style.setProperty('--t', pos(k).toFixed(4));
    Object.keys(bands).forEach(n => $$('.b-' + n).forEach(b => b.classList.toggle('on', on(n))));
    const kinds = ['a diesel generator', on('g') && 'a natural gas one', on('t') && 'one on a trailer'].filter(Boolean);
    const list = kinds.length > 1 ? kinds.slice(0, -1).join(', ') + ' or ' + kinds[kinds.length - 1] : 'a diesel generator';
    fit.textContent = `At ${name} kW we can sell you ${list}.` + (on('x') ? ' We have transfer switches that size too.' : '');
    ask.textContent = `Get a quote on ${name} kW`;
    if (mine) { field.value = k; $('#cardkw').textContent = name + ' kW'; }
  };
  set(sizes.indexOf(150)); face.classList.add('start');
  range.addEventListener('input', () => { mine = true; face.classList.remove('start'); set(+range.value); });
  ask.addEventListener('click', () => { field.value = sizes[+range.value]; });

  /* drag the needle itself */
  let held = false;
  const point = e => {
    const m = $$('.meter').find(s => s.getBoundingClientRect().width), d = m.dataset, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.getScreenCTM().inverse());
    const a = Math.atan2(p.x - d.cx, d.cy - p.y) * 180 / Math.PI, t = Math.max(0, Math.min(1, (a - d.a0) / (d.a1 - d.a0)));
    let best = 0; sizes.forEach((k, i) => { if (Math.abs(pos(k) - t) < Math.abs(pos(sizes[best]) - t)) best = i; });
    mine = true; face.classList.remove('start'); if (best !== +range.value || !held) set(best);
  };
  face.addEventListener('pointerdown', e => { point(e); held = true; face.classList.add('grab'); face.setPointerCapture(e.pointerId); });
  face.addEventListener('pointermove', e => { if (held) point(e); });
  ['pointerup', 'pointercancel'].forEach(t => face.addEventListener(t, () => { held = false; face.classList.remove('grab'); }));

  $('#print').addEventListener('click', () => print());
  const menu = $('.dock details'); menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.firstElementChild.focus(); } });

  const form = $('form'), note = $('.note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const need = [...form.elements].filter(i => i.required), bad = need.filter(i => !i.value.trim() || !i.checkValidity());
    need.forEach(i => i.setAttribute('aria-invalid', bad.includes(i)));
    note.classList.toggle('ok', !bad.length);
    if (bad.length) { note.textContent = 'Still need: ' + bad.map(i => i.labels[0].textContent.toLowerCase()).join(', ') + '.'; bad[0].focus(); return; }
    const size = field.value.trim();
    note.textContent = `Thanks, ${$('#n').value.trim().split(' ')[0]}. This is a design preview, so nothing was sent. To talk about ${form.need.value}${size ? ' (' + size + ' kW)' : ''}, call 770-304-0380.`;
    note.focus();
  });
})();
