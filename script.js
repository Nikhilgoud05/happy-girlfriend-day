/* ============================================================
   Happy Girlfriend Day — interactions
   No frameworks, no dependencies. Every effect below is scoped
   to run only if its DOM target exists, so sections can be
   removed without breaking the rest.
   ============================================================ */

/* ---------- Editable content ----------
   Add/remove entries here — the sliders below adapt automatically. */
const STORY_DATA = [
  {
    type: 'photo', src: 'images/photo1.jpg', alt: 'A childhood photo',
    caption: '\u201cThe little girl in this picture had no idea she would one day become someone\u2019s favorite person.\u201d'
  },
  {
    type: 'photo', src: 'images/photo2.jpg', alt: 'The first movie we watched together',
    caption: '\u201cI barely remember the movie. I only remember how happy I was sitting beside you.\u201d'
  },
  {
    type: 'photo', src: 'images/photo3.jpg', alt: 'A birthday memory',
    caption: '\u201cSome birthdays are remembered because of the celebration. I\u2019ll always remember this one because I got to celebrate you.\u201d'
  },
  {
    type: 'photo', src: 'images/photo4.jpg', alt: 'A favorite photo of us',
    caption: '\u201cSome moments don\u2019t need words. They only need to be remembered.\u201d'
  },
  {
    type: 'video', src: 'videos/video1.mp4',
    caption: '\u201cSome memories deserve more than a photograph \u2014 they deserve to be relived.\u201d'
  },
  {
    type: 'video', src: 'videos/video2.mp4',
    caption: '\u201cThis one, I could watch a hundred times and still feel it the same way.\u201d'
  }
];

const LOVE_DATA = [
  { icon: '\u2764\ufe0f', text: 'Your smile makes everything feel lighter.' },
  { icon: '\ud83c\udf38', text: 'Your kindness inspires me every day.' },
  { icon: '\u2728', text: 'You make even ordinary moments unforgettable.' },
  { icon: '\ud83e\udd0d', text: 'I love how comfortable I feel around you.' },
  { icon: '\ud83c\udf19', text: 'You make life peaceful.' },
  { icon: '\ud83d\udc96', text: 'Thank you for choosing me every day.' }
];

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Floating hearts (ambient background) ---------- */
  const heartsLayer = document.getElementById('floatingHearts');
  const HEART_COUNT = window.innerWidth < 700 ? 10 : 18;
  const glyphs = ['❤','🤍','🌸'];
  for (let i = 0; i < HEART_COUNT; i++) {
    const span = document.createElement('span');
    span.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    span.style.left = Math.random() * 100 + 'vw';
    span.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    const duration = 14 + Math.random() * 14;
    span.style.animationDuration = duration + 's';
    span.style.animationDelay = -(Math.random() * duration) + 's';
    span.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
    heartsLayer.appendChild(span);
  }

  /* ---------- 2. Scroll garland progress ---------- */
  const garlandFill = document.getElementById('garlandFill');
  function updateGarland() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    garlandFill.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateGarland, { passive: true });
  updateGarland();

  /* ---------- 3. Scroll-reveal (story slider, love slider, message, transition) ---------- */
  const revealTargets = document.querySelectorAll('.slider, .message-text, .section-transition');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- 4. Lightbox (opened from the story slider — photo memories only) ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const storyFrame = document.getElementById('storyFrame');
  if (storyFrame) {
    storyFrame.addEventListener('click', () => {
      if (!storyFrame.classList.contains('is-photo')) return; // no lightbox for videos
      const img = document.getElementById('storyImg');
      if (!img.src) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
    });
  }
  function closeLightbox() { lightbox.classList.remove('open'); }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  /* ---------- 4b. Generic one-at-a-time slider (reused by "Our Story" + love cards) ----------
     config: { total, prevBtn, nextBtn, counterEl, render(index), containerEl,
               enableKeyboard, enableSwipe }
     render(index) paints slide content; this helper only owns the index,
     button disabled-state, counter text, and (optionally) keyboard/swipe input. */
  function createSlider({ total, prevBtn, nextBtn, counterEl, render, containerEl, enableKeyboard, enableSwipe }) {
    let index = 0;

    function paint() {
      counterEl.textContent = `${index + 1} / ${total}`;
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === total - 1;
      render(index);
    }

    function goTo(nextIndex) {
      if (nextIndex < 0 || nextIndex >= total || nextIndex === index) return;
      index = nextIndex;
      paint();
    }

    prevBtn.addEventListener('click', () => goTo(index - 1));
    nextBtn.addEventListener('click', () => goTo(index + 1));

    // Keyboard: only act on Left/Right while this slider is scrolled into view,
    // so it doesn't hijack arrow keys used elsewhere on the page.
    if (enableKeyboard && containerEl) {
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const rect = containerEl.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
        if (!inView) return;
        if (e.key === 'ArrowLeft') goTo(index - 1);
        if (e.key === 'ArrowRight') goTo(index + 1);
      });
    }

    // Swipe: simple horizontal drag threshold, ignores mostly-vertical scrolls.
    if (enableSwipe && containerEl) {
      let startX = 0, startY = 0;
      containerEl.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
      }, { passive: true });
      containerEl.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
        if (dx < 0) goTo(index + 1); else goTo(index - 1);
      }, { passive: true });
    }

    paint(); // initial render
    return { goTo };
  }

  /* ---------- 4c. "Our Story" slider — mixed photos + videos, chronological ---------- */
  const storySliderEl = document.getElementById('storySlider');
  if (storySliderEl && STORY_DATA.length) {
    const storyImg = document.getElementById('storyImg');
    const storyVideo = document.getElementById('storyVideo');
    const storyCaption = document.getElementById('storyCaption');

    createSlider({
      total: STORY_DATA.length,
      prevBtn: document.getElementById('storyPrev'),
      nextBtn: document.getElementById('storyNext'),
      counterEl: document.getElementById('storyCounter'),
      containerEl: storySliderEl,
      enableKeyboard: true,
      enableSwipe: true,
      render(index) {
        const memory = STORY_DATA[index];

        // Always pause any playing video before switching memories.
        if (!storyVideo.paused) storyVideo.pause();

        storyImg.classList.add('fading');
        storyVideo.classList.add('fading');
        storyCaption.classList.add('fading');

        setTimeout(() => {
          storyCaption.textContent = memory.caption;
          storyCaption.classList.remove('fading');

          if (memory.type === 'photo') {
            storyFrame.classList.add('is-photo');
            storyVideo.removeAttribute('src');
            storyVideo.classList.remove('loaded');
            storyImg.src = memory.src;
            storyImg.alt = memory.alt || '';
            storyImg.classList.remove('fading');
            storyImg.classList.add('loaded');
          } else {
            storyFrame.classList.remove('is-photo');
            storyImg.removeAttribute('src');
            storyImg.classList.remove('loaded');
            storyVideo.src = memory.src;
            storyVideo.classList.remove('fading');
            storyVideo.classList.add('loaded');
            storyVideo.play().catch(() => { /* file not yet added — ignore */ });
          }
        }, 260);
      }
    });
  }

  /* ---------- 4d. Love-message slider ---------- */
  const loveSliderEl = document.getElementById('loveSlider');
  if (loveSliderEl && LOVE_DATA.length) {
    const loveCard = document.getElementById('loveCard');
    const loveIcon = document.getElementById('loveIcon');
    const loveText = document.getElementById('loveText');

    createSlider({
      total: LOVE_DATA.length,
      prevBtn: document.getElementById('lovePrev'),
      nextBtn: document.getElementById('loveNext'),
      counterEl: document.getElementById('loveCounter'),
      render(index) {
        const { icon, text } = LOVE_DATA[index];
        loveCard.classList.add('fading');
        setTimeout(() => {
          loveIcon.textContent = icon;
          loveText.textContent = text;
          loveCard.classList.remove('fading');
        }, 260);
      }
    });
  }

  /* ---------- 6. Quotes carousel, auto-advance every 5s ---------- */
  const quotes = document.querySelectorAll('.carousel-quote');
  const dotsWrap = document.getElementById('carouselDots');
  let quoteIndex = 0;
  if (quotes.length && dotsWrap) {
    quotes.forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => showQuote(i));
      dotsWrap.appendChild(dot);
    });
    const dots = dotsWrap.querySelectorAll('span');

    function showQuote(i) {
      quotes[quoteIndex].classList.remove('active');
      dots[quoteIndex].classList.remove('active');
      quoteIndex = i;
      quotes[quoteIndex].classList.add('active');
      dots[quoteIndex].classList.add('active');
    }

    let carouselTimer = setInterval(() => {
      showQuote((quoteIndex + 1) % quotes.length);
    }, 5000);

    // Pause the timer while the tab is hidden to avoid jumps on return
    document.addEventListener('visibilitychange', () => {
      clearInterval(carouselTimer);
      if (!document.hidden) {
        carouselTimer = setInterval(() => {
          showQuote((quoteIndex + 1) % quotes.length);
        }, 5000);
      }
    });
  }

  /* ---------- 7. Button ripple effect ---------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------- 8. Background music toggle ---------- */
  const musicBtn = document.getElementById('musicBtn');
  const bgMusic = document.getElementById('bgMusic');
  if (musicBtn && bgMusic) {
    musicBtn.addEventListener('click', () => {
      if (bgMusic.paused) {
        bgMusic.volume = 0.4;
        bgMusic.play().catch(() => { /* file not yet added — ignore */ });
        musicBtn.setAttribute('aria-pressed', 'true');
        musicBtn.setAttribute('aria-label', 'Pause background music');
      } else {
        bgMusic.pause();
        musicBtn.setAttribute('aria-pressed', 'false');
        musicBtn.setAttribute('aria-label', 'Play background music');
      }
    });
  }

  /* ---------- 9. Subtle cursor sparkle (desktop only, throttled) ---------- */
  const isTouchDevice = matchMedia('(pointer: coarse)').matches;
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isTouchDevice && !prefersReducedMotion) {
    let lastSparkle = 0;
    document.addEventListener('mousemove', (e) => {
      const now = Date.now();
      if (now - lastSparkle < 90) return; // throttle so it stays subtle
      lastSparkle = now;
      const sparkle = document.createElement('div');
      sparkle.className = 'sparkle';
      sparkle.style.left = e.clientX + 'px';
      sparkle.style.top = e.clientY + 'px';
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 700);
    });
  }

  /* ---------- 10. Confetti on final section reveal ---------- */
  const finalSection = document.getElementById('final');
  const canvas = document.getElementById('confettiCanvas');
  if (finalSection && canvas) {
    const ctx = canvas.getContext('2d');
    let confettiPieces = [];
    let confettiRunning = false;
    let confettiFrame;

    function resizeCanvas() {
      canvas.width = finalSection.clientWidth;
      canvas.height = finalSection.clientHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function makeConfetti() {
      const colors = ['#f2b6c6', '#d98ca3', '#f4dfd0', '#ffffff'];
      confettiPieces = Array.from({ length: 60 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        r: 3 + Math.random() * 4,
        speed: 0.6 + Math.random() * 1.2,
        drift: (Math.random() - 0.5) * 0.6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.05
      }));
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiPieces.forEach(p => {
        p.y += p.speed;
        p.x += p.drift;
        p.rotation += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
        ctx.restore();
      });
      confettiPieces = confettiPieces.filter(p => p.y < canvas.height + 30);
      if (confettiPieces.length > 0) {
        confettiFrame = requestAnimationFrame(tick);
      } else {
        confettiRunning = false;
      }
    }

    const finalObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !confettiRunning) {
          confettiRunning = true;
          resizeCanvas();
          makeConfetti();
          cancelAnimationFrame(confettiFrame);
          tick();
        }
      });
    }, { threshold: 0.5 });
    finalObserver.observe(finalSection);
  }

  /* ---------- 11. Welcome screen ----------
     Shown on load; dismissing it reveals the hero and starts the music.
     Reuses the bgMusic/musicBtn from section 8 — do not redeclare them
     here, or you'll get a duplicate-const error that silently breaks
     every script below it. */
  const welcomeScreen = document.getElementById('welcomeScreen');
  const startStoryBtn = document.getElementById('startStory');
  const heroSection = document.getElementById('hero');
  if (welcomeScreen && startStoryBtn) {
    startStoryBtn.addEventListener('click', () => {
      if (bgMusic) {
        bgMusic.volume = 0.4;
        bgMusic.play().catch(() => { /* file not yet added — ignore */ });
        if (musicBtn) {
          musicBtn.setAttribute('aria-pressed', 'true');
          musicBtn.setAttribute('aria-label', 'Pause background music');
        }
      }
      if (heroSection) heroSection.classList.add('show');
      welcomeScreen.classList.add('hide');
      setTimeout(() => welcomeScreen.remove(), 800);
    });
  } else if (heroSection) {
    // No welcome screen on the page — make sure the hero isn't stuck hidden.
    heroSection.classList.add('show');
  }

});
