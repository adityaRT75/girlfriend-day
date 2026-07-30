/* =========================================================
   GIRLFRIEND'S DAY — SCRIPT
   Vanilla JS. GSAP for transitions. No frameworks.
   ========================================================= */

(() => {
  'use strict';

  /* ---------------------------------------------------------
     0. SHARED STATE
  --------------------------------------------------------- */
  const PAGE_ORDER = ['landing', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  let currentIndex = 0;
  let isTransitioning = false;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $all = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------
     1. LOADING SCREEN
  --------------------------------------------------------- */
  function runLoadingScreen() {
    const fill = $('#loading-bar-fill');
    const screen = $('#loading-screen');
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 18 + 6;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        fill.style.width = progress + '%';
        setTimeout(() => {
          if (window.gsap) {
            gsap.to(screen, {
              opacity: 0, duration: 0.6, ease: 'power2.out',
              onComplete: () => { screen.style.display = 'none'; }
            });
          } else {
            screen.style.display = 'none';
          }
          initApp();
        }, 350);
        return;
      }
      fill.style.width = progress + '%';
    }, 220);
  }

  /* ---------------------------------------------------------
     2. PAGE NAVIGATION with GSAP transitions
  --------------------------------------------------------- */
  function pageEl(name) {
    return name === 'landing' ? $('#page-landing') : $(`#page-${name}`);
  }

  function buildNavDots() {
    const dotsWrap = $('#nav-dots');
    dotsWrap.innerHTML = '';
    PAGE_ORDER.forEach((name, i) => {
      if (name === 'landing') return; // no dot for landing
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === currentIndex ? ' active' : '');
      dotsWrap.appendChild(dot);
    });
  }

  function updateNavState() {
    const nav = $('#site-nav');
    if (currentIndex === 0) {
      nav.style.display = 'none';
    } else {
      nav.style.display = 'flex';
    }
    $('#prev-btn').disabled = currentIndex <= 1;
    $('#next-btn').disabled = currentIndex >= PAGE_ORDER.length - 1;
    buildNavDots();
  }

  function goToIndex(newIndex, direction) {
    if (isTransitioning) return;
    if (newIndex < 0 || newIndex >= PAGE_ORDER.length) return;
    isTransitioning = true;

    const oldName = PAGE_ORDER[currentIndex];
    const newName = PAGE_ORDER[newIndex];
    const oldEl = pageEl(oldName);
    const newEl = pageEl(newName);
    const dir = direction || (newIndex > currentIndex ? 1 : -1);

    const finishSwap = () => {
      oldEl.classList.remove('active');
      newEl.classList.add('active');
      currentIndex = newIndex;
      updateNavState();
      onPageEnter(newName);
      try { localStorage.setItem('gfd_last_page', String(currentIndex)); } catch (e) {}
    };

    if (window.gsap) {
      gsap.to(oldEl, {
        opacity: 0, scale: 0.92, filter: 'blur(8px)', x: dir * -40,
        duration: 0.35, ease: 'power2.in',
        onComplete: () => {
          gsap.set(oldEl, { opacity: '', scale: '', filter: '', x: '' });
          finishSwap();
          gsap.fromTo(newEl,
            { opacity: 0, scale: 0.92, filter: 'blur(8px)', x: dir * 40 },
            { opacity: 1, scale: 1, filter: 'blur(0px)', x: 0, duration: 0.5, ease: 'power2.out',
              onComplete: () => { isTransitioning = false; } }
          );
        }
      });
    } else {
      finishSwap();
      isTransitioning = false;
    }
  }

  function nextPage() { goToIndex(currentIndex + 1, 1); }
  function prevPage() { goToIndex(currentIndex - 1, -1); }

  /* Per-page enter hooks (lazy init / re-trigger animations) */
  function onPageEnter(name) {
    if (name === '2') startLetterTyping();
    if (name === '3') animateAlbumEntrance();
    if (name === '7') animateTimelineEntrance();
  }

  /* ---------------------------------------------------------
     3. INIT APP (after loading screen)
  --------------------------------------------------------- */
  function initApp() {
    buildPolaroidRing();
    updateNavState();

    $('#open-surprise-btn').addEventListener('click', () => nextPage());
    $('#next-btn').addEventListener('click', nextPage);
    $('#prev-btn').addEventListener('click', prevPage);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') nextPage();
      if (e.key === 'ArrowLeft') prevPage();
    });

    initMusicPlayer();
    initCustomCursor();
    initAmbientParticles();
    initGiftPage();
    initFlipCards();
    initUnoCard();
    initCoupons();
    initJar();
    initScratchCard();
    initFinalPage();
    initEasterEgg();
  }

  /* ---------------------------------------------------------
     4. MUSIC PLAYER
  --------------------------------------------------------- */
  function initMusicPlayer() {
    const audio = $('#bg-audio');
    const toggleBtn = $('#music-toggle-btn');
    const panel = $('#music-panel');
    const playBtn = $('#music-play-btn');
    const playIcon = $('#music-play-icon');
    const volSlider = $('#volume-slider');
    const progressFill = $('#music-progress-fill');
    const progressTrack = $('#music-progress-track');
    const status = $('#music-status');
    const vinylMini = $('#vinyl-mini');
    const albumVinyl = $('#album-vinyl');

    audio.volume = 0.6;

    toggleBtn.addEventListener('click', () => panel.classList.toggle('open'));

    function setPlayingUI(playing) {
      playIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
      vinylMini.classList.toggle('playing', playing);
      if (albumVinyl) albumVinyl.classList.toggle('playing', playing);
      status.textContent = playing ? 'Now playing…' : 'Paused';
    }

    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(() => setPlayingUI(true)).catch(() => {
          status.textContent = 'Add love.mp3 to assets/music to hear this ♫';
        });
      } else {
        audio.pause();
        setPlayingUI(false);
      }
    });

    volSlider.addEventListener('input', () => { audio.volume = volSlider.value / 100; });

    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        progressFill.style.width = (audio.currentTime / audio.duration * 100) + '%';
      }
    });
    progressTrack.addEventListener('click', (e) => {
      const rect = progressTrack.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      if (audio.duration) audio.currentTime = pct * audio.duration;
    });

    // Try to auto-play softly after first user interaction anywhere on page
    let attemptedAutoplay = false;
    function tryAutoplay() {
      if (attemptedAutoplay) return;
      attemptedAutoplay = true;
      audio.play().then(() => setPlayingUI(true)).catch(() => { /* silently ignore */ });
    }
    ['click', 'keydown', 'touchstart'].forEach(evt =>
      document.addEventListener(evt, tryAutoplay, { once: true })
    );

    audio.addEventListener('error', () => {
      status.textContent = 'Add love.mp3 to assets/music to hear this ♫';
    });
  }

  /* ---------------------------------------------------------
     5. CUSTOM CURSOR — heart cursor leaving tiny hearts
  --------------------------------------------------------- */
  function initCustomCursor() {
    const canvas = $('#cursor-canvas');
    if (!canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouseX = -100, mouseY = -100;
    let lastSpawn = 0;

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return; // skip on touch devices, rely on default cursor

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      const now = performance.now();
      if (now - lastSpawn > 60) {
        lastSpawn = now;
        particles.push({ x: mouseX, y: mouseY, life: 1, size: 10 + Math.random() * 6, drift: (Math.random() - 0.5) * 0.6 });
        if (particles.length > 40) particles.shift();
      }
    });

    function drawHeart(x, y, size, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.font = `${size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#E8547C';
      ctx.fillText('❤', 0, 0);
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.y -= 0.6;
        p.x += p.drift;
        p.life -= 0.02;
        drawHeart(p.x, p.y, p.size, Math.max(p.life, 0));
      });
      particles = particles.filter(p => p.life > 0);
      // main cursor heart
      if (mouseX > -50) drawHeart(mouseX, mouseY, 16, 0.9);
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------------------------------------------------------
     6. AMBIENT PARTICLES — floating hearts / sparkles / petals
  --------------------------------------------------------- */
  function initAmbientParticles() {
    const canvas = $('#ambient-canvas');
    if (!canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const symbols = ['❤', '✨', '🌸', '💗'];
    let items = [];

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    function spawn() {
      items.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 30,
        size: 14 + Math.random() * 18,
        speed: 0.4 + Math.random() * 0.8,
        drift: (Math.random() - 0.5) * 0.8,
        sym: symbols[Math.floor(Math.random() * symbols.length)],
        life: 1,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02
      });
      if (items.length > 45) items.shift();
    }
    setInterval(spawn, 700);

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      items.forEach(p => {
        p.y -= p.speed;
        p.x += p.drift;
        p.angle += p.spin;
        if (p.y < canvas.height * 0.15) p.life -= 0.02;
        ctx.save();
        ctx.globalAlpha = Math.max(p.life, 0) * 0.55;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p.sym, 0, 0);
        ctx.restore();
      });
      items = items.filter(p => p.life > 0);
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------------------------------------------------------
     7. PAGE 1: Gift delivery (bounce is pure CSS; nothing extra needed)
  --------------------------------------------------------- */
  function initGiftPage() { /* animation handled via CSS classes already applied */ }

  /* ---------------------------------------------------------
     8. PAGE 2: Love letter typewriter
  --------------------------------------------------------- */
  const LETTER_TEXT = `Happy Girlfriend's Day, my love.

Thank you for being my safe place.
Thank you for making every ordinary day beautiful.
I promise to always support you.
You are my favourite person.

Love you forever.`;

  let letterTyped = false;
  function startLetterTyping() {
    if (letterTyped) return;
    letterTyped = true;
    const target = $('#letter-typed-text');
    const cursorEl = $('#letter-cursor');
    let i = 0;
    target.textContent = '';

    function typeNext() {
      if (i >= LETTER_TEXT.length) {
        cursorEl.style.display = 'none';
        return;
      }
      target.textContent += LETTER_TEXT[i];
      // spawn a tiny heart occasionally while typing
      if (Math.random() < 0.12) spawnLetterHeart();
      i++;
      const delay = LETTER_TEXT[i - 1] === '\n' ? 260 : 34 + Math.random() * 30;
      setTimeout(typeNext, delay);
    }
    typeNext();
  }

  function spawnLetterHeart() {
    const paper = $('.letter-paper');
    if (!paper) return;
    const heart = document.createElement('span');
    heart.textContent = '❤';
    heart.style.position = 'absolute';
    heart.style.left = (10 + Math.random() * 80) + '%';
    heart.style.bottom = '0';
    heart.style.color = '#E8547C';
    heart.style.pointerEvents = 'none';
    heart.style.fontSize = '14px';
    paper.style.position = 'relative';
    paper.appendChild(heart);
    if (window.gsap) {
      gsap.to(heart, {
        y: -80, opacity: 0, duration: 1.4, ease: 'power1.out',
        onComplete: () => heart.remove()
      });
    } else {
      setTimeout(() => heart.remove(), 1200);
    }
  }

  /* ---------------------------------------------------------
     9. PAGE 3: Memory album — build circular polaroid ring
  --------------------------------------------------------- */
  function buildPolaroidRing() {
    const ring = $('#polaroid-ring');
    if (!ring) return;
    const count = 8;
    const captions = ['day one', 'laughing', 'that trip', 'coffee dates',
                       'silly us', 'cozy night', 'sunset walk', 'forever us'];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const radiusPct = 42;
      const x = 50 + radiusPct * Math.cos(angle);
      const y = 50 + radiusPct * Math.sin(angle);
      const tilt = (Math.random() * 16 - 8).toFixed(1);

      const card = document.createElement('div');
      card.className = 'polaroid';
      card.style.left = x + '%';
      card.style.top = y + '%';
      card.style.transform = `translate(-50%, -50%) rotate(${tilt}deg)`;
      card.tabIndex = 0;

      const img = document.createElement('img');
      img.src = `assets/images/photo${i + 1}.jpg`;
      img.alt = `memory photo ${i + 1}: ${captions[i]}`;
      card.appendChild(img);

      const cap = document.createElement('p');
      cap.className = 'polaroid-caption';
      cap.textContent = captions[i];
      card.appendChild(cap);

      ring.appendChild(card);
    }
  }

  function animateAlbumEntrance() {
    const cards = $all('#polaroid-ring .polaroid');
    if (window.gsap && cards.length) {
      gsap.fromTo(cards, { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: 'back.out(1.7)' });
    }
  }

  /* ---------------------------------------------------------
     10. PAGE 4: Flip cards (love counter)
  --------------------------------------------------------- */
  function initFlipCards() {
    $all('.flip-card').forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
    });
  }

  /* ---------------------------------------------------------
     11. PAGE 5: UNO card flip with sparkles
  --------------------------------------------------------- */
  function initUnoCard() {
    const card = $('#uno-card');
    const sparkWrap = $('#uno-sparkles');
    if (!card) return;
    card.addEventListener('click', () => {
      const willFlip = !card.classList.contains('flipped');
      card.classList.toggle('flipped');
      if (willFlip) burstSparkles();
    });

    function burstSparkles() {
      sparkWrap.innerHTML = '';
      for (let i = 0; i < 14; i++) {
        const s = document.createElement('span');
        s.textContent = '✦';
        s.style.left = (Math.random() * 90 + 5) + '%';
        s.style.top = (Math.random() * 90 + 5) + '%';
        s.style.animationDelay = (Math.random() * 0.3) + 's';
        sparkWrap.appendChild(s);
        requestAnimationFrame(() => s.classList.add('show'));
        setTimeout(() => s.remove(), 1200);
      }
    }
  }

  /* ---------------------------------------------------------
     12. PAGE 6: Coupon book — tear away
  --------------------------------------------------------- */
  function initCoupons() {
    $all('.coupon').forEach(coupon => {
      coupon.addEventListener('click', () => {
        if (coupon.classList.contains('torn')) return;
        coupon.classList.add('torn');
      });
    });
  }

  /* ---------------------------------------------------------
     13. PAGE 7: Timeline entrance animation
  --------------------------------------------------------- */
  let timelineAnimated = false;
  function animateTimelineEntrance() {
    const items = $all('.timeline-item');
    if (!items.length) return;
    if (window.gsap) {
      gsap.fromTo(items, { opacity: 0, x: -24 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.18, ease: 'power2.out' });
    } else {
      items.forEach(i => { i.style.opacity = 1; i.style.transform = 'none'; });
    }
  }

  /* ---------------------------------------------------------
     14. PAGE 8: Message jar — 50+ random notes
  --------------------------------------------------------- */
  const LOVE_NOTES = [
    "You make ordinary moments feel like magic.",
    "I fall for you a little more every single day.",
    "Your laugh is my favorite song on repeat.",
    "Home isn't a place, it's wherever you are.",
    "You are the best part of my everyday.",
    "I love the way you see the world.",
    "Being loved by you is my favorite feeling.",
    "You make hard days feel a little softer.",
    "I still get butterflies around you.",
    "Thank you for choosing me, every day.",
    "You're my favorite notification.",
    "I love how you say my name.",
    "You're the calm in my chaos.",
    "Every memory with you is a favorite one.",
    "You make me want to be better.",
    "I love the little things you do without thinking.",
    "You're proof that good things do happen.",
    "I could listen to you talk for hours.",
    "You're my person, in every timeline.",
    "Loving you is the easiest thing I do.",
    "You make my heart feel full.",
    "I love our inside jokes.",
    "You're my favorite hello and hardest goodbye.",
    "With you, forever doesn't feel long enough.",
    "You're the reason I believe in soft things.",
    "I love how safe you make me feel.",
    "You're my favorite place to land.",
    "Every love song makes more sense because of you.",
    "You have my whole heart, always.",
    "I love the way your eyes crinkle when you smile.",
    "You make quiet nights feel like adventures.",
    "I'm so lucky to love you.",
    "You're the answer to questions I never asked.",
    "I love growing alongside you.",
    "You make my world so much brighter.",
    "Being your favorite person is my favorite job.",
    "You're the best decision I never had to think about.",
    "I love you more today than yesterday.",
    "You're my happy place.",
    "I love how well you know me.",
    "You turn my ordinary into extraordinary.",
    "I love the way we fit.",
    "You're my favorite 'what if' that came true.",
    "I love you in every season.",
    "You make forever sound like a good idea.",
    "I love your heart most of all.",
    "You're the sweetest part of my day.",
    "I love how you always show up for me.",
    "You're my favorite adventure.",
    "I love you more than words on a page can say.",
    "You are, and always will be, my always."
  ];
  let jarUsedIndexes = new Set();
  function initJar() {
    const jarBtn = $('#jar-btn');
    const noteText = $('#jar-note-text');
    const noteCard = $('#jar-note-card');
    if (!jarBtn) return;
    jarBtn.addEventListener('click', () => {
      if (jarUsedIndexes.size >= LOVE_NOTES.length) jarUsedIndexes.clear();
      let idx;
      do { idx = Math.floor(Math.random() * LOVE_NOTES.length); }
      while (jarUsedIndexes.has(idx) && jarUsedIndexes.size < LOVE_NOTES.length);
      jarUsedIndexes.add(idx);

      if (window.gsap) {
        gsap.fromTo(noteCard, { opacity: 0, y: 12 }, {
          opacity: 1, y: 0, duration: 0.4, ease: 'power2.out',
          onStart: () => { noteText.textContent = LOVE_NOTES[idx]; }
        });
      } else {
        noteText.textContent = LOVE_NOTES[idx];
      }
    });
  }

  /* ---------------------------------------------------------
     15. PAGE 9: Scratch card — real canvas scratch effect
  --------------------------------------------------------- */
  function initScratchCard() {
    const canvas = $('#scratch-canvas');
    const resetBtn = $('#scratch-reset-btn');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let scratching = false;
    let revealed = false;

    function paintCover() {
      const w = canvas.width, h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#cfd8dc');
      grad.addColorStop(1, '#b0bec5');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(92,58,62,0.5)';
      ctx.font = 'bold 20px "Quicksand", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('scratch here ✨', w / 2, h / 2);
      revealed = false;
    }
    paintCover();

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
    }

    function scratchAt(x, y) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    function checkRevealPercent() {
      if (revealed) return;
      const w = canvas.width, h = canvas.height;
      const data = ctx.getImageData(0, 0, w, h).data;
      let cleared = 0;
      const step = 4 * 10; // sample every 10th pixel for perf
      let sampled = 0;
      for (let i = 3; i < data.length; i += step) {
        sampled++;
        if (data[i] < 40) cleared++;
      }
      if (sampled && cleared / sampled > 0.55) {
        revealed = true;
        if (window.gsap) {
          gsap.to(canvas, { opacity: 0, duration: 0.6, onComplete: () => { canvas.style.opacity = 0; } });
        } else {
          canvas.style.opacity = 0;
        }
      }
    }

    function startScratch(e) { scratching = true; scratchAt(getPos(e).x, getPos(e).y); }
    function moveScratch(e) {
      if (!scratching) return;
      e.preventDefault();
      const p = getPos(e);
      scratchAt(p.x, p.y);
      checkRevealPercent();
    }
    function endScratch() { scratching = false; }

    canvas.addEventListener('mousedown', startScratch);
    canvas.addEventListener('mousemove', moveScratch);
    window.addEventListener('mouseup', endScratch);
    canvas.addEventListener('touchstart', startScratch, { passive: true });
    canvas.addEventListener('touchmove', moveScratch, { passive: false });
    canvas.addEventListener('touchend', endScratch);

    resetBtn.addEventListener('click', () => {
      canvas.style.opacity = 1;
      paintCover();
    });
  }

  /* ---------------------------------------------------------
     16. PAGE 10: Final surprise — confetti + fireworks + replay
  --------------------------------------------------------- */
  function initFinalPage() {
    const canvas = $('#confetti-canvas');
    const replayBtn = $('#replay-btn');
    let fired = false;

    function resizeCanvasToParent() {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    function runConfetti() {
      resizeCanvasToParent();
      const ctx = canvas.getContext('2d');
      const colors = ['#E8547C', '#D4A657', '#FFD0DE', '#FFFFFF', '#C23A63'];
      let pieces = Array.from({ length: 140 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        size: 5 + Math.random() * 6,
        speed: 1.5 + Math.random() * 3,
        drift: (Math.random() - 0.5) * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        spin: Math.random() * Math.PI,
        spinSpeed: (Math.random() - 0.5) * 0.2
      }));
      let frame = 0;
      const maxFrames = 320;

      function loop() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
          p.y += p.speed;
          p.x += p.drift;
          p.spin += p.spinSpeed;
          if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.spin);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        });
        if (frame < maxFrames) requestAnimationFrame(loop);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      loop();
    }

    // fire once when page 10 becomes visible
    const observer = new MutationObserver(() => {
      const page = $('#page-10');
      if (page.classList.contains('active') && !fired) {
        fired = true;
        runConfetti();
        setTimeout(() => { fired = false; }, 6000); // allow re-fire on revisit after a while
      }
    });
    observer.observe($('#page-10'), { attributes: true, attributeFilter: ['class'] });

    replayBtn.addEventListener('click', () => {
      goToIndex(0, -1);
    });

    window.addEventListener('resize', () => {
      if ($('#page-10').classList.contains('active')) resizeCanvasToParent();
    });
  }

  /* ---------------------------------------------------------
     17. EASTER EGG — type "I LOVE YOU" anywhere
  --------------------------------------------------------- */
  function initEasterEgg() {
    const target = 'ILOVEYOU';
    let buffer = '';
    const overlay = $('#easter-egg-overlay');
    const canvas = $('#egg-confetti-canvas');

    document.addEventListener('keydown', (e) => {
      if (e.key.length === 1 && /[a-zA-Z ]/.test(e.key)) {
        buffer += e.key.toUpperCase().replace(' ', '');
        if (buffer.length > target.length) buffer = buffer.slice(-target.length);
        if (buffer === target) {
          triggerEasterEgg();
          buffer = '';
        }
      }
    });

    function triggerEasterEgg() {
      overlay.classList.add('show');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      const colors = ['#FFFFFF', '#FFD0DE', '#D4A657'];
      let pieces = Array.from({ length: 100 }, () => ({
        x: Math.random() * canvas.width, y: -20,
        size: 5 + Math.random() * 5, speed: 2 + Math.random() * 3,
        drift: (Math.random() - 0.5) * 2, color: colors[Math.floor(Math.random() * colors.length)]
      }));
      let frame = 0;
      function loop() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
          p.y += p.speed; p.x += p.drift;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        });
        if (frame < 260) requestAnimationFrame(loop);
      }
      loop();

      // try to play music too
      const audio = $('#bg-audio');
      audio.play().catch(() => {});

      setTimeout(() => overlay.classList.remove('show'), 4200);
    }

    overlay.addEventListener('click', () => overlay.classList.remove('show'));
  }

  /* ---------------------------------------------------------
     KICKOFF
  --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', runLoadingScreen);
})();
