// The doors. The address bar holds which one is open (#pool, #fire), so Back closes it again.
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const stage = $('.stage'), panel = { pool: $('#pool'), fire: $('#fire') }, still = matchMedia('(prefers-reduced-motion:reduce)');
  let open = '', timer = 0;

  const settle = () => {
    for (const k in panel) {
      $('.world', panel[k]).inert = open !== k;
      $('.edge', panel[k]).inert = !open || open === k;
      $('.enter', panel[k]).inert = !!open;
    }
  };

  function go(to, jump) {
    if (to === open) { if (!jump) scrollTo({ top: 0 }); return; }
    const from = open, away = scrollY - stage.offsetTop;
    clearTimeout(timer);
    $$('.slab').forEach(s => s.style.transform = '');
    // the side being left keeps its place on screen while its door slides over it
    if (from && away > 0 && !jump) $('.slab', panel[from]).style.transform = `translateY(${-away}px)`;
    open = to;
    root.classList.add('sliding');
    if (to) root.dataset.open = to; else delete root.dataset.open;
    if (!jump) scrollTo({ top: Math.min(scrollY, stage.offsetTop), behavior: 'instant' });
    settle();
    timer = setTimeout(() => { root.classList.remove('sliding'); $$('.slab').forEach(s => s.style.transform = ''); }, still.matches ? 0 : 1250);
  }

  // which door does an address belong to?
  const read = () => {
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    const p = el && el.closest('.panel');
    return { el, to: p ? p.id : el && el.closest('.shop') ? open : '' };
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const to = a.dataset.go;
    if (to !== open) history.pushState(null, '', to ? '#' + to : location.pathname + location.search);
    go(to);
    const next = to ? $('.toc a', panel[to]) : $('.enter');
    if (e.detail === 0) next.focus({ preventScroll: true }); // opened from the keyboard: carry on inside
  });

  addEventListener('popstate', () => { const r = read(); if (r.to !== open) go(r.to); });
  const first = read();
  settle();
  if (first.to) { root.classList.add('sliding'); go(first.to, true); 
    const place = () => first.el.classList.contains('panel') ? scrollTo({ top: 0, behavior: 'instant' }) : first.el.scrollIntoView({ behavior: 'instant' });
    place(); addEventListener('load', () => setTimeout(place)); // the browser's own jump to the address comes last otherwise
  }

  // the light on the water, and the bricks in the flue, line up from one stretch to the next
  const line = () => {
    $$('.water').forEach(w => w.style.backgroundPositionY = -(w.closest('.run').offsetTop % 640) + 'px');
    $$('.brick').forEach(b => b.style.backgroundPositionY = `0, ${-((b.parentNode.offsetTop + b.offsetTop) % 368)}px`);
  };
  line(); addEventListener('resize', line); addEventListener('load', line);

  // Light: it moves for a little while when you arrive or come close, then rests.
  const rest = new Map();
  const stir = (el, turns) => {
    if (still.matches) return;
    rest.set(el, turns); el.classList.add('alive');
  };
  document.addEventListener('animationiteration', e => {
    const el = e.target.closest('.alive');
    if (!el || !e.target.matches('.b')) return;
    const n = rest.get(el) - 1; rest.set(el, n);
    if (n <= 0 && !el.matches(':hover')) el.classList.remove('alive');
  });
  $$('.face').forEach(f => {
    setTimeout(() => stir(f, 3), 2600);
    f.addEventListener('pointerenter', () => stir(f, 1));
  });
  const box = $('.firebox');
  new IntersectionObserver(([x]) => x.isIntersecting && stir(box, 4), { threshold: .3 }).observe(box);
})();
