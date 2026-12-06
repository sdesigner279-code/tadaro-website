(function () {
  var d = document, root = d.documentElement;
  root.classList.remove('no-js'); root.classList.add('js');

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

  // Pricing toggle: switches visible prices and the WhatsApp message of each plan button
  d.querySelectorAll('[data-billing-toggle]').forEach(function (group) {
    var scope = group.closest('[data-pricing]') || d;
    var buttons = group.querySelectorAll('button');
    function set(mode) {
      scope.classList.toggle('billing-yearly', mode === 'yearly');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
      scope.querySelectorAll('[data-wa-monthly]').forEach(function (a) { a.href = a.getAttribute(mode === 'yearly' ? 'data-wa-yearly' : 'data-wa-monthly'); });
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.mode); }); });
  });

  // Reveal on scroll
  var els = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }
})();
