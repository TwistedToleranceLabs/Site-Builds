(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const track = $('.track'), pin = $('.pin'), run = $('.run'), mark = $('.mark');
  const wide = matchMedia('(min-width:761px) and (min-height:540px) and (max-height:1500px) and (prefers-reduced-motion:no-preference)');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const links = $$('#stops a'), stops = links.map(a => document.getElementById(a.hash.slice(1)));
  const pics = $$('.run img[loading=lazy]');
  const RATE = 1.2;                       // sideways travel for each pixel scrolled
  let bench = false, travel = 0, x = 0, at = [], lab = [], now = -1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const left = el => el.getBoundingClientRect().left - run.getBoundingClientRect().left;

  const setNow = i => {
    if (i === now) return; now = i;
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    $('.now span').textContent = links[i].textContent;
  };

  const draw = () => {
    if (!bench) {
      const y = innerHeight * .45; let i = 0, top = -1e9;
      stops.forEach((s, k) => { const t = s.getBoundingClientRect().top; if (t < y && t > top + 4) { i = k; top = t; } });
      setNow(i);
      mark.style.setProperty('--p', clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight), 0, 1));
      return;
    }
    x = clamp(scrollY * RATE, 0, travel);
    run.style.transform = `translate3d(${-x.toFixed(2)}px,0,0)`;
    // the nut sits right under a stop's name when the bench is at that stop, and slides between them in step with the travel
    let i = 0; while (i < at.length - 2 && x >= at[i + 1]) i++;
    const t = clamp((x - at[i]) / Math.max(1, at[i + 1] - at[i]), 0, 1), a = lab[i], b = lab[i + 1], thin = !a[1];
    mark.style.transform = thin ? `translateX(${(innerWidth - 120) * x / travel}px) scaleX(1.2)` : `translateX(${a[0] + (b[0] - a[0]) * t}px) scaleX(${(a[1] + (b[1] - a[1]) * t) / 100})`;
    setNow(t > .5 ? i + 1 : i);
    const far = x + innerWidth * 2.6;
    pics.forEach(p => { if (p.loading === 'lazy' && p._x < far) p.loading = 'eager'; });
  };

  const measure = () => {
    const was = bench && travel ? x / travel : null;
    bench = wide.matches; root.classList.toggle('bench', bench);
    if (!bench) { run.style.transform = ''; mark.style.transform = ''; track.style.removeProperty('--len'); draw(); return; }
    travel = Math.max(1, run.scrollWidth - innerWidth);
    track.style.setProperty('--len', travel / RATE + innerHeight + 'px');
    at = stops.map((el, i) => i === stops.length - 1 ? travel : clamp(place(el), 0, travel)); pics.forEach(p => { p._x = left(p); });
    const nav = $('.bar').getBoundingClientRect().left;
    lab = links.map(l => { const r = l.getBoundingClientRect(); return [r.left - nav, r.width]; });
    if (was !== null) scrollTo({ top: was * travel / RATE, behavior: 'instant' });
    draw();
  };

  const goX = (v, smooth = true) => scrollTo({ top: clamp(v, 0, travel) / RATE, behavior: smooth ? 'smooth' : 'instant' });
  const place = el => { const l = left(el), w = el.getBoundingClientRect().width; return el.classList.contains('alone') || w < innerWidth && parseFloat(getComputedStyle(el).marginLeft) > 8 ? l - innerWidth * .08 : Math.max(0, l - 24); };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const el = document.getElementById(a.hash.slice(1)); menu(false);
    if (!bench || !el) return;
    e.preventDefault(); history.replaceState(null, '', a.hash); goX(place(el));
  });

  // left and right arrow keys step from one thing on the bench to the next
  const things = $$('.run .ph, .run .wall');
  addEventListener('keydown', e => {
    if (e.key === 'Escape') menu(false);
    if (!bench || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); const at = things.map(left);
    const to = d > 0 ? at.find(v => v > x + 4) : at.filter(v => v < x - 4).pop();
    goX(to ?? (d > 0 ? travel : 0));
  });

  // tabbing to something off screen brings it into view
  run.addEventListener('focusin', e => {
    if (!bench) return; const r = e.target.getBoundingClientRect();
    if (r.left < 24 || r.right > innerWidth - 24) goX(x + r.left - innerWidth * .3);
  });

  // sideways trackpad
  pin.addEventListener('wheel', e => {
    if (!bench || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); scrollBy({ top: e.deltaX / RATE, behavior: 'instant' });
  }, { passive: false });

  // pull it along by hand (mouse on a picture, or a sideways swipe)
  let hold = null, glide = 0;
  pin.addEventListener('pointerdown', e => {
    cancelAnimationFrame(glide);
    if (!bench || e.button || /^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return;
    if (e.pointerType === 'mouse' && e.target.tagName !== 'IMG') return;
    hold = { id: e.pointerId, x: e.clientX, v: 0, t: e.timeStamp, on: false };
  });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = hold.x - e.clientX; if (!hold.on && Math.abs(dx) < 6) return;
    if (!hold.on) { hold.on = true; pin.classList.add('pulling'); }
    hold.v = .7 * dx / Math.max(1, e.timeStamp - hold.t) + .3 * hold.v; hold.x = e.clientX; hold.t = e.timeStamp;
    scrollBy({ top: dx / RATE, behavior: 'instant' });
  });
  const let_go = e => {
    if (!hold || e.pointerId !== hold.id) return;
    let v = hold.on && e.timeStamp - hold.t < 80 ? hold.v * 16 : 0; hold = null; pin.classList.remove('pulling');
    const roll = () => { if (Math.abs(v) < .5) return; scrollBy({ top: v / RATE, behavior: 'instant' }); v *= .95; glide = requestAnimationFrame(roll); }; roll();
  };
  addEventListener('pointerup', let_go); addEventListener('pointercancel', let_go);
  addEventListener('wheel', () => cancelAnimationFrame(glide), { passive: true });

  const btn = $('.now');
  function menu(open) { btn.setAttribute('aria-expanded', open); }
  btn.addEventListener('click', () => menu(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.way')) menu(false); });

  // slide the nut in its slot
  const slot = $('.slot'); let sliding = false;
  const slide = px => {
    if (!lab[0][1]) return goX(travel * clamp((px - 60) / (innerWidth - 120), 0, 1), false);
    const mid = lab.map(l => l[0] + l[1] / 2); let i = 0; while (i < mid.length - 2 && px >= mid[i + 1]) i++;
    goX(at[i] + (at[i + 1] - at[i]) * clamp((px - mid[i]) / (mid[i + 1] - mid[i]), 0, 1), false);
  };
  slot.addEventListener('pointerdown', e => { if (!bench || e.button) return; e.preventDefault(); sliding = true; slot.setPointerCapture(e.pointerId); slide(e.clientX); });
  slot.addEventListener('pointermove', e => sliding && slide(e.clientX));
  ['pointerup', 'pointercancel'].forEach(n => slot.addEventListener(n, () => { sliding = false; }));

  let q = false; const tick = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; draw(); }); } };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', measure); wide.addEventListener('change', measure);
  measure();
  document.fonts?.ready.then(measure);
  if (bench && location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) requestAnimationFrame(() => goX(place(el), false)); }

  const form = $('form'), note = $('.note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const need = [...form.elements].filter(i => i.required), bad = need.filter(i => !i.value.trim());
    need.forEach(i => i.setAttribute('aria-invalid', bad.includes(i)));
    if (bad.length) { const w = bad.map(i => ({ n: 'your name', t: 'a phone number', m: 'what needs fixing' })[i.id]); note.textContent = `We still need ${w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w.at(-1) : w[0]}.`; bad[0].focus(); return; }
    note.textContent = `Thanks, ${$('#n').value.trim().split(/\s+/)[0]}. This is a design preview, so nothing was sent. Call the shop at (770) 683-0666.`; note.focus();
  });
})();
