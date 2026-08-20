/* ============================================================
   NAMO HOTEL & TRAVEL — Gallery JS (Slider + Lightbox)
   ============================================================ */

(function () {
  'use strict';

  /* ── Lightbox ── */
  const lightbox    = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(function () { lightboxImg.src = ''; }, 400);
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  /* ── Gallery Carousel Slider ── */
  document.querySelectorAll('.gc-wrapper').forEach(function (wrapper) {
    var track     = wrapper.querySelector('.gc-track');
    var cards     = wrapper.querySelectorAll('.gc-card');
    var prevBtn   = wrapper.querySelector('.gc-arrow--prev');
    var nextBtn   = wrapper.querySelector('.gc-arrow--next');
    var dotsWrap  = wrapper.querySelector('.gc-dots');

    if (!track || cards.length === 0) return;

    // Determine visible count from computed card width vs wrapper width
    var currentIndex = 0;

    function getVisibleCount() {
      var w = wrapper.getBoundingClientRect().width;
      if (w <= 540)  return 1;
      if (w <= 900)  return 2;
      return 4;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getVisibleCount());
    }

    function getCardWidth() {
      // card + gap (gap = 1rem = 16px typically)
      if (!cards[0]) return 0;
      var gap = parseFloat(getComputedStyle(track).gap) || 16;
      return cards[0].getBoundingClientRect().width + gap;
    }

    function goTo(idx) {
      var max = getMaxIndex();
      currentIndex = Math.max(0, Math.min(idx, max));
      var cardW = getCardWidth();
      track.style.transform = 'translateX(' + (-currentIndex * cardW) + 'px)';
      updateUI();
    }

    function updateUI() {
      var max = getMaxIndex();
      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex >= max;

      if (dotsWrap) {
        dotsWrap.querySelectorAll('.gc-dot').forEach(function (dot, i) {
          dot.classList.toggle('gc-dot--active', i === currentIndex);
          dot.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
        });
      }
    }

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      var count = getMaxIndex() + 1;
      if (count <= 1) { dotsWrap.style.display = 'none'; return; }
      dotsWrap.style.display = '';
      for (var i = 0; i < count; i++) {
        (function (idx) {
          var btn = document.createElement('button');
          btn.className = 'gc-dot' + (idx === 0 ? ' gc-dot--active' : '');
          btn.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
          btn.id = 'gc-dot-html-' + idx;
          btn.addEventListener('click', function () { goTo(idx); });
          dotsWrap.appendChild(btn);
        })(i);
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(currentIndex + 1); });

    // Lightbox on card click
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        var img = card.querySelector('img');
        if (img) openLightbox(img.src, img.alt);
      });
    });

    // Build dots & init
    buildDots();
    updateUI();

    // Rebuild on resize (debounced)
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        buildDots();
        goTo(Math.min(currentIndex, getMaxIndex()));
      }, 180);
    });
  });

})();
