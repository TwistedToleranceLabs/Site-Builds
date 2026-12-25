(() => {
  const root = document.documentElement, live = root.classList.contains('live');
  const mix = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const soft = t => t * t * (3 - 2 * t);

  if (live) {
    const pieces = [...document.querySelectorAll('.piece')].map(el => ({
      el, stage: el.querySelector('.stage'), slot: el.querySelector('.slot'), img: el.querySelector('img'), p: -1
    }));

    // Where the photograph starts, and where it rests. Native pixels in, screen pixels out. Never above true size.
    const measure = o => {
      const cs = getComputedStyle(o.el), n = k => parseFloat(cs.getPropertyValue(k));
      const w = +o.img.getAttribute('width'), h = +o.img.getAttribute('height');
      const W = o.stage.clientWidth, H = o.stage.clientHeight;
      o.slot.style.position = 'absolute';
      const a = o.stage.getBoundingClientRect(), r = o.slot.getBoundingClientRect();
      const s0 = n('--s');
      let x0 = W * n('--ax') - n('--fx') * s0, y0 = H * n('--ay') - n('--fy') * s0;
      const open = cs.getPropertyValue('--open').trim().split(/\s+/).map(Number);
      const slim = open.length === 4;
      if (!slim) { x0 = Math.min(0, Math.max(W - w * s0, x0)); y0 = Math.min(0, Math.max(H - h * s0, y0)); }
      const s1 = Math.max(r.width / w, r.height / h);
      const at = getComputedStyle(o.img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const x1 = r.left - a.left + (r.width - w * s1) * at[0], y1 = r.top - a.top + (r.height - h * s1) * at[1];
      const cx = (r.left - a.left - x1) / s1, cy = (r.top - a.top - y1) / s1;
      const rest = [cy, w - cx - r.width / s1, h - cy - r.height / s1, cx].map(v => Math.max(0, v));
      const start = slim ? [open[1], w - open[0] - open[2], h - open[1] - open[3], open[0]] : [0, 0, 0, 0];
      Object.assign(o, { s0, s1, x0, y0, x1, y1, start, rest, slim });
      o.slot.style.position = 'static';
      o.top = o.el.offsetTop; o.run = o.el.offsetHeight - H; o.p = -1;
    };

    const draw = (o, p) => {
      const e = soft(p), s = o.s0 * Math.pow(o.s1 / o.s0, e);
      const t = Math.abs(o.s1 - o.s0) < .002 ? e : (s - o.s0) / (o.s1 - o.s0);
      o.img.style.transform = `translate(${mix(o.x0, o.x1, t)}px,${mix(o.y0, o.y1, t)}px) scale(${s})`;
      const c = o.start.map((v, i) => mix(v, o.rest[i], e));
      o.img.style.clipPath = c.some(v => v > .5) ? `inset(${c.map(v => v.toFixed(1) + 'px').join(' ')})` : 'none';
      o.el.classList.toggle('seen', p > .82);
    };

    // Fetch each photograph well before it is needed, so no piece arrives empty
    const ahead = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.querySelector('img').loading = 'eager'; ahead.unobserve(x.target); }
    }), { rootMargin: '300% 0px' });
    pieces.forEach(o => ahead.observe(o.el));

    let shown = scrollY, going = 0;
    const frame = () => {
      const y = scrollY, d = y - shown;
      shown = Math.abs(d) < .5 || Math.abs(d) > innerHeight * 1.5 ? y : shown + d * .22;
      for (const o of pieces) {
        const p = lim(((shown - o.top) / o.run - .03) / .72, 0, 1);
        if (p !== o.p) { o.p = p; draw(o, p); }
      }
      going = shown === y ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => { if (!going) going = requestAnimationFrame(frame); };
    const all = () => { pieces.forEach(measure); shown = scrollY; frame(); };
    all();
    addEventListener('scroll', wake, { passive: true });
    let wide = innerWidth, tall = innerHeight;
    addEventListener('resize', () => {   // a phone's sliding address bar is not a new size
      if (innerWidth === wide && Math.abs(innerHeight - tall) < 130 && matchMedia('(pointer: coarse)').matches) return;
      wide = innerWidth; tall = innerHeight; all();
    });
    // Tabbing to a link inside a piece brings the whole piece into view first
    pieces.forEach(o => o.el.querySelector('.cap').addEventListener('focusin', () => {
      if (o.p < .82) scrollTo(0, o.top + o.run * .85);
    }));
  }

  // The corner tag waits until the big label has gone by
  const label = document.querySelector('.label');
  new IntersectionObserver(l => root.classList.toggle('top', l[l.length - 1].isIntersecting), { rootMargin: '-90px 0px' }).observe(label);

  // The form shows the metal you are asking about, at true size
  const near = {
    'Horseshoe pendant': ['horseshoe', 720, 1130], 'Patterned band': ['grain', 1085, 600], 'Snaffle-bit earrings': ['horsebit', 760, 960],
    'Octagon ring and bands': ['octagon', 554, 277], 'Wave band': ['wave', 415, 408], 'Woven collar': ['woven', 644, 940], 'Something made for me': ['wave', 415, 408]
  };
  const pick = document.getElementById('piece'), bit = document.querySelector('.detail img');
  const show = () => {
    const [f, x, y] = near[pick.value], src = `img/${f}.webp`, big = document.querySelector(`.piece img[src="${src}"]`);
    if (bit.getAttribute('src') !== src) bit.src = src;
    bit.width = big.getAttribute('width'); bit.height = big.getAttribute('height');
    bit.style.transform = `translate(${-x}px,${-y}px)`;
  };
  pick.addEventListener('change', show); show();
  document.querySelectorAll('[data-piece]').forEach(a => a.addEventListener('click', () => { pick.value = a.dataset.piece; show(); }));

  const form = document.querySelector('form'), done = form.querySelector('.done');
  const need = { idea: 'Tell us a little about it.', who: 'Please add your name.', reach: 'Add a phone number or an email address.' };
  const good = { reach: v => /\S+@\S+\.\S+/.test(v) || v.replace(/\D/g, '').length >= 10 };
  const test = id => {
    const el = document.getElementById(id), v = el.value.trim(), ok = v && (!good[id] || good[id](v));
    el.setAttribute('aria-invalid', !ok); document.getElementById('e-' + id).textContent = ok ? '' : need[id];
    return ok;
  };
  Object.keys(need).forEach(id => document.getElementById(id).addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') test(id); }));
  form.addEventListener('submit', e => {
    e.preventDefault(); done.textContent = '';
    const bad = Object.keys(need).filter(id => !test(id));
    if (bad.length) return document.getElementById(bad[0]).focus();
    done.innerHTML = 'This is a design preview, so nothing was sent. To ask about a piece, call <a href="tel:+17702539777">770-253-9777</a>.';
  });
})();
