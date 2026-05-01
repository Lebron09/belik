document.addEventListener('DOMContentLoaded', () => {
  const hero = document.querySelector('.hero');
  let startY = 0;
  let isAnimating = false;

  const typewriterOut = document.getElementById('typewriter-out');
  const typewriterCaret = document.getElementById('typewriter-caret');
  const spaceTypewriter = document.getElementById('space-typewriter');
  const TYPEWRITER_TEXT = 'Это моё сердце';

  let spaceIntroStarted = false;

  const reduceMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const runTypewriter = () => {
    if (!typewriterOut) return;
    if (reduceMotion()) {
      typewriterOut.textContent = TYPEWRITER_TEXT;
      if (typewriterCaret) typewriterCaret.classList.add('is-hidden');
      spaceTypewriter?.setAttribute('aria-label', TYPEWRITER_TEXT);
      return;
    }
    if (typewriterCaret) typewriterCaret.classList.remove('is-hidden');
    typewriterOut.textContent = '';
    let i = 0;
    const tick = () => {
      if (i < TYPEWRITER_TEXT.length) {
        typewriterOut.textContent += TYPEWRITER_TEXT[i];
        i += 1;
        const delay = i === 1 ? 380 : 75 + Math.random() * 65;
        window.setTimeout(tick, delay);
      } else {
        spaceTypewriter?.setAttribute('aria-label', TYPEWRITER_TEXT);
      }
    };
    tick();
  };

  const onSecondScreenShown = () => {
    if (spaceIntroStarted) return;
    spaceIntroStarted = true;
    runTypewriter();
  };

  const hideHero = () => {
    if (isAnimating || hero.classList.contains('is-hidden')) return;
    isAnimating = true;
    hero.classList.add('is-hidden');
    window.setTimeout(() => {
      isAnimating = false;
      onSecondScreenShown();
    }, 820);
  };

  document.addEventListener(
    'touchstart',
    (e) => {
      startY = e.touches[0].clientY;
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!startY) return;
      const currentY = e.touches[0].clientY;
      const diff = startY - currentY;
      if (diff > 40) {
        hideHero();
        startY = 0;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'wheel',
    (e) => {
      if (e.deltaY > 10) {
        hideHero();
      }
    },
    { passive: true }
  );

  /* Сердце — открыть «что внутри» (варианты из heart-reveals.js) */
  const sheet = document.getElementById('heart-sheet');
  const heartBtn = document.getElementById('heart-btn');
  const sheetClose = document.getElementById('heart-sheet-close');
  const sheetBackdrop = document.getElementById('heart-sheet-backdrop');
  const sheetTitle = document.getElementById('heart-sheet-title');
  const sheetText = document.getElementById('heart-sheet-text');
  const sheetMedia = document.getElementById('heart-sheet-media');

  const reveals =
    typeof HEART_REVEALS !== 'undefined' && Array.isArray(HEART_REVEALS) ? HEART_REVEALS : [];
  /** Индексы ещё не показанных в текущем «круге»; когда пусто — снова все, в новом случайном порядке. */
  let heartRevealPool = [];

  const pauseSheetVideo = () => {
    const v = sheetMedia && sheetMedia.querySelector('video');
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  };

  const renderHeartReveal = (item) => {
    if (!sheetTitle || !sheetText || !sheetMedia) return;
    sheetTitle.textContent = item.title || '';
    sheetText.textContent = item.text || '';
    sheetMedia.innerHTML = '';
    const m = item.media;
    if (!m) return;
    if (m.type === 'video') {
      const v = document.createElement('video');
      v.className = 'heart-sheet__video';
      v.controls = true;
      v.setAttribute('playsinline', '');
      v.preload = 'metadata';
      v.src = m.src;
      sheetMedia.appendChild(v);
    } else if (m.type === 'image') {
      const img = document.createElement('img');
      img.className = 'heart-sheet__img';
      img.src = m.src;
      img.alt = m.alt || '';
      img.loading = 'lazy';
      sheetMedia.appendChild(img);
    }
  };

  const pickHeartReveal = () => {
    if (!reveals.length) return null;
    if (heartRevealPool.length === 0) {
      heartRevealPool = reveals.map(function (_, i) {
        return i;
      });
    }
    var pick = Math.floor(Math.random() * heartRevealPool.length);
    var idx = heartRevealPool.splice(pick, 1)[0];
    return reveals[idx];
  };

  const openSheet = () => {
    if (!sheet) return;
    const item = pickHeartReveal();
    if (item) renderHeartReveal(item);
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    sheetClose.focus({ preventScroll: true });
  };

  const closeSheet = () => {
    if (!sheet) return;
    pauseSheetVideo();
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (heartBtn) heartBtn.focus({ preventScroll: true });
  };

  if (heartBtn) {
    heartBtn.addEventListener('click', openSheet);
  }
  if (sheetClose) {
    sheetClose.addEventListener('click', closeSheet);
  }
  if (sheetBackdrop) {
    sheetBackdrop.addEventListener('click', closeSheet);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet && !sheet.hidden) {
      closeSheet();
    }
  });
});
