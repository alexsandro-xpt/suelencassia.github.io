(function () {
  'use strict';

  // ───────── Formulário → WhatsApp ─────────
  var form = document.querySelector('.form');
  if (form) {
    var para = form.dataset.para || '';
    var pills = Array.prototype.slice.call(form.querySelectorAll('.pill'));
    var select = function (pill) {
      para = pill.dataset.v;
      pills.forEach(function (p) { p.setAttribute('aria-checked', p === pill ? 'true' : 'false'); });
    };
    pills.forEach(function (pill, i) {
      pill.addEventListener('click', function () { select(pill); });
      pill.addEventListener('keydown', function (e) {
        var step = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        var next = pills[(i + step + pills.length) % pills.length];
        select(next);
        next.focus();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = form.elements.nome.value.trim();
      var tel = form.elements.telefone.value.trim();
      var msg = form.elements.mensagem.value.trim();
      var text = form.dataset.saudacao + ' ' + nome + '.\nTelefone: ' + tel + '\nAtendimento para: ' + para + (msg ? '\n\n' + msg : '');
      window.open(form.dataset.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      form.querySelector('.form__sent').hidden = false;
    });
  }

  // ───────── Animações ─────────
  if (!document.body.hasAttribute('data-animacoes')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.body;
  if (!root.animate || !window.IntersectionObserver) return;

  var ease = 'cubic-bezier(.16,1,.3,1)';
  var presets = {
    rise: [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }],
    card: [{ opacity: 0, transform: 'translateY(72px) scale(.97)' }, { opacity: 1, transform: 'none' }],
    left: [{ opacity: 0, transform: 'translateX(-48px)' }, { opacity: 1, transform: 'none' }],
    blur: [{ opacity: 0, transform: 'translateY(.35em)', filter: 'blur(14px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
    photo: [{ opacity: 0, transform: 'translateY(80px) scale(.94)' }, { opacity: 1, transform: 'none' }],
    wipe: [{ clipPath: 'inset(100% 0 0 0 round 20px)' }, { clipPath: 'inset(0 0 0 0 round 20px)' }],
    zoom: [{ transform: 'scale(1.25)' }, { transform: 'none' }],
    fade: [{ opacity: 0 }, { opacity: 1 }]
  };

  var anims = [];
  var triggers = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      (triggers.get(en.target) || []).forEach(function (a) {
        a.onfinish = function () { a.cancel(); };
        a.play();
      });
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -8% 0px' });

  root.querySelectorAll('[data-anim]').forEach(function (el) {
    var kf = presets[el.dataset.anim];
    if (!kf) return;
    var a = el.animate(kf, { duration: +el.dataset.dur || 1000, delay: +el.dataset.delay || 0, easing: ease, fill: 'both' });
    a.pause();
    anims.push(a);
    // elemento totalmente recortado ou ampliado nunca conta como visível: observa o contêiner
    var t = (el.dataset.anim === 'wipe' || el.dataset.anim === 'zoom') ? (el.closest('[data-reveal-group]') || el.parentElement) : el;
    if (!triggers.has(t)) { triggers.set(t, []); io.observe(t); }
    triggers.get(t).push(a);
  });

  root.querySelectorAll('[data-ring]').forEach(function (el, i) {
    anims.push(el.animate(
      [{ transform: 'scale(.45)', opacity: 0 }, { opacity: .45, offset: .25 }, { transform: 'scale(2.1)', opacity: 0 }],
      { duration: 5400, delay: 900 + i * 1800, iterations: Infinity, easing: 'cubic-bezier(.3,.5,.4,1)' }));
  });

  var bar = root.querySelector('[data-progress]');
  var drift = Array.prototype.slice.call(root.querySelectorAll('[data-drift]'));
  var par = Array.prototype.slice.call(root.querySelectorAll('[data-parallax]'));
  var raf = 0;
  var update = function () {
    raf = 0;
    var vh = window.innerHeight;
    var scrolled = Math.max(0, window.scrollY);
    var max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrolled / max) : 0).toFixed(4) + ')';
    if (scrolled < vh * 1.5) drift.forEach(function (el) { el.style.translate = '0 ' + (scrolled * +el.dataset.drift).toFixed(1) + 'px'; });
    par.forEach(function (el) {
      var p = el.parentElement.getBoundingClientRect();
      if (p.bottom < -200 || p.top > vh + 200) return;
      el.style.translate = '0 ' + ((p.top + p.height / 2 - vh / 2) * +el.dataset.parallax).toFixed(1) + 'px';
    });
  };
  var onScroll = function () { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('beforeprint', function () { anims.forEach(function (a) { a.cancel(); }); });
  update();
})();
