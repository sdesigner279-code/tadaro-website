(function () {
  var d = document, root = d.documentElement;
  root.classList.remove('no-js'); root.classList.add('js');

  // Country guess from the device time zone only (no network request, nothing sent anywhere)
  var TZ = { 'Asia/Kuwait': 'KW', 'Asia/Riyadh': 'SA', 'Asia/Dubai': 'AE', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Baghdad': 'IQ', 'Africa/Cairo': 'EG', 'Asia/Amman': 'JO', 'Asia/Damascus': 'SY' };
  var CUR = { KW: 'KWD', SA: 'SAR', AE: 'AED', QA: 'QAR', BH: 'BHD', OM: 'OMR', IQ: 'IQD', EG: 'EGP', JO: 'JOD', SY: 'USD' };
  var guessCountry = function () { try { return TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || ''; } catch (e) { return ''; } };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // Sticky header border
  var header = d.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  var btn = d.querySelector('.menu-btn'), menu = d.getElementById('mobile-menu');
  if (btn && menu) {
    var setMenu = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
      menu.toggleAttribute('inert', !open);
      d.body.classList.toggle('menu-open', open);
    };
    setMenu(false);
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); } });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  // Tabs (product showcase)
  d.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = d.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var rtl = root.dir === 'rtl', n = null;
        if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) n = tabs[(i + 1) % tabs.length];
        else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  // Approximate conversion from KWD, rounded to a readable figure
  function fmt(v) {
    if (v >= 10000) v = Math.round(v / 1000) * 1000;
    else if (v >= 1000) v = Math.round(v / 10) * 10;
    else if (v >= 100) v = Math.round(v);
    else v = Math.round(v * 10) / 10;
    return v.toLocaleString('en-US', { maximumFractionDigits: 1 });
  }

  // Pricing: billing period toggle + currency selector (prices stay in KWD; other currencies are shown as approximate)
  d.querySelectorAll('[data-pricing]').forEach(function (scope) {
    var buttons = scope.querySelectorAll('[data-billing-toggle] button');
    var sel = scope.querySelector('[data-fx-select]');
    var rates = {}; try { rates = JSON.parse(scope.getAttribute('data-fx') || '{}'); } catch (e) {}
    var approx = scope.getAttribute('data-fx-approx') || '', msgT = scope.getAttribute('data-fx-msg') || '';
    var perM = scope.getAttribute('data-per-m') || '', perY = scope.getAttribute('data-per-y') || '';
    var mode = 'monthly', cur = 'KWD';

    function update() {
      var r = rates[cur];
      scope.classList.toggle('billing-yearly', mode === 'yearly');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
      scope.querySelectorAll('.fx').forEach(function (p) {
        if (!r) { p.hidden = true; p.textContent = ''; return; }
        var m = fmt(+p.dataset.m * r[0]), y = fmt(+p.dataset.y * r[0]);
        p.innerHTML = '<span class="monthly-only">' + approx + ' <bdi>' + m + '</bdi> ' + r[1] + ' / ' + perM + '</span><span class="yearly-only">' + approx + ' <bdi>' + y + '</bdi> ' + r[1] + ' / ' + perY + '</span>';
        p.hidden = false;
      });
      scope.querySelectorAll('[data-wa-monthly]').forEach(function (a) {
        var href = a.getAttribute(mode === 'yearly' ? 'data-wa-yearly' : 'data-wa-monthly');
        var fx = a.closest('.price') && a.closest('.price').querySelector('.fx');
        if (r && fx) {
          var v = fmt(+(mode === 'yearly' ? fx.dataset.y : fx.dataset.m) * r[0]);
          href += encodeURIComponent(' (' + msgT.replace('{v}', v).replace('{c}', r[1]) + ')');
        }
        a.href = href;
      });
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.mode; update(); }); });
    if (sel) {
      var saved = store.get('tadaro-cur'), guess = CUR[guessCountry()];
      var start = saved || guess || 'KWD';
      if (start === 'KWD' || rates[start]) { sel.value = start; cur = start; }
      sel.addEventListener('change', function () { cur = sel.value; store.set('tadaro-cur', cur); update(); });
    }
    update();
  });

  // Trial request form: builds a WhatsApp message from the fields (nothing is stored or sent by this site)
  var form = d.getElementById('trial-form');
  if (form) {
    var q = new URLSearchParams(location.search);
    var country = form.querySelector('#f-country'), phone = form.querySelector('#f-phone'), plan = form.querySelector('#f-plan');
    var setDial = function () {
      var o = country.options[country.selectedIndex], dial = o && o.getAttribute('data-dial');
      phone.placeholder = dial ? '+' + dial : '';
    };
    var g = guessCountry(); if (g) country.value = g;
    country.addEventListener('change', setDial); setDial();
    var qp = (q.get('plan') || '').toUpperCase(); if (qp && plan.querySelector('option[value="' + qp + '"]')) plan.value = qp;
    if (q.get('type') === 'demo') { var dm = form.querySelector('input[name="type"][value="demo"]'); if (dm) dm.checked = true; }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var type = (form.querySelector('input[name="type"]:checked') || {}).value || 'trial';
      var lines = [form.getAttribute(type === 'demo' ? 'data-title-demo' : 'data-title-trial'), ''];
      form.querySelectorAll('[data-label]').forEach(function (el) {
        var v = el.tagName === 'SELECT' ? (el.value ? el.options[el.selectedIndex].text : (el.name === 'plan' ? el.options[el.selectedIndex].text : '')) : el.value.trim();
        if (v) lines.push(el.getAttribute('data-label') + ': ' + v);
      });
      var url = 'https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(lines.join('\n'));
      var w = null; try { w = window.open(url, '_blank'); } catch (err) {}
      if (w) { try { w.opener = null; } catch (err) {} }
      var sent = form.querySelector('.form-sent'), go = form.querySelector('.form-go');
      if (go) { go.href = url; go.hidden = false; }
      if (sent) sent.hidden = false;
    });
  }

  // Reveal on scroll
  var els = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }
})();
