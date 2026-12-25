(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Cover: point at a part or its name and the other one answers
  var parts = all('.dwg [data-k]');
  function mark(k) { parts.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-k') === k); }); }
  parts.forEach(function (p) {
    p.addEventListener('pointerenter', function () { mark(p.getAttribute('data-k')); });
    p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') mark(null); });
  });

  // Table 2: find the row for a load
  var kw = $('#kw'), out = $('#kwout'), rows = all('.match tbody tr');
  $('#find').addEventListener('submit', function (e) { e.preventDefault(); });
  kw.addEventListener('input', function () {
    var raw = kw.value.replace(/[,\s]/g, ''), n = parseFloat(raw), names = [];
    var ok = /^\d+(\.\d+)?$/.test(raw);
    if (ok && n >= 9 && n <= 2000) names.push('diesel');
    if (ok && n >= 25 && n <= 275) names.push('natural gas');
    if (ok && n >= 20 && n <= 175) names.push('trailer mounted');
    var hit = null;
    if (ok) rows.forEach(function (r) { if (!hit && n >= +r.dataset.a && n <= +r.dataset.b) hit = r; });
    // a load that sits on a boundary belongs to the row that offers more lines
    if (hit && hit.nextElementSibling && n === +hit.nextElementSibling.dataset.a &&
        hit.nextElementSibling.querySelectorAll('.y').length > hit.querySelectorAll('.y').length) hit = hit.nextElementSibling;
    rows.forEach(function (r) { r.classList.toggle('on', r === hit); });
    if (!raw) out.textContent = 'Type a number and the row lights\u00a0up.';
    else if (!ok) out.textContent = 'Use numbers only, such as 150.';
    else if (!hit) out.textContent = 'That is outside the sizes we list, 9 to 2,000 kW. Call us and we’ll talk it through.';
    else {
      var last = names.pop(), t = names.length ? names.join(', ') + ' or ' + last : last;
      out.textContent = t.charAt(0).toUpperCase() + t.slice(1) + ' will cover ' + n.toLocaleString('en-US') + '\u00a0kW.';
    }
  });

  // Print one page, or all of them
  all('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-print');
      if (id) { document.body.classList.add('one'); $('#' + id).classList.add('this'); }
      all('img[loading=lazy]').forEach(function (i) { i.loading = 'eager'; });
      window.print();
    });
  });
  window.addEventListener('beforeprint', function () { all('img[loading=lazy]').forEach(function (i) { i.loading = 'eager'; }); });
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('one');
    all('.this').forEach(function (l) { l.classList.remove('this'); });
  });

  // Request form: checks the entries, sends nothing
  var form = $('#req'), done = $('#done');
  $('button', form).disabled = false;
  var need = {
    fn: function (v) { return v ? '' : 'Tell us who to ask for.'; },
    fp: function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'We need a phone number with the area code.'; },
    fe: function (v) { return /^\S+@\S+\.\S+$/.test(v) ? '' : 'Check the email address.'; }
  };
  function test(id) {
    var i = $('#' + id), m = need[id](i.value.trim());
    $('#' + id + '-e').textContent = m;
    if (m) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
    return !m;
  }
  Object.keys(need).forEach(function (id) {
    $('#' + id).addEventListener('input', function () { if (this.hasAttribute('aria-invalid')) test(id); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = Object.keys(need).filter(function (id) { return !test(id); });
    if (bad.length) { done.textContent = ''; $('#' + bad[0]).focus(); return; }
    done.innerHTML = 'This is a design preview, so nothing was sent. To reach us today, call <a href="tel:+17703040380">770-304-0380</a>.';
    done.focus();
  });
})();
