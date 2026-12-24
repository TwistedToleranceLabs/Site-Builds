(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const tag = document.getElementById('tag'), slot = document.querySelector('.slot');
  const guy = document.createElement('div'); guy.className = 'guy';
  guy.append(document.getElementById('fellow').content.cloneNode(true));

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const drawers = [...document.querySelectorAll('.dw')];
  drawers.forEach(d => {
    const lab = d.querySelector('.lab'), k = d.dataset.k;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lab'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'tag');
    const card = document.createElement('span'); card.className = 'card'; card.append(...lab.childNodes);
    const pull = document.createElement('span'); pull.className = 'pull'; b.append(card, pull);
    const box = document.createElement('div'); box.className = 'box';
    box.innerHTML = '<i class="side l"></i><i class="side r"></i><i class="floor"></i>';
    if (k !== 'ask') for (const row of ['a', 'b']) {
      const s = document.createElement('div'); s.className = 'stuff ' + row; s.setAttribute('aria-hidden', 'true');
      const n = row === 'a' ? 5 : 6;
      for (let i = 0; i < n; i++) {
        const v = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#i-' + k); v.append(u);
        const up = row === 'a' ? 60 + rnd() * 9 : 55 + rnd() * 7;
        v.style.cssText = `left:${(i / (n - 1)) * 74 - 1}%;bottom:${up}%;transform:rotate(${Math.round(rnd() * 130 - 65)}deg)`;
        s.append(v);
      }
      box.append(s);
    }
    box.append(b); lab.replaceWith(box);
    b.addEventListener('click', () => d.classList.contains('open') ? shut() : open(d));
  });

  let cur = null, t;
  const phone = matchMedia('(max-width:860px)');
  const shut = () => {
    if (!cur) return; cur.classList.remove('open'); cur.querySelector('.lab').setAttribute('aria-expanded', 'false');
    guy.classList.remove('up'); tag.hidden = true; cur = null;
  };
  const place = () => {
    if (!cur) return;
    if (phone.matches) {
      const list = [...cur.parentElement.querySelectorAll('.dw')], i = list.indexOf(cur);
      list[Math.min(list.length - 1, Math.floor(i / 3) * 3 + 2)].after(tag);
    } else if (tag.parentElement !== slot) slot.append(tag);
  };
  const open = d => {
    shut(); cur = d; d.classList.add('open'); d.querySelector('.lab').setAttribute('aria-expanded', 'true');
    const b = d.querySelector('.box'); b.insertBefore(guy, b.querySelector('.stuff') || b.lastChild);
    clearTimeout(t); t = setTimeout(() => cur === d && guy.classList.add('up'), still ? 0 : 300);
    place();
    tag.querySelector('h4').innerHTML = d.querySelector('b').innerHTML; tag.querySelector('.t').innerHTML = d.querySelector('.in').innerHTML;
    tag.hidden = false; tag.classList.remove('sw'); void tag.offsetWidth; tag.classList.add('sw');
  };
  addEventListener('resize', place);
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const b = cur.querySelector('.lab'); shut(); b.focus(); } });

  /* aisle signs open the first drawer of their aisle */
  document.querySelectorAll('.signs a:not(.hrs)').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const bay = document.querySelector(a.getAttribute('href')), d = bay.querySelector('.dw');
    open(d);
    const r = bay.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * .55) scrollTo({ top: scrollY + r.top - 90, behavior: still ? 'auto' : 'smooth' });
    d.querySelector('.lab').focus({ preventScroll: true });
  }));

  /* he pops out once the name has settled */
  const first = drawers.find(d => d.dataset.k === (phone.matches ? 'nut' : 'ask'));
  if (still) open(first); else setTimeout(() => cur || open(first), 1500);

  /* he keeps an eye on you */
  const wings = [...document.querySelectorAll('.wing')];
  if (!still) addEventListener('pointermove', e => wings.forEach(w => {
    const r = w.getBoundingClientRect(); if (!r.width || r.bottom < -50 || r.top > innerHeight + 50) return;
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * .48), l = Math.hypot(x, y) || 1, m = Math.min(1, l / 90);
    w.querySelector('.pup').style.transform = `translate(${x / l * 6 * m}px,${y / l * 5 * m}px)`;
  }), { passive: true });

  const peek = document.querySelector('.peek');
  const duck = () => { peek.classList.add('duck'); clearTimeout(peek.t); peek.t = setTimeout(() => peek.classList.remove('duck'), 1100); };
  peek.addEventListener('pointerenter', duck); peek.addEventListener('click', duck);

  /* bolt gauge: a US quarter is 0.955 inch across, so matching one tells us the size of an inch on this screen */
  const g = document.querySelector('.gauge'), q = document.getElementById('q'), ans = g.querySelector('.ans'), slots = [...g.querySelectorAll('.lanes button')];
  const fit = () => g.style.setProperty('--in', q.value / .955 + 'px');
  if (matchMedia('(pointer:coarse)').matches || innerWidth < 600) { q.max = 165; q.value = 146; }
  q.addEventListener('input', fit); fit();
  slots.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', b.dataset.s + ' inch'); b.addEventListener('click', () => {
    slots.forEach(x => x.setAttribute('aria-pressed', x === b));
    ans.innerHTML = `Looks like ${b.dataset.s} inch. Bring it with you to be sure of the thread, or call <a href="tel:+17702510418">770-251-0418</a>.`;
  }); });

  document.querySelectorAll('[data-until]').forEach(n => { if (new Date() > new Date(n.dataset.until + 'T00:00')) n.remove(); });
})();
