/* =====================================================================
   Página Trabajo: arma la grilla desde data/trabajos.js,
   en el mismo orden en que están escritos ahí.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.getElementById('works');
  if (!root) return;

  var i18n = window.TC && window.TC.i18n;
  function vimeoId(v) { return String(v || '').replace(/\D/g, ''); }
  function youtubeId(u) {
    var m = String(u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(String(u || '')) ? u : '');
  }
  var trabajos = (window.TRABAJOS || []).filter(function (w) { return w && !w.oculto; });

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function card(w) {
    var id = vimeoId(w.loop || w.vimeo);   // loop: video corto solo para la tarjeta
    var yt = youtubeId(w.youtube);
    var media = id
      ? '<div class="card-video" aria-hidden="true"><iframe data-src="https://player.vimeo.com/video/' + id +
        '?background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1" allow="autoplay; fullscreen" tabindex="-1" title=""></iframe></div>'
      : yt
        /* Videos de YouTube: en la grilla se muestra la portada del video (YouTube no permite un loop limpio) */
        ? '<img class="cover" src="https://i.ytimg.com/vi/' + yt + '/maxresdefault.jpg" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=this.src.replace(\'maxresdefault\',\'hqdefault\')">'
        : '';
    var rol = w.rol ? '<span class="meta" data-rol-es="' + esc(w.rol.es) + '" data-rol-en="' + esc(w.rol.en) + '"></span>' : '';
    return '<a href="/project/?w=' + encodeURIComponent(w.id) + '" class="work-card" data-text="' + esc(String(w.titulo).toUpperCase()) + '">' +
      media + '<div class="label">' + rol + '<span class="title">' + esc(w.titulo) + '</span></div></a>';
  }

  /* Grilla principal y, al final, la sección de redes (seccion: "social") */
  var principales = trabajos.filter(function (w) { return w.seccion !== 'social'; });
  var social = trabajos.filter(function (w) { return w.seccion === 'social'; });
  root.innerHTML =
    '<section class="works-section"><div class="works-grid">' + principales.map(card).join('') + '</div></section>' +
    (social.length
      ? '<section class="works-section works-section--social" aria-labelledby="works-social-title">' +
          '<h2 class="works-heading" id="works-social-title"><span class="name" data-i18n="work.short">Redes / Formato corto</span></h2>' +
          '<div class="works-grid">' + social.map(card).join('') + '</div></section>'
      : '');

  function roles() {
    var lang = i18n ? i18n.getLang() : 'es';
    root.querySelectorAll('[data-rol-es]').forEach(function (el) {
      el.textContent = el.getAttribute('data-rol-' + lang) || el.getAttribute('data-rol-es');
    });
  }
  if (i18n) i18n.apply();
  roles();
  document.addEventListener('tc:langchange', roles);

  /* Los videos de las tarjetas se cargan recién cuando se acercan a la pantalla */
  var frames = root.querySelectorAll('iframe[data-src]');
  function load(f) { if (!f.src) f.src = f.getAttribute('data-src'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '300px' });
    frames.forEach(function (f) { io.observe(f); });
  } else {
    frames.forEach(load);
  }

  /* Entrada de las tarjetas */
  var cards = root.querySelectorAll('.work-card');
  if (window.gsap && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    root.querySelectorAll('.works-grid').forEach(function (grid) {
      gsap.to(grid.querySelectorAll('.work-card'), {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
        scrollTrigger: window.ScrollTrigger ? { trigger: grid, start: 'top 90%' } : undefined
      });
    });
  } else {
    cards.forEach(function (c) { c.style.opacity = '1'; c.style.transform = 'none'; });
  }
})();
