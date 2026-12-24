(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const stage = $('#stage'), ram = $('#ram'), oil = $('#cap-oil'), door = $('.door');
  const STROKE = 465, HH = () => $('.head').offsetHeight;
  const wide = matchMedia('(min-width:901px) and (min-height:600px) and (max-aspect-ratio:22/10)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const arts = $$('.tabs article');
  let ext = -1;

  const setStroke = t => {
    t = Math.max(0, Math.min(1, t)); if (t === ext) return; ext = t;
    const x = STROKE * t;
    ram.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    oil.setAttribute('width', x.toFixed(1));
    door.style.transform = `translateX(${x / 1440 * innerWidth}px)`;
  };
  const pick = part => {
    arts.forEach(a => { const on = a.dataset.part === part; a.classList.toggle('on', on); a.querySelector('button').setAttribute('aria-pressed', on); });
    $$('.part').forEach(p => p.classList.toggle('on', p.dataset.part === part));
    $$('[data-l]').forEach(p => p.classList.toggle('on', p.dataset.l === part));
  };
  const travel = () => stage.offsetHeight - (innerHeight - HH());
  const open = () => { if (root.classList.contains('run') && ext < .98) scrollTo({ top: stage.offsetTop - HH() + travel() * .86, behavior: 'smooth' }); };

  const draw = () => {
    if (calm.matches) return setStroke(1);
    const r = stage.getBoundingClientRect();
    if (wide.matches) return setStroke((HH() - r.top) / (travel() * .84));
    // upright drawing: the rod runs out while the parts list goes by
    const c = $('.parts').getBoundingClientRect(), view = innerHeight - HH();
    setStroke((view * .55 - (c.top - HH())) / Math.max(1, c.height - view * .45));
    const mid = innerHeight * .45;
    let best = arts[0]; arts.forEach(a => { if (a.getBoundingClientRect().top < mid) best = a; });
    if (!best.classList.contains('on')) pick(best.dataset.part);
  };
  const mode = () => { root.classList.toggle('wide', wide.matches); root.classList.toggle('run', wide.matches && !calm.matches); ext = -1; draw(); };

  pick('barrel'); mode();
  let q = false; addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; draw(); }); } }, { passive: true });
  addEventListener('resize', mode); calm.addEventListener('change', mode);

  arts.forEach(a => a.querySelector('button').addEventListener('click', () => { pick(a.dataset.part); }));
  arts.forEach(a => a.querySelector('button').addEventListener('focus', open));
  $$('.cyl [data-part],.cyl [data-l]').forEach(p => p.addEventListener('click', () => {
    const id = p.dataset.part || p.dataset.l; pick(id);
    if (wide.matches) open(); else arts.find(a => a.dataset.part === id).scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  }));

  const rail = $('.rail'), go = $$('[data-go]');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { rail.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '900px' }).observe(rail);
  const ends = () => { go[0].disabled = rail.scrollLeft < 8; go[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
  go.forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: b.dataset.go * rail.clientWidth * .6, behavior: calm.matches ? 'auto' : 'smooth' })));
  rail.addEventListener('scroll', ends, { passive: true }); ends();

  /* push = bore area x pressure */
  const bore = $('#boresize'), psi = $('#psi'), n = x => x.toLocaleString('en-US');
  const push = () => {
    const b = +bore.value, p = +psi.value, lb = Math.PI / 4 * b * b * p, t = lb / 2000, k = Math.max(1, Math.round(lb / 5000));
    $('#tons').textContent = t < 100 ? t.toFixed(1) : Math.round(t); $('#pist').style.setProperty('--b', b);
    $('#bv').textContent = b + ' in.'; $('#pv').textContent = n(p) + ' PSI';
    bore.setAttribute('aria-valuetext', b + ' inches'); psi.setAttribute('aria-valuetext', n(p) + ' PSI');
    $('#fsay').textContent = `${b === 8 || b === 11 || b === 8.5 || b === 11.5 ? "An" : "A"} ${b} inch bore at ${n(p)} PSI pushes about ${n(Math.round(lb / 100) * 100)} pounds, which is like picking up ${k > 1 ? k + ' trucks at 5,000 pounds apiece' : 'one small truck'}.`;
  };
  [bore, psi].forEach(i => i.addEventListener('input', push)); push();
  $('#use').addEventListener('click', () => { const m = $('#m'), line = `${bore.value} inch bore, ${n(+psi.value)} PSI. `; m.value = line + m.value.replace(/^[\d.]+ inch bore, [\d,]+ PSI\. /, ''); $('form').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); m.focus({ preventScroll: true }); });

  const menu = $('.dock details'); menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.firstElementChild.focus(); } });

  const form = $('form'), note = $('.note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [...form.elements].filter(i => i.required && !i.value.trim());
    [...form.elements].forEach(i => i.required && i.setAttribute('aria-invalid', bad.includes(i)));
    note.classList.toggle('ok', !bad.length);
    if (bad.length) { note.textContent = 'Still need: ' + bad.map(i => i.labels[0].textContent.toLowerCase().replace(/\?$/, '')).join('; ') + '.'; return bad[0].focus(); }
    note.textContent = `Got it, ${$('#n').value.trim().split(/\s+/)[0]}. This is a design preview, so nothing was sent. Call the shop at (770) 683-0666.`; note.focus();
  });
})();
