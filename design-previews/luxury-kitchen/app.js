(() => {
  document.documentElement.classList.add('js');
  const board = document.querySelector('.board'), rows = document.querySelector('.rows'), said = document.querySelector('.said');
  const order = ['door', 'top', 'floor', 'tile', 'pull'];
  const word = { door: 'Cabinet door', top: 'Counter', floor: 'Floor', tile: 'Tile', pull: 'Cabinet pull' };
  const pick = k => rows.querySelector(`input[name=${k}]:checked`);
  const low = s => s[0].toLowerCase() + s.slice(1);
  const say = () => {
    const v = order.map(k => low(pick(k).value));
    said.textContent = `On the board: ${v[0]} door, ${v[2]} floor, ${v[3]} tile, ${v[4]} pulls and a counter in ${v[1]}.`;
    document.querySelector('.names').textContent = order.map(k => word[k] + ': ' + low(pick(k).value)).join('. ') + '.';
    order.forEach(k => {
      const t = document.querySelector(`[data-n=${k}]`); t.textContent = pick(k).value;
      t.closest('label').querySelector('img').src = pick(k).nextElementSibling.src;
    });
  };
  board.classList.add('fresh');
  let lay = 0;
  const warm = new Set();
  rows.addEventListener('pointerover', e => {
    const i = e.target.closest('label')?.querySelector('input');
    if (i && !warm.has(i.dataset.src)) { warm.add(i.dataset.src); new Image().src = i.dataset.src; }
  });
  rows.addEventListener('change', async e => {
    const i = e.target, k = i.name, pc = board.querySelector('.pc-' + k), [w, h] = i.dataset.wh.split('x');
    const im = new Image(+w, +h); im.src = i.dataset.src; im.alt = `${word[k]} sample: ${low(i.value)}`;
    say();
    try { await im.decode(); } catch (_) {}
    if (pick(k) !== i) return;                              // a faster second pick wins
    lay = (lay + 1) % 4; board.dataset.lay = lay; board.classList.remove('fresh');
    pc.querySelectorAll('.out').forEach(o => o.remove());
    const old = pc.querySelector('img');
    old.className = 'out'; old.alt = ''; im.className = 'in';
    pc.append(im); setTimeout(() => old.remove(), 560);
  });
  rows.addEventListener('submit', e => e.preventDefault());
  say();

  const print = document.querySelector('.print'); print.hidden = false;
  print.addEventListener('click', () => window.print());

  const cmp = document.querySelector('.cmp-v');
  cmp.querySelector('input').addEventListener('input', e => cmp.style.setProperty('--c', e.target.value + '%'));

  const form = document.querySelector('.bk'), done = form.querySelector('.done');
  const el = id => document.getElementById(id);
  const rules = {
    n: [v => v.length > 1, 'Please add your name.'],
    p: [v => v.replace(/\D/g, '').length >= 10, 'Please add a 10 digit phone number.'],
    m: [v => /^\S+@\S+\.\S+$/.test(v), 'Please check the email address.'],
    d: [v => v && new Date(v + 'T23:59') >= new Date() && new Date(v + 'T12:00').getDay() !== 0, 'Pick a coming day, Monday to Saturday.']
  };
  const test = id => { const ok = !!rules[id][0](el(id).value.trim()); el(id).setAttribute('aria-invalid', !ok); el('e-' + id).textContent = ok ? '' : rules[id][1]; return ok; };
  Object.keys(rules).forEach(id => el(id).addEventListener('input', () => el(id).getAttribute('aria-invalid') === 'true' && test(id)));
  form.addEventListener('submit', e => {
    e.preventDefault(); done.textContent = '';
    const bad = Object.keys(rules).filter(id => !test(id));
    if (bad.length) return el(bad[0]).focus();
    done.innerHTML = 'This is a design preview, so nothing was sent. To book the consultation, call <a href="tel:+17707557232">770-755-7232</a>.';
    const pile = [...form.querySelectorAll('[name=bring]:checked')].map(b => b.nextElementSibling.src);
    if (pile.length) {
      const d = document.createElement('div'); d.className = 'pile'; d.setAttribute('aria-hidden', 'true');
      pile.forEach((src, i) => { const m = new Image(88, 88); m.src = src; m.alt = ''; m.style.cssText = `--i:${i};--r:${[-5, 3, -2, 6, -4][i]}deg`; d.append(m); });
      done.prepend(d);
    }
    done.scrollIntoView({ block: 'nearest' });
  });
})();
