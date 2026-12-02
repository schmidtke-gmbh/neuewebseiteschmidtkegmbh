/* SEO-Seiten Dezember 2026: kleine Helfer. Läuft nach v2.js. */
(function () {
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // „Jetzt geöffnet“ an der Kontaktkarte (Mo–Fr 9–17 Uhr, Zeit in Deutschland)
  $$('[data-offen]').forEach(function (el) {
    try {
      var t = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
      var tag = t.find(function (p) { return p.type === 'weekday'; }).value;
      var std = +t.find(function (p) { return p.type === 'hour'; }).value;
      var offen = ['Mo', 'Di', 'Mi', 'Do', 'Fr'].indexOf(tag.replace('.', '')) > -1 && std >= 9 && std < 17;
      el.textContent = offen ? 'Jetzt erreichbar · bis 17 Uhr' : 'Mo–Fr 9–17 Uhr';
      el.classList.toggle('zu', !offen);
    } catch (e) {}
  });

  // Regionskarte: Kunde in der Liste ↔ Bogen und Bild auf der Karte
  $$('.rg-grid').forEach(function (grid) {
    var teile = function (k) { return $$('[data-k="' + k + '"]', grid); };
    var an = function (k) { grid.classList.add('on'); teile(k).forEach(function (el) { el.classList.add('on'); }); };
    var aus = function () { grid.classList.remove('on'); $$('.on', grid).forEach(function (el) { el.classList.remove('on'); }); };
    $$('.rg-kunden a, .rg-pin', grid).forEach(function (el) {
      el.addEventListener('mouseenter', function () { an(el.getAttribute('data-k')); });
      el.addEventListener('mouseleave', aus);
      el.addEventListener('focus', function () { an(el.getAttribute('data-k')); });
      el.addEventListener('blur', aus);
    });
    $$('.rg-pin', grid).forEach(function (pin) {
      pin.style.cursor = 'pointer';
      pin.addEventListener('click', function () { var a = grid.querySelector('.rg-kunden a[data-k="' + pin.getAttribute('data-k') + '"]'); if (a) location.href = a.href; });
    });
  });

  // Fallstudien nach Ziel: Reiter (ohne Skript bleiben alle Fälle sichtbar)
  $$('[data-fs-root]').forEach(function (root) {
    var tabs = $$('.fs-tab', root), panels = $$('[data-fs]', root);
    var zeig = function (i, fokus) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
      if (fokus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { zeig(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); zeig((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); zeig((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    zeig(0);
  });

  // Rechner im Ratgeber
  $$('[data-calc]').forEach(function (box) {
    var get = function (k) { return +box.querySelector('[data-i="' + k + '"]').value; };
    var fmt = function (n) { return n.toLocaleString('de-DE'); };
    var run = function () {
      var h = get('h'), n = get('n'), e = get('e'), std = h * n;
      box.querySelector('[data-o="h"]').textContent = h;
      box.querySelector('[data-o="n"]').textContent = n;
      box.querySelector('[data-o="e"]').textContent = fmt(e) + ' €';
      box.querySelector('[data-r="std"]').textContent = fmt(std) + ' Std.';
      box.querySelector('[data-r="eur"]').textContent = fmt(std * e) + ' €';
    };
    $$('input', box).forEach(function (i) { i.addEventListener('input', run); });
    run();
  });

  // Inhaltsverzeichnis: aktuellen Abschnitt markieren
  var toc = $$('.sx-toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var ziele = toc.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        toc.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    ziele.forEach(function (z) { io.observe(z); });
  }
})();
