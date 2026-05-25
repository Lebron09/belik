document.addEventListener('DOMContentLoaded', () => {
  const hero = document.querySelector('.hero');
  let startY = 0;
  let isAnimating = false;

  const typewriterOut = document.getElementById('typewriter-out');
  const typewriterCaret = document.getElementById('typewriter-caret');
  const spaceTypewriter = document.getElementById('space-typewriter');
  const spaceHint = document.getElementById('space-hint');
  const spaceHintSub = document.getElementById('space-hint-sub');
  const TYPEWRITER_TEXT = 'Это моё сердце';
  const HINT_TEXT = 'Нажимай на него. Обязательно до конца';

  let spaceIntroStarted = false;

  const reduceMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const showHint = () => {
    if (!spaceHint) return;
    spaceHint.hidden = false;
    if (spaceHintSub) spaceHintSub.hidden = false;
    if (reduceMotion()) {
      spaceHint.classList.add('is-visible');
      if (spaceHintSub) spaceHintSub.classList.add('is-visible');
    } else {
      requestAnimationFrame(() => {
        spaceHint.classList.add('is-visible');
        if (spaceHintSub) spaceHintSub.classList.add('is-visible');
      });
    }
    spaceTypewriter?.setAttribute('aria-label', TYPEWRITER_TEXT + '. ' + HINT_TEXT);
  };

  const runTypewriter = () => {
    if (!typewriterOut) return;
    if (reduceMotion()) {
      typewriterOut.textContent = TYPEWRITER_TEXT;
      if (typewriterCaret) typewriterCaret.classList.add('is-hidden');
      spaceTypewriter?.setAttribute('aria-label', TYPEWRITER_TEXT);
      showHint();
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
        showHint();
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
  const heartVisual = document.getElementById('heart-visual');
  const heartShards = document.getElementById('heart-shards');
  const spaceMain = document.getElementById('space-main');
  const heartFireworks = document.getElementById('heart-fireworks');
  const sheetClose = document.getElementById('heart-sheet-close');
  const sheetBackdrop = document.getElementById('heart-sheet-backdrop');
  const sheetTitle = document.getElementById('heart-sheet-title');
  const sheetText = document.getElementById('heart-sheet-text');
  const sheetMedia = document.getElementById('heart-sheet-media');

  const finale = document.getElementById('heart-finale');
  const finaleBackdrop = document.getElementById('heart-finale-backdrop');
  const finaleVideo = document.getElementById('heart-finale-video');
  const finaleYes = document.getElementById('heart-finale-yes');
  const finaleNo = document.getElementById('heart-finale-no');

  const reveals =
    typeof HEART_REVEALS !== 'undefined' && Array.isArray(HEART_REVEALS) ? HEART_REVEALS : [];
  /** Индексы ещё не показанных; когда пул пуст — все карточки просмотрены. */
  let heartRevealPool = [];
  let allRevealsSeen = false;
  let finaleResolved = false;
  let fireworksTimer = null;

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

  const pauseFinaleVideo = () => {
    if (!finaleVideo) return;
    finaleVideo.pause();
    finaleVideo.currentTime = 0;
  };

  const pickHeartReveal = () => {
    if (allRevealsSeen || !reveals.length) return null;
    if (heartRevealPool.length === 0) {
      heartRevealPool = reveals.map(function (_, i) {
        return i;
      });
    }
    var pick = Math.floor(Math.random() * heartRevealPool.length);
    var idx = heartRevealPool.splice(pick, 1)[0];
    if (heartRevealPool.length === 0) {
      allRevealsSeen = true;
    }
    return reveals[idx];
  };

  const openFinale = () => {
    if (!finale || finaleResolved) return;
    pauseSheetVideo();
    if (sheet) sheet.hidden = true;
    finale.hidden = false;
    document.body.style.overflow = 'hidden';
    if (finaleYes) finaleYes.focus({ preventScroll: true });
  };

  const closeFinale = () => {
    if (!finale) return;
    pauseFinaleVideo();
    finale.hidden = true;
    if (!sheet || sheet.hidden) {
      document.body.style.overflow = '';
    }
  };

  const setFinaleButtonsDisabled = (disabled) => {
    if (finaleYes) finaleYes.disabled = disabled;
    if (finaleNo) finaleNo.disabled = disabled;
  };

  const getHeartCenter = () => {
    if (!heartBtn || !spaceMain) return { x: 0, y: 0 };
    const btn = heartBtn.getBoundingClientRect();
    const main = spaceMain.getBoundingClientRect();
    return {
      x: btn.left + btn.width / 2 - main.left,
      y: btn.top + btn.height / 2 - main.top,
    };
  };

  const spawnFireworkBurst = (cx, cy) => {
    if (!heartFireworks || reduceMotion()) return;
    const colors = ['#ff1a1a', '#ffd166', '#ff69b4', '#fff5e6', '#7ee8fa', '#00ffcc', '#ff00ff'];
    const count = 75;
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('span');
      const isTrail = i % 4 === 0;
      p.className = isTrail ? 'firework-particle firework-particle--trail' : 'firework-particle';
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.color = colors[Math.floor(Math.random() * colors.length)];
      if (isTrail) {
        p.style.background = p.style.color;
      } else {
        p.style.background = p.style.color;
      }
      const angle = Math.random() * Math.PI * 2;
      const dist = 100 + Math.random() * 280;
      p.style.setProperty('--fx', Math.cos(angle) * dist + 'px');
      p.style.setProperty('--fy', Math.sin(angle) * dist + 'px');
      p.addEventListener('animationend', () => p.remove());
      heartFireworks.appendChild(p);
    }
  };

  const stopFireworks = () => {
    if (fireworksTimer) {
      window.clearInterval(fireworksTimer);
      fireworksTimer = null;
    }
  };

  const launchFireworks = () => {
    if (!heartFireworks) return;
    stopFireworks();
    heartBtn?.classList.add('is-celebrating');
    const burst = () => {
      const c = getHeartCenter();
      spawnFireworkBurst(c.x, c.y);
    };
    burst();
    if (!reduceMotion()) {
      fireworksTimer = window.setInterval(burst, 520);
      window.setTimeout(stopFireworks, 8000);
    }
  };

  const breakHeart = () => {
    if (!heartBtn || !heartVisual || !heartShards) return;
    heartBtn.disabled = true;
    heartBtn.classList.add('is-broken');
    heartVisual.classList.add('is-hidden');
    heartShards.hidden = false;
    heartShards.innerHTML = '';
    const shardCount = 20;
    for (let i = 0; i < shardCount; i += 1) {
      const shard = document.createElement('span');
      shard.className = 'heart-shard';
      const angle = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dist = 90 + Math.random() * 85;
      shard.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
      shard.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
      shard.style.setProperty('--rot', (angle * 180) / Math.PI + (Math.random() - 0.5) * 50 + 'deg');
      shard.style.animationDelay = Math.random() * 0.3 + 's';
      shard.style.animationDuration = 2.5 + Math.random() * 1.5 + 's';
      heartShards.appendChild(shard);
    }
  };

  const TELEGRAM_BOT_TOKEN = '5519467922:AAEA4r-ML26YR9TvMZPS05rve6SgL4_pL1w';
  const TELEGRAM_CHAT_ID = '679882835'; // ВАЖНО: замени на свой chat_id (можно узнать через @userinfobot)

  const sendToTelegram = (text) => {
    if (TELEGRAM_CHAT_ID === 'ТВОЙ_CHAT_ID') {
      console.warn('Укажите TELEGRAM_CHAT_ID для отправки сообщения в Telegram');
      return;
    }
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
      }),
    }).catch((err) => console.error('Ошибка отправки в Telegram', err));
  };

  const onFinaleYes = () => {
    if (finaleResolved) return;
    finaleResolved = true;
    sendToTelegram('Она ответила: ДА ❤️');
    setFinaleButtonsDisabled(true);
    closeFinale();
    launchFireworks();
    if (heartBtn) {
      heartBtn.disabled = false;
      heartBtn.setAttribute('aria-label', 'Сердце с праздничным салютом');
    }
  };

  const onFinaleNo = () => {
    if (finaleResolved) return;
    finaleResolved = true;
    sendToTelegram('Она ответила: НЕТ 💔');
    setFinaleButtonsDisabled(true);
    closeFinale();
    stopFireworks();
    heartBtn?.classList.remove('is-celebrating');
    breakHeart();
    if (heartBtn) {
      heartBtn.setAttribute('aria-label', 'Разбитое сердце');
    }
  };

  const openSheet = () => {
    if (finaleResolved && heartBtn?.disabled) return;
    if (allRevealsSeen && !finaleResolved) {
      openFinale();
      return;
    }
    if (finaleResolved) {
      if (heartBtn?.classList.contains('is-celebrating')) {
        launchFireworks();
      }
      return;
    }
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
    if (allRevealsSeen && !finaleResolved) {
      window.setTimeout(openFinale, 400);
      return;
    }
    if (!finale || finale.hidden) {
      document.body.style.overflow = '';
    }
    if (heartBtn && !heartBtn.disabled) heartBtn.focus({ preventScroll: true });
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
  if (finaleYes) {
    finaleYes.addEventListener('click', onFinaleYes);
  }
  if (finaleNo) {
    finaleNo.addEventListener('click', onFinaleNo);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet && !sheet.hidden) {
      closeSheet();
    }
  });

  // Отправляем уведомление о том, что кто-то зашел на сайт
  sendToTelegram('👀 Кто-то зашел на сайт!');
});
