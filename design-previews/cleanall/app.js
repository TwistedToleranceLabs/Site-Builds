(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- the floor: a dull film sits over a finished reflection, and the machine takes it off ---------- */
  const floor = document.querySelector('.floor'), cv = floor.querySelector('canvas'), cx = cv.getContext('2d');
  const mach = floor.querySelector('.mach'), btn = document.querySelector('.buff'), done = document.querySelector('.done');
  if (still || !cx) cv.remove(); else {
    let W, H, D, cells, left, finished = false, x = -200, y = 60, px = x, py = y, raf = 0, job = null, ghost = null;
    const COL = 24, ROW = 5;
    const src = document.querySelector('.stage > .big');
    const img = new Image();
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
    const film = () => {
      finished = false; left = COL * ROW; cells = new Uint8Array(left);
      cx.setTransform(D, 0, 0, D, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, H);
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#dcdfe3'); g.addColorStop(1, '#b4bac2'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      if (ghost) { const r = src.getBoundingClientRect(), f = floor.getBoundingClientRect(); cx.save(); cx.globalAlpha = .3; cx.filter = 'blur(13px)'; cx.translate(0, r.height + 4); cx.scale(1, -1); cx.drawImage(img, r.left - f.left, 0, r.width, r.height); cx.restore(); }
      /* scuffs, footprints of a working week */
      cx.lineCap = 'round';
      for (let i = 0; i < W / 9; i++) { const a = rnd() * W, b = rnd() * H, l = 14 + rnd() * 70; cx.strokeStyle = rnd() > .45 ? `rgba(92,99,110,${.08 + rnd() * .16})` : `rgba(255,255,255,${.1 + rnd() * .2})`; cx.lineWidth = .8 + rnd() * 2.4; cx.beginPath(); cx.moveTo(a, b); cx.quadraticCurveTo(a + l * .5, b + rnd() * 9 - 4, a + l, b + rnd() * 12 - 6); cx.stroke(); }
    };
    const size = () => { const r = floor.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; if (finished) return; film(); };
    const RX = () => Math.max(46, Math.min(84, W * .07)), RY = () => H * .2;
    const rub = (ax, ay, bx, by) => {
      cx.globalCompositeOperation = 'destination-out'; const rx = RX(), ry = RY(), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 10));
      for (let i = 1; i <= n; i++) {
        const qx = ax + (bx - ax) * i / n, qy = ay + (by - ay) * i / n;
        cx.save(); cx.translate(qx, qy); cx.scale(1, ry / rx); const g = cx.createRadialGradient(0, 0, rx * .35, 0, 0, rx * 1.12); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.7, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, rx * 1.12, 0, 7); cx.fill(); cx.restore();
        for (let c = 0; c < COL; c++) for (let r = 0; r < ROW; r++) { const k = r * COL + c; if (!cells[k] && Math.abs((c + .5) / COL * W - qx) < rx * .9 && Math.abs((r + .5) / ROW * H - qy) < ry * 1.1) { cells[k] = 1; left--; } }
      }
      if (!finished && left < COL * ROW * .1) finish();
    };
    const finish = () => { finished = true; cv.style.transition = 'opacity .6s'; cv.style.opacity = 0; done.innerHTML = '<b>shine</b> <i>noun</i> See above.'; btn.textContent = 'Scuff it up again'; };
    const put = () => { const w = mach.clientWidth, h = mach.clientHeight; mach.style.transform = `translate(${x - w * .46}px,${y - h * .9}px)`; };
    const tick = now => {
      raf = 0;
      if (job) { const p = job(now); if (p) { rub(x, y, p[0], p[1]); x = p[0]; y = p[1]; px = x; py = y; } else job = null; }
      else { const nx = x + (px - x) * .22, ny = y + (py - y) * .22; if (Math.hypot(nx - x, ny - y) > .15) { rub(x, y, nx, ny); x = nx; y = ny; } }
      put(); const on = job || Math.hypot(px - x, py - y) > 1; mach.classList.toggle('go', !!on); if (on) go();
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const run = (pts, ms) => { const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b); let t0; [x, y] = pts[0];
      job = now => { t0 ??= now; let k = (now - t0) / ms; if (k >= 1) return null; k = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; let d = k * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const f = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }; go(); };
    size(); mach.classList.add('on'); put();
    img.onload = () => { ghost = true; if (!finished && !job && x < 0) film(); };
    const s = src.cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', 1400); s.setAttribute('height', 1400 / src.viewBox.baseVal.width * 100);
    img.src = 'data:image/svg+xml,' + encodeURIComponent(s.outerHTML.replaceAll('var(--c1,#0a58d8)', '#0a58d8').replaceAll('var(--c2,#12151c)', '#12151c'));
    setTimeout(() => { if (x < 0) run([[-120, H * .2], [W - (W < 900 ? 12 : 62), H * .2]], 2500); }, 700);
    let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; size(); } });
    const lim = e => { const r = floor.getBoundingClientRect(); return [Math.max(20, Math.min(W - 20, e.clientX - r.left)), Math.max(H * .12, Math.min(H * .94, e.clientY - r.top))]; };
    let down = false;
    floor.addEventListener('pointerdown', e => { down = true; job = null; [px, py] = lim(e); go(); });
    floor.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' ? !job : down) { [px, py] = lim(e); go(); } });
    addEventListener('pointerup', () => down = false); addEventListener('pointercancel', () => down = false);
    btn.addEventListener('click', () => {
      if (finished) { cv.style.transition = 'none'; cv.style.opacity = 1; film(); done.textContent = ''; btn.textContent = 'Buff the whole floor'; return; }
      const a = RX() * .5, b = W - a; run([[a, H * .16], [b, H * .16], [b, H * .42], [a, H * .42], [a, H * .68], [b, H * .68], [b, H * .92], [a, H * .92]], 5200);
    });
  }

  /* ---------- walk-through ---------- */
  const el = id => document.getElementById(id), form = document.querySelector('.walk form'), sent = form.querySelector('.sent');
  const rules = { n: [v => v.length > 1, 'Please add your name.'], w: [v => v.length > 1, 'Which town is it in?'], p: [v => v.replace(/\D/g, '').length >= 10 || /^\S+@\S+\.\S+$/.test(v), 'Please add a phone number or an email, so we can reach you.'] };
  const test = id => { const ok = rules[id][0](el(id).value.trim()); el(id).setAttribute('aria-invalid', !ok); el('e-' + id).textContent = ok ? '' : rules[id][1]; return ok; };
  Object.keys(rules).forEach(id => el(id).addEventListener('input', () => el(id).getAttribute('aria-invalid') === 'true' && test(id)));
  form.addEventListener('submit', e => {
    e.preventDefault(); sent.textContent = '';
    const bad = Object.keys(rules).filter(id => !test(id)); if (bad.length) return el(bad[0]).focus();
    sent.innerHTML = '<b>pre&middot;view</b> <i>noun</i> 1. What this is, so nothing was sent. To set up a walk-through, call <a href="tel:+14044441582">404-444-1582</a>.';
  });
})();
