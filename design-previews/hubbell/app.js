(() => {
  document.documentElement.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CASE = `<svg class="case" viewBox="0 0 60 108" aria-hidden="true">
    <defs><linearGradient id="ID" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#6d726a"/><stop offset=".18" stop-color="#e9ebe6"/><stop offset=".42" stop-color="#a3a89f"/><stop offset=".6" stop-color="#cfd2cb"/><stop offset=".85" stop-color="#7c8179"/><stop offset="1" stop-color="#4b5048"/></linearGradient></defs>
    <path d="M30 50c5 0 8 3 10 9 3 10 12 14 12 27a22 20 0 0 1-44 0c0-13 9-17 12-27 2-6 5-9 10-9z" fill="url(#ID)" stroke="#2c3029" stroke-width=".7"/>
    <path d="M30 71a15 15 0 1 0 .1 0z" fill="none" stroke="#5b6058" stroke-width=".8"/><path d="M30 72a14 14 0 1 0 .1 0z" fill="none" stroke="#f2f3ef" stroke-width=".5" opacity=".7"/>
    <circle cx="30" cy="58" r="3.4" fill="#d5d8d1" stroke="#3b3f38" stroke-width=".7"/><path d="M27.6 59.6l4.8-3.2" stroke="#3b3f38" stroke-width=".9"/></svg>`;
  let uid = 0;

  document.querySelectorAll('.view').forEach(view => {
    const img = view.querySelector('img');
    const [N, M] = view.dataset.n.split(',').map(Number);
    const holder = view.parentElement;
    const items = [...holder.querySelectorAll('.spots li[data-at]')];
    const spots = items.map(li => li.dataset.at.split(',').map(Number));
    const loupe = document.createElement('div');
    loupe.className = 'loupe'; loupe.tabIndex = 0;
    loupe.setAttribute('role', 'group');
    loupe.setAttribute('aria-roledescription', 'loupe');
    loupe.setAttribute('aria-label', `Loupe over the ${view.dataset.name}. Arrow keys move it, Enter goes to the next detail.`);
    loupe.innerHTML = CASE.replace(/ID/g, 'steel' + uid++) + '<span class="rim"></span><canvas></canvas><span class="gleam"></span>';
    view.append(loupe);
    const cv = loupe.querySelector('canvas'), cx = cv.getContext('2d'), leaf = loupe.querySelector('.case');
    const lensMax = +view.dataset.lens;
    let src = img, D = 0, W = 0, H = 0, off = 0;
    let to = spots[0].slice(), at = spots[0].slice(), swing = -38, vs = 0, raf = 0, seen = false, k = 0;

    const size = () => {
      const r = img.getBoundingClientRect(); W = r.width; H = r.height;
      D = Math.round(Math.max(118, Math.min(lensMax, innerWidth * .34)));
      loupe.style.setProperty('--d', D + 'px');
      const p = Math.min(3, devicePixelRatio || 1); cv.width = cv.height = D * p;
      draw();
    };
    const draw = () => {
      if (!W) return;
      const f = W / N, x = at[0] * f, y = at[1] * f;
      loupe.style.transform = `translate(${x}px,${y}px)`;
      leaf.style.transform = `rotate(${swing}deg)`;
      if (!img.complete) return;
      const p = cv.width / D, R = cv.width / 2;
      const real = Math.min(1.2, f * 2.7) * p;               // never past 1.2x the file's own pixels
      const sf = src === img ? N / img.naturalWidth : 1;
      cx.imageSmoothingQuality = 'high';
      cx.fillStyle = '#0d120a'; cx.fillRect(0, 0, cv.width, cv.height);
      for (let i = 9; i >= 0; i--) {                         // glass bends the view near its edge
        const t = i / 9, s = real * (1 - .2 * t * t);
        cx.save(); cx.beginPath(); cx.arc(R, R, R * (.72 + .28 * t), 0, 7); cx.clip();
        cx.drawImage(src, R - at[0] * s, R - at[1] * s, N * s, M * s);
        cx.restore();
      }
    };
    const step = () => {
      raf = 0;
      const dx = to[0] - at[0], dy = to[1] - at[1], ease = still ? 1 : .2;
      at[0] += dx * ease; at[1] += dy * ease;
      if (!still) { vs += (-38 - swing) * .06 + dx * (W / N) * .035; vs *= .86; swing += vs; swing = Math.max(-100, Math.min(30, swing)); }
      draw();
      if (Math.abs(dx) + Math.abs(dy) > .4 || Math.abs(vs) > .05) kick();
    };
    const kick = () => { raf = raf || requestAnimationFrame(step); };
    const mark = i => items.forEach((li, j) => li.firstElementChild.setAttribute('aria-pressed', j === i));
    const go = (x, y, i = -1) => { to = [Math.max(0, Math.min(N, x)), Math.max(0, Math.min(M, y))]; mark(i); kick(); };
    const pt = e => { const r = img.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * M]; };

    items.forEach((li, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = li.textContent;
      li.textContent = ''; li.append(b);
      b.addEventListener('click', () => { k = i; go(...spots[i], i); });
    });
    mark(0);

    view.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') go(...pt(e)); });
    view.addEventListener('click', e => { if (!loupe.contains(e.target)) go(...pt(e)); });
    let grab = null;
    loupe.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; const p = pt(e); grab = [to[0] - p[0], to[1] - p[1]]; loupe.setPointerCapture(e.pointerId); });
    loupe.addEventListener('pointermove', e => { if (!grab) return; const p = pt(e); go(p[0] + grab[0], p[1] + grab[1]); });
    ['pointerup', 'pointercancel'].forEach(n => loupe.addEventListener(n, () => { grab = null; }));
    loupe.addEventListener('keydown', e => {
      const s = N * (e.shiftKey ? .06 : .018), m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
      if (m) { e.preventDefault(); go(to[0] + m[0], to[1] + m[1]); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k = (k + 1) % spots.length; go(...spots[k], k); }
    });

    new ResizeObserver(size).observe(img);
    img.addEventListener('load', size);
    new IntersectionObserver((en, ob) => {
      if (seen || !en.some(x => x.isIntersecting)) return;
      seen = true; ob.disconnect(); size();
      const full = new Image(); full.onload = () => { src = full; draw(); }; full.src = view.dataset.full;
    }, { rootMargin: '300px' }).observe(view);
  });

  const piece = document.getElementById('piece');
  document.querySelectorAll('[data-piece]').forEach(a => a.addEventListener('click', () => { piece.value = a.dataset.piece; }));

  /* a sheet of paper and a soft pencil */
  const pad = document.querySelector('.pad'), sheet = pad.querySelector('canvas'), pc = sheet.getContext('2d');
  const lines = []; let line = null;
  const mark2 = (c, l, w, from = 1) => {
    c.strokeStyle = '#4a4b47'; c.lineCap = 'round';
    for (let i = from; i < l.length; i++) {
      const a = l[i - 1], b = l[i], v = Math.hypot(b[0] - a[0], b[1] - a[1]);
      c.lineWidth = Math.max(1.1, 2.9 - v * 60) * w / 700 + .5;
      c.beginPath(); c.moveTo(a[0] * w, a[1] * w); c.lineTo(b[0] * w, b[1] * w); c.stroke();
    }
  };
  const fit = () => {
    const w = sheet.clientWidth, h = sheet.clientHeight, p = Math.min(2, devicePixelRatio || 1);
    if (!w) return;
    sheet.width = w * p; sheet.height = h * p; pc.setTransform(p, 0, 0, p, 0, 0); lines.forEach(l => mark2(pc, l, w));
  };
  const at = e => { const r = sheet.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]; };
  pad.hidden = false; new ResizeObserver(fit).observe(sheet);
  sheet.addEventListener('pointerdown', e => { if (e.button) return; sheet.setPointerCapture(e.pointerId); const p = at(e); line = [p, [p[0] + .001, p[1]]]; lines.push(line); mark2(pc, line, sheet.clientWidth); pad.classList.add('drawn'); });
  sheet.addEventListener('pointermove', e => { if (!line) return; const n = line.length; for (const c of e.getCoalescedEvents?.() || [e]) line.push(at(c)); if (line.length === n) line.push(at(e)); mark2(pc, line, sheet.clientWidth, n); });
  ['pointerup', 'pointercancel'].forEach(n => sheet.addEventListener(n, () => { line = null; }));
  pad.querySelector('button').addEventListener('click', () => { lines.length = 0; fit(); pad.classList.remove('drawn'); });

  const form = document.querySelector('form'), done = form.querySelector('.done');
  const need = { idea: 'Tell us a little about the piece.', who: 'Please add your name.', reach: 'Add a phone number or an email address.' };
  const test = id => {
    const el = document.getElementById(id), v = el.value.trim();
    const ok = id === 'reach' ? /\S+@\S+\.\S+/.test(v) || v.replace(/\D/g, '').length >= 10 : v.length > 1;
    el.setAttribute('aria-invalid', !ok); document.getElementById('e-' + id).textContent = ok ? '' : need[id];
    return ok;
  };
  Object.keys(need).forEach(id => document.getElementById(id).addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') test(id); }));
  form.addEventListener('submit', e => {
    e.preventDefault(); done.textContent = '';
    const bad = Object.keys(need).filter(id => !test(id));
    if (bad.length) return document.getElementById(bad[0]).focus();
    done.innerHTML = '<span>This is a design preview, so nothing was sent. To ask about a piece, call <a href="tel:+17702539777">770-253-9777</a>.</span>';
    if (lines.length) {                                     // their own drawing, under the loupe
      const x = lines.flat().map(p => p[0]), y = lines.flat().map(p => p[1]);
      const x0 = Math.min(...x), y0 = Math.min(...y), s = Math.max(Math.max(...x) - x0, Math.max(...y) - y0, .05) * 1.45;
      const g = document.createElement('div'); g.className = 'loupe look'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<span class="rim"></span><canvas width="300" height="300"></canvas><span class="gleam"></span>';
      const c = g.querySelector('canvas').getContext('2d'); c.fillStyle = '#eceae0'; c.fillRect(0, 0, 300, 300);
      const mx = (x0 + Math.max(...x)) / 2 - s / 2, my = (y0 + Math.max(...y)) / 2 - s / 2;
      lines.forEach(l => mark2(c, l.map(p => [(p[0] - mx) / s, (p[1] - my) / s]), 300));
      done.prepend(g); done.classList.add('with');
    }
    done.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  });
})();
