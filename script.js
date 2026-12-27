(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');
  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCaption = document.getElementById('lightbox-caption');
  var lbClose = document.getElementById('lightbox-close');
  var lbPrev = document.getElementById('lightbox-prev');
  var lbNext = document.getElementById('lightbox-next');
  var current = 0;
  var lastFocus = null;

  function render(index) {
    if (!shots.length) return;
    current = (index + shots.length) % shots.length;
    var shot = shots[current];
    lbImg.src = shot.getAttribute('data-src') || '';
    lbImg.alt = shot.querySelector('img') ? shot.querySelector('img').alt : '';
    lbCaption.textContent = shot.getAttribute('data-caption') || '';
  }
  function openLightbox(index) {
    lastFocus = document.activeElement;
    render(index);
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  }
  shots.forEach(function (shot, index) {
    shot.addEventListener('click', function () { openLightbox(index); });
  });
  if (lightbox) {
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () { render(current - 1); });
    lbNext.addEventListener('click', function () { render(current + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') render(current - 1);
      if (e.key === 'ArrowRight') render(current + 1);
    });
    var touchX = null;
    lightbox.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) touchX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (touchX === null || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) render(current + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });
  }

  var copyBtn = document.getElementById('copy-sha');
  var sha = document.getElementById('apk-sha');
  if (copyBtn && sha) {
    copyBtn.addEventListener('click', function () {
      var text = sha.textContent.trim();
      function done(ok) {
        copyBtn.textContent = ok ? 'Скопировано' : 'Выделите вручную';
        window.setTimeout(function () { copyBtn.textContent = 'Скопировать'; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        try {
          var range = document.createRange();
          range.selectNodeContents(sha);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          done(document.execCommand('copy'));
        } catch (e) { done(false); }
      }
    });
  }

  document.querySelectorAll('[data-social]').forEach(function (a) {
    if (!a.getAttribute('href') || a.getAttribute('href') === '#') a.style.display = 'none';
  });
})();
