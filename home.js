/* Amlin home page behavior. Without this script the page still reads in full:
   the hero shows its finished note, and one list and one answer are visible. */
(function () {
  'use strict';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function all(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }

  // ---- a row of buttons where exactly one is on, each showing one panel ----
  function switcher(group, attr) {
    if (!group) return;
    var buttons = all(group, 'button');
    group.hidden = false;
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        buttons.forEach(function (o) {
          o.setAttribute('aria-pressed', String(o === b));
          $(o.getAttribute(attr)).hidden = o !== b;
        });
      });
    });
  }
  switcher($('todoTabs'), 'data-list');
  switcher($('tries'), 'data-answer');

  // ---- hero: rough notes, the call ends, the note fills in, to-dos land ----
  (function () {
    var stage = $('stage'), steps = $('steps'), state = $('callState'), toggle = $('playPause');
    if (!stage || !steps) return;
    var lines = all(stage, '.me');
    var text = lines.map(function (l) { return l.textContent; });
    var stepButtons = all(steps, '[data-phase]');
    var todos = all(stage, '.mini li');
    var sources = todos.map(function (_, i) { return stage.querySelector('[data-todo="' + i + '"]'); });
    var flying = [];
    var run = 0;                 // a newer run cancels the older one
    var playing = !reduced, visible = true, phase = 3;
    steps.hidden = false;

    function clock(s) { return 'Live, 24:' + (10 + s); }
    // people type in bursts: quick inside a word, slower between words
    function keyDelay(typed) {
      var last = typed.slice(-1);
      return (last === ',' ? 260 : last === ' ' ? 120 : last === '=' ? 170 : 38) + Math.random() * 65;
    }
    function settle(marked) {
      flying.forEach(function (f) { f.cancel(); });
      flying = [];
      todos.forEach(function (t) { t.classList.remove('is-waiting'); });
      sources.forEach(function (s) { s.classList.toggle('is-marked', marked); });
    }
    // a to-do starts on its line in the note and moves to its place in the list
    function fly(i) {
      var to = todos[i].getBoundingClientRect(), from = sources[i].getBoundingClientRect();
      todos[i].classList.remove('is-waiting');
      if (!todos[i].animate) return;
      var start = 'translate(' + (from.left - to.left - 30) + 'px,' + (from.top - to.top - 6) + 'px)';
      var card = { backgroundColor: '#ffd35c', borderRadius: '8px', boxShadow: '0 0 0 8px #ffd35c, 0 16px 26px 4px rgba(90,31,13,.35)' };
      flying.push(todos[i].animate([
        Object.assign({ transform: start, opacity: 0 }, card),
        Object.assign({ transform: start, opacity: 1, offset: 0.2 }, card),
        Object.assign({ transform: 'none', opacity: 1, offset: 0.92 }, card),
        { transform: 'none', opacity: 1, backgroundColor: 'transparent', borderRadius: '0', boxShadow: 'none' }
      ], { duration: 950, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' }));
    }

    function setPhase(n) {
      phase = n;
      stage.className = 'stage p' + n;
      state.textContent = n === 0 ? clock(0) : 'Call ended';
      stepButtons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(+b.getAttribute('data-phase') === (n === 2 ? 1 : n)));
      });
    }
    function allTyped() {
      lines.forEach(function (l, i) { l.textContent = text[i]; l.className = 'me'; });
    }
    function setPlaying(on) {
      playing = on;
      toggle.textContent = on ? 'Pause' : 'Play';
    }

    function play(from, once) {
      var id = ++run;
      settle(false);
      function after(ms, fn) { setTimeout(function () { if (id === run) fn(); }, ms); }
      function onCall() {
        setPhase(0);
        settle(false);
        if (reduced) { allTyped(); return; }
        tick(1);
        lines.forEach(function (l, i) { l.textContent = i ? '' : text[0]; l.className = i ? 'me is-empty' : 'me'; });
        after(700, function () { type(1, 1); });
      }
      function tick(s) {
        after(1000, function () {
          if (phase !== 0 || s > 49) return;
          state.textContent = clock(s);
          tick(s + 1);
        });
      }
      function type(i, n) {
        if (i === lines.length) { if (!once) ends(); return; }
        lines[i].className = 'me is-typing';
        lines[i].textContent = text[i].slice(0, n);
        if (n < text[i].length) after(keyDelay(text[i].slice(0, n)), function () { type(i, n + 1); });
        else after(i === 1 ? 1100 : 600, function () { lines[i].className = 'me'; type(i + 1, 1); });
      }
      function ends() {
        allTyped();
        setPhase(1);
        after(reduced ? 0 : 600, function () {
          setPhase(2);
          if (!once) after(2300, filed);
        });
      }
      function filed() {
        allTyped();
        var noteOpen = phase >= 2;
        setPhase(3);
        if (reduced) return;
        todos.forEach(function (t, i) {
          t.classList.add('is-waiting');
          // the note may still be unfolding if the visitor skipped ahead
          var at = (noteOpen ? 0 : 650) + i * 900;
          after(at, function () { sources[i].classList.add('is-marked'); });
          after(at + 350, function () { fly(i); });
        });
        if (!once) after(7600, onCall);
      }
      (from === 0 ? onCall : from === 1 ? ends : filed)();
    }
    function hold() {
      run++;
      settle(phase === 3);
      allTyped();
      if (phase === 1) setPhase(2);
    }

    stepButtons.forEach(function (b) {
      b.addEventListener('click', function () { setPlaying(false); play(+b.getAttribute('data-phase'), true); });
    });
    toggle.addEventListener('click', function () {
      setPlaying(!playing);
      if (playing) play(0); else hold();
    });

    setPlaying(playing);
    if (playing) play(0);
    // nobody is watching: stop, and start over when the hero comes back
    function watch(now) {
      if (now === visible) return;
      visible = now;
      if (!playing) return;
      if (visible) play(0); else hold();
    }
    var onScreen = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        onScreen = e[e.length - 1].isIntersecting;
        watch(onScreen && !document.hidden);
      }).observe(stage);
    }
    document.addEventListener('visibilitychange', function () { watch(onScreen && !document.hidden); });
  })();

  // ---- Live Answers video: with reduced motion it waits for the visitor ----
  if (reduced) all(document, '.film video').forEach(function (v) {
    v.autoplay = false; v.pause(); v.controls = true;
  });

  // ---- iPhone beta: hand the request to the site's Intercom messenger ----
  // The visitor sends the message, so nothing leaves the page on its own.
  // Without Intercom (blocked, offline) it falls back to an email.
  (function () {
    var form = $('betaForm');
    if (!form) return;
    form.hidden = false;
    $('betaMail').hidden = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = $('betaEmail').value.trim();
      var message = 'Please send me an invite to the Amlin for iPhone beta. My email is ' + email;
      // until the widget loads, window.Intercom is a stub that only queues calls
      if (typeof window.Intercom === 'function' && !window.Intercom.q) {
        window.Intercom('update', { email: email });
        window.Intercom('showNewMessage', message);
        $('betaStatus').textContent = 'Your request is ready in the chat window. Press send and we’ll reply with an invite.';
      } else {
        location.href = 'mailto:support@amlin.ai?subject=' + encodeURIComponent('Amlin for iPhone beta') + '&body=' + encodeURIComponent(message);
        $('betaStatus').textContent = 'Your request is ready in your email app. If nothing opened, write to support@amlin.ai.';
      }
    });
  })();

  // ---- the pinwheel in the bar turns with the speed of the scroll ----
  (function () {
    var blades = document.querySelector('.pinwheel .pw-blades');
    if (!blades || reduced) return;
    var angle = 0, spin = 0, lastY = scrollY, lastT = 0, running = false;
    function frame(now) {
      var dt = lastT ? Math.min(now - lastT, 64) : 16;
      lastT = now;
      var dy = scrollY - lastY;
      lastY = scrollY;
      var push = Math.max(-1.6, Math.min(1.6, dy / dt * 0.9)); // degrees per ms
      if (Math.abs(push) > Math.abs(spin)) spin += (push - spin) * 0.18;
      else {
        // air drag, plus a little bearing friction so it actually comes to rest
        var slow = Math.abs(spin) * Math.pow(0.955, dt / 16.7) - 0.0005 * dt / 16.7;
        spin = slow > 0 ? (spin > 0 ? slow : -slow) : 0;
      }
      angle = (angle + spin * dt) % 360;
      blades.setAttribute('transform', 'rotate(' + angle.toFixed(2) + ' 512 512)');
      if (spin !== 0 || dy !== 0) requestAnimationFrame(frame);
      else running = false;
    }
    addEventListener('scroll', function () {
      if (running) return;
      running = true; lastT = 0;
      requestAnimationFrame(frame);
    }, { passive: true });
  })();
})();
