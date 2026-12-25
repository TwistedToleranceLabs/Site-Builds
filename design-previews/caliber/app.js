(() => {
  const root = document.documentElement, ruler = document.querySelector('.ruler'), flag = ruler.querySelector('.flag');
  const line = document.querySelector('.today'), links = [...ruler.querySelectorAll('li a')], menu = ruler.querySelector('.menu');
  const parts = [...document.querySelectorAll('[data-at]')], still = matchMedia('(prefers-reduced-motion:reduce)'), wide = matchMedia('(min-width:960px)');
  let marks = [], now = -2, wait = 0;

  // Where today's line stands for activity n: on its first grid line, or just left of its bar on a phone.
  const xAt = n => {
    if (!wide.matches) return 10 + Math.max(0, n) * innerWidth * .036;
    const u = parseFloat(getComputedStyle(links[0].parentNode.parentNode).marginLeft);
    return u * (1 + 2 * n);
  };
  const measure = () => {
    marks = parts.map(p => ({ y: p.getBoundingClientRect().top + scrollY - (p.classList.contains('hero') ? 1e4 : 0), x: xAt(+p.dataset.at), pad: parseFloat(getComputedStyle(p).paddingTop) }));
    move();
  };
  const move = () => {
    wait = 0;
    const eye = scrollY + innerHeight * .55, end = scrollY + innerHeight >= root.scrollHeight - 4;
    let i = marks.length - 1;
    while (i > 0 && marks[i].y + marks[i].pad > eye) i--;
    if (end) i = marks.length - 1;
    const a = marks[i], b = marks[i + 1];
    let x = a.x;
    if (b && !still.matches) {
      // On a phone the line holds still beside what you are reading and steps over in the gap between activities.
      const from = !wide.matches ? b.y : i ? a.y + a.pad : innerHeight * .55, to = b.y + b.pad;
      x += (b.x - a.x) * Math.min(1, Math.max(0, (eye - from) / (to - from)));
    }
    const px = 'translateX(' + Math.round(x) + 'px)';
    line.style.transform = flag.style.transform = px;
    if (i - 1 !== now) {
      now = i - 1;
      links.forEach((l, k) => k === now ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
      flag.textContent = wide.matches || now < 0 ? 'Today' : links[now].textContent.replace('Send p', 'P');
    }
  };
  const ask = () => { if (!wait) wait = requestAnimationFrame(move); };
  addEventListener('scroll', ask, { passive: true });
  wide.addEventListener('change', () => { now = -2; });
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  measure();

  const open = on => { ruler.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
  menu.addEventListener('click', () => open(!ruler.classList.contains('open')));
  links.forEach(l => l.addEventListener('click', () => open(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && ruler.classList.contains('open')) { open(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!ruler.contains(e.target)) open(false); });

  const form = document.querySelector('form'), done = form.querySelector('.done');
  const need = { who: 'Add your name so we know who to call back.', reach: 'Add a phone number or an email address.' };
  const check = id => {
    const f = form.elements[id], e = document.getElementById(id + '-e'), bad = !f.value.trim();
    e.textContent = bad ? need[id] : '';
    f.setAttribute('aria-invalid', bad);
    bad ? f.setAttribute('aria-describedby', id + '-e') : f.removeAttribute('aria-describedby');
    return !bad;
  };
  Object.keys(need).forEach(id => form.elements[id].addEventListener('input', () => form.elements[id].getAttribute('aria-invalid') === 'true' && check(id)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    done.textContent = '';
    const bad = Object.keys(need).filter(id => !check(id));
    if (bad.length) return form.elements[bad[0]].focus();
    done.innerHTML = 'This is a design preview, so nothing was sent. To reach Caliber today, call <a href="tel:+17706307820">770-630-7820</a>.';
    done.focus();
  });
})();
