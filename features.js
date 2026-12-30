/* The example windows on the feature pages: a clipboard list to search, a
   window to move, and questions to ask. */
(function () {
  'use strict';
  function all(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
  function press(buttons, on) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); });
  }

  // ---- clipboard list ----
  var cb = document.getElementById('clipDemo');
  if (cb) {
    var rows = all(cb, '.cb__row'), views = all(cb, '.cb__view');
    var filters = all(cb, '.cb__filters button'), search = cb.querySelector('input');
    var none = cb.querySelector('.cb__none'), kind = 'all';
    var select = function (row) {
      press(rows, row);
      views.forEach(function (v, i) { v.hidden = rows[i] !== row; });
    };
    var shown = function () { return rows.filter(function (r) { return !r.hidden; }); };
    var refresh = function () {
      var q = search.value.trim().toLowerCase();
      rows.forEach(function (r, i) {
        var fits = kind === 'all' || r.getAttribute('data-kind').split(' ').indexOf(kind) >= 0;
        r.hidden = !(fits && (r.textContent + views[i].textContent).toLowerCase().indexOf(q) >= 0);
      });
      none.hidden = shown().length > 0;
      select(shown()[0]);
    };
    rows.forEach(function (r) { r.addEventListener('click', function () { select(r); }); });
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        kind = b.getAttribute('data-kind');
        press(filters, b);
        refresh();
      });
    });
    search.disabled = false;
    search.addEventListener('input', refresh);
    search.addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, list = shown();
      if (!step || !list.length) return;
      e.preventDefault();
      var now = list.findIndex(function (r) { return r.getAttribute('aria-pressed') === 'true'; });
      select(list[Math.max(0, Math.min(list.length - 1, now + step))]);
    });
  }

  // ---- a window moving around two displays ----
  var wd = document.getElementById('windowDemo');
  if (wd) {
    var win = wd.querySelector('.wd__on'), keys = all(wd, '.wd__keys button');
    // percent of the desk, below each menu bar
    var displays = [
      { x: 1, y: 30.6, w: 40, h: 49.4 },
      { x: 45, y: 6.85, w: 54, h: 73.15 }
    ];
    var free = [0.14, 0.12, 0.62, 0.66];
    var spots = { left: [0, 0, 0.5, 1], right: [0.5, 0, 0.5, 1], top: [0, 0, 1, 0.5], bottom: [0, 0.5, 1, 0.5], max: [0, 0, 1, 1] };
    var home = 1, at = 1, spot = free, timer = 0;
    var run = function (name) {
      if (name === 'next') at = 1 - at;
      else if (name === 'restore') { at = home; spot = free; }
      else spot = spots[name];
      var d = displays[at];
      win.style.left = d.x + d.w * spot[0] + '%';
      win.style.top = d.y + d.h * spot[1] + '%';
      win.style.width = d.w * spot[2] + '%';
      win.style.height = d.h * spot[3] + '%';
      press(keys, keys.filter(function (k) { return k.getAttribute('data-do') === name; })[0]);
    };
    keys.forEach(function (k) {
      k.addEventListener('click', function () { clearInterval(timer); timer = 0; run(k.getAttribute('data-do')); });
    });
    // shows itself once, slowly, when it comes into view
    var tour = ['left', 'right', 'max', 'next', 'left', 'restore'];
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        timer = setInterval(function () {
          run(tour.shift());
          if (!tour.length) clearInterval(timer);
        }, 1500);
      }, { threshold: 0.5 });
      seen.observe(wd);
    }
  }

  // ---- buttons that switch between examples ----
  all(document, '#askDemo, [data-pick]').forEach(function (asks) {
    var buttons = all(asks, 'button');
    asks.hidden = false;
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        press(buttons, b);
        buttons.forEach(function (o) { document.getElementById(o.getAttribute('data-show')).hidden = o !== b; });
      });
    });
  });
})();
