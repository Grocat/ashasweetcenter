/* Asha Sweet Center – homepage interactions (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var doc = document;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: shrink on scroll ---------- */
  var header = doc.querySelector('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = doc.querySelector('[data-nav-toggle]');
  var drawer = doc.querySelector('[data-nav-drawer]');
  var overlay = doc.querySelector('[data-nav-overlay]');
  function setNav(open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.classList.toggle('is-open', open);
    if (overlay) overlay.classList.toggle('is-open', open);
    doc.body.classList.toggle('nav-locked', open);
    var icon = toggle.querySelector('i');
    if (icon) { icon.classList.toggle('fa-bars', !open); icon.classList.toggle('fa-xmark', open); }
    if (open) { var first = drawer.querySelector('a'); if (first) first.focus(); }
  }
  if (toggle) toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
  if (overlay) overlay.addEventListener('click', function () { setNav(false); });
  doc.querySelectorAll('[data-nav-close]').forEach(function (b) { b.addEventListener('click', function () { setNav(false); toggle && toggle.focus(); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) { setNav(false); toggle.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1024) setNav(false); });

  /* ---------- Scroll reveal ---------- */
  var reveals = doc.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- PIN code checker ----------
     INTEGRATION PLACEHOLDER: no public serviceability API was available, so this
     only validates the PIN. Replace checkServiceability() with a call to the real
     hyperlocal delivery API (e.g. the Quick Order platform). It must resolve to
     true / false. While it returns null, no availability claim is shown. */
  function checkServiceability(pin) {
    // Example once an endpoint exists:
    // return fetch('https://quickorder.ashasweetcenter.com/api/serviceability?pin=' + pin)
    //   .then(function (r) { return r.json(); }).then(function (d) { return !!d.serviceable; });
    return Promise.resolve(null);
  }
  doc.querySelectorAll('[data-pin-form]').forEach(function (form) {
    var input = form.querySelector('input');
    var msg = form.parentNode.querySelector('[data-pin-msg]');
    function show(text, state) {
      if (!msg) return;
      msg.innerHTML = text;
      msg.setAttribute('data-state', state);
    }
    input.addEventListener('input', function () {
      input.value = input.value.replace(/\D/g, '').slice(0, 6);
      input.removeAttribute('aria-invalid');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var pin = input.value.trim();
      if (!/^[1-9][0-9]{5}$/.test(pin)) {
        input.setAttribute('aria-invalid', 'true');
        show('<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> Please enter a valid 6-digit PIN code.', 'error');
        input.focus();
        return;
      }
      show('<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Checking ' + pin + '…', 'loading');
      checkServiceability(pin).then(function (ok) {
        if (ok === true) show('<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Great news! 45-minute delivery is available at ' + pin + '.', 'success');
        else if (ok === false) show('<i class="fa-solid fa-truck-fast" aria-hidden="true"></i> 45-minute delivery isn’t available at ' + pin + ' yet. Standard 3-day delivery is available.', 'info');
        else show('<i class="fa-solid fa-circle-info" aria-hidden="true"></i> Live availability check is not connected yet. Confirm 45-minute delivery for ' + pin + ' on <a href="https://quickorder.ashasweetcenter.com/" target="_blank" rel="noopener">Quick Order</a>.', 'info');
      });
    });
  });

  /* ---------- Video showcase ----------
     Uses data-video-src (self-hosted MP4, native controls) if present,
     otherwise data-youtube-id (privacy-enhanced embed, loaded on click). */
  doc.querySelectorAll('[data-video]').forEach(function (box) {
    var btn = box.querySelector('[data-video-play]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var src = box.getAttribute('data-video-src');
      var yt = box.getAttribute('data-youtube-id');
      var stage = box.querySelector('[data-video-stage]');
      if (src) {
        var v = doc.createElement('video');
        v.src = src; v.controls = true; v.playsInline = true; v.preload = 'metadata';
        v.setAttribute('poster', box.getAttribute('data-poster') || '');
        stage.appendChild(v);
        box.classList.add('is-playing');
        v.play().catch(function () {});
        v.addEventListener('pause', function () { box.classList.remove('is-active'); });
        v.addEventListener('play', function () { box.classList.add('is-active'); });
      } else if (yt) {
        var f = doc.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        f.title = btn.getAttribute('aria-label') || 'Video';
        f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        f.allowFullscreen = true;
        stage.appendChild(f);
        box.classList.add('is-playing');
      }
    });
  });

  /* ---------- Scroll-snap carousels (touch friendly) ---------- */
  doc.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('[data-track]');
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
    var dotsWrap = root.querySelector('[data-dots]');
    if (!track) return;
    var slides = Array.prototype.slice.call(track.children);
    function step() { return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth; }
    function go(dir) { track.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (s, i) {
        var d = doc.createElement('button');
        d.type = 'button'; d.className = 'dot';
        d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        d.addEventListener('click', function () { track.scrollTo({ left: s.offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' }); });
        dotsWrap.appendChild(d); dots.push(d);
      });
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
      if (dots.length) {
        var idx = Math.round(track.scrollLeft / (step() || 1));
        if (track.scrollLeft >= max) idx = slides.length - 1;
        dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); d.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
      }
    }
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    // Optional autoplay (pauses on hover/focus/touch, off for reduced motion)
    var auto = parseInt(root.getAttribute('data-autoplay') || '0', 10);
    if (auto && !reduceMotion) {
      var paused = false;
      ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { root.addEventListener(ev, function () { paused = true; }, { passive: true }); });
      ['mouseleave', 'focusout'].forEach(function (ev) { root.addEventListener(ev, function () { paused = false; }); });
      setInterval(function () {
        if (paused || doc.hidden) return;
        var max = track.scrollWidth - track.clientWidth - 2;
        if (track.scrollLeft >= max) track.scrollTo({ left: 0, behavior: 'smooth' }); else go(1);
      }, auto);
    }
  });

  /* ---------- Hero slideshow (crossfade) ---------- */
  doc.querySelectorAll('[data-slideshow]').forEach(function (root) {
    var slides = root.querySelectorAll('[data-slide]');
    var dots = root.querySelectorAll('[data-slide-dot]');
    var toggleBtn = root.querySelector('[data-slide-toggle]');
    var i = 0, timer = null;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function play() { stop(); timer = setInterval(function () { show(i + 1); }, 6000); if (toggleBtn) { toggleBtn.setAttribute('aria-label', 'Pause slideshow'); toggleBtn.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i>'; } }
    function stop() { if (timer) clearInterval(timer); timer = null; if (toggleBtn) { toggleBtn.setAttribute('aria-label', 'Play slideshow'); toggleBtn.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i>'; } }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); if (timer) play(); }); });
    if (toggleBtn) toggleBtn.addEventListener('click', function () { timer ? stop() : play(); });
    show(0);
    if (!reduceMotion && slides.length > 1) play(); else stop();
  });

  /* ---------- Tabs ---------- */
  doc.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = root.querySelectorAll('[role="tab"]');
    var items = root.querySelectorAll('[data-group]');
    function select(tab) {
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      var g = tab.getAttribute('data-filter');
      items.forEach(function (it) { it.hidden = !(g === 'all' || it.getAttribute('data-group') === g); });
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(k + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(k - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
  });

  /* ---------- Newsletter-free footer year ---------- */
  doc.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
