gsap.registerPlugin(ScrollTrigger);

/* ── Cursor personalizado ─────────────────────────────────────── */
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

function animCursor() {
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animCursor);
}
animCursor();

document.querySelectorAll('a, button, .servico-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width  = '16px';
    cursor.style.height = '16px';
    ring.style.width    = '52px';
    ring.style.height   = '52px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width  = '10px';
    cursor.style.height = '10px';
    ring.style.width    = '36px';
    ring.style.height   = '36px';
  });
});

/* ── Navbar scroll ───────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ── Mobile menu ─────────────────────────────────────────────── */
const burger      = document.getElementById('burgerBtn');
const mobileMenu  = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

burger.addEventListener('click',      () => mobileMenu.classList.add('open'));
mobileClose.addEventListener('click', () => mobileMenu.classList.remove('open'));
document.querySelectorAll('.mobile-link').forEach(a =>
  a.addEventListener('click', () => mobileMenu.classList.remove('open'))
);

/* ── GSAP: Hero timeline ─────────────────────────────────────── */
const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
heroTL
  .from('#heroTag',      { opacity: 0, x: -20, duration: 0.6 })
  .from('#heroTitle',    { opacity: 0, y: 40,  duration: 0.9 }, '-=0.3')
  .from('#heroSubtitle', { opacity: 0, y: 20,  duration: 0.7 }, '-=0.5')
  .from('#heroBtns',     { opacity: 0, y: 20,  duration: 0.6 }, '-=0.4')
  .from('#heroStats',    { opacity: 0, y: 20,  duration: 0.6 }, '-=0.3')
  .from('#heroRight',    { opacity: 0, x: 40,  duration: 1.1 }, '-=1.2');

/* ── GSAP helper: anima ao entrar na viewport ────────────────── */
function revealOnScroll(selector, fromVars = {}) {
  gsap.utils.toArray(selector).forEach((el, i) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 28,
      duration: 0.75,
      delay: i * 0.08,
      ease: 'power2.out',
      ...fromVars
    });
  });
}

/* ── História ────────────────────────────────────────────────── */
revealOnScroll('.historia-visual',  { y: 0, scale: 0.94 });
revealOnScroll('.historia-text .section-tag');
revealOnScroll('.historia-text .section-title');
revealOnScroll('.historia-divider', { scaleX: 0, transformOrigin: 'left' });
revealOnScroll('.historia-text p');
revealOnScroll('.historia-text .btn-primary');

/* ── Cardápio ────────────────────────────────────────────────── */
revealOnScroll('#servicos .section-tag');
revealOnScroll('#servicos .section-title');
revealOnScroll('.servicos-intro');

gsap.from('.cardapio-card', {
  scrollTrigger: { trigger: '#cardapioGrid', start: 'top 82%' },
  opacity: 0, y: 50, duration: 0.8,
  stagger: 0.15, ease: 'power2.out'
});

/* ── Galeria — reveal header ─────────────────────────────────── */
revealOnScroll('#galeria .section-tag');
revealOnScroll('#galeria .section-title');
revealOnScroll('.galeria-intro');

/* ════════════════════════════════════════════════════════════════
   CARROSSEL — lógica simples com CSS opacity + GSAP captions
════════════════════════════════════════════════════════════════ */
(function () {
  const slides   = Array.from(document.querySelectorAll('.car-slide'));
  const dots     = Array.from(document.querySelectorAll('.car-dot'));
  const fill     = document.getElementById('carFill');
  const numEl    = document.getElementById('carNum');
  const btnPrev  = document.getElementById('carPrev');
  const btnNext  = document.getElementById('carNext');

  if (!slides.length) return;

  const TOTAL    = slides.length;
  const INTERVAL = 5000; // ms entre slides
  let current    = 0;
  let timer      = null;
  let progTween  = null;

  /* ── Mostra o slide desejado ── */
  function show(next) {
    if (next === current) return;

    // Saída da caption atual
    const outCap = slides[current].querySelector('.car-caption');
    if (outCap) gsap.to(outCap.children, { opacity: 0, y: -12, duration: 0.25, stagger: 0.05 });

    // Troca de slide via CSS
    slides[current].classList.remove('car-slide--active');
    dots[current].classList.remove('car-dot--active');

    current = (next + TOTAL) % TOTAL;

    slides[current].classList.add('car-slide--active');
    dots[current].classList.add('car-dot--active');
    numEl.textContent = String(current + 1).padStart(2, '0');

    // Entrada da nova caption
    const inCap = slides[current].querySelector('.car-caption');
    if (inCap) {
      gsap.fromTo(inCap.children,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.5, ease: 'power2.out' }
      );
    }

    startProgress();
  }

  /* ── Barra de progresso ── */
  function startProgress() {
    if (progTween) progTween.kill();
    gsap.set(fill, { width: '0%' });
    progTween = gsap.to(fill, { width: '100%', duration: INTERVAL / 1000, ease: 'none' });
  }

  /* ── Autoplay ── */
  function startAutoplay() {
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), INTERVAL);
  }

  function resetAutoplay() {
    clearInterval(timer);
    startAutoplay();
    startProgress();
  }

  /* ── Botões ── */
  btnNext.addEventListener('click', () => { show(current + 1); resetAutoplay(); });
  btnPrev.addEventListener('click', () => { show(current - 1); resetAutoplay(); });

  /* ── Dots ── */
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { show(i); resetAutoplay(); });
  });

  /* ── Teclado ── */
  document.addEventListener('keydown', e => {
    const wrap = document.getElementById('carWrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    if (e.key === 'ArrowRight') { show(current + 1); resetAutoplay(); }
    if (e.key === 'ArrowLeft')  { show(current - 1); resetAutoplay(); }
  });

  /* ── Swipe touch ── */
  let tx = 0;
  const wrap = document.getElementById('carWrap');
  wrap.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 45) { show(dx < 0 ? current + 1 : current - 1); resetAutoplay(); }
  }, { passive: true });

  /* ── Pausa no hover ── */
  wrap.addEventListener('mouseenter', () => { clearInterval(timer); progTween?.pause(); });
  wrap.addEventListener('mouseleave', () => { startAutoplay(); progTween?.resume(); });

  /* ── Inicia ── */
  // Caption do primeiro slide já visível
  const firstCap = slides[0].querySelector('.car-caption');
  if (firstCap) gsap.fromTo(firstCap.children,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, delay: 0.4, ease: 'power2.out' }
  );
  startAutoplay();
  startProgress();

})();

/* ── Encomendar ──────────────────────────────────────────────── */
revealOnScroll('#encomendar .section-tag');
revealOnScroll('#encomendar .section-title');

gsap.utils.toArray('.step').forEach((step, i) => {
  gsap.from(step, {
    scrollTrigger: { trigger: step, start: 'top 90%' },
    opacity: 0, x: -30, duration: 0.65,
    delay: i * 0.12, ease: 'power2.out'
  });
});

gsap.from('.encomendar-form-wrap', {
  scrollTrigger: { trigger: '.encomendar-form-wrap', start: 'top 85%' },
  opacity: 0, x: 40, duration: 0.8, ease: 'power2.out'
});

/* ── Feedback ────────────────────────────────────────────────── */
revealOnScroll('#feedback .section-tag');
revealOnScroll('#feedback .section-title');

gsap.from('.feedback-card', {
  scrollTrigger: { trigger: '#feedbackTrack', start: 'top 85%' },
  opacity: 0, y: 30, duration: 0.7,
  stagger: 0.12, ease: 'power2.out'
});

/* ── Localização ─────────────────────────────────────────────── */
revealOnScroll('#localizacao .section-tag');
revealOnScroll('#localizacao .section-title');
revealOnScroll('.info-item');
revealOnScroll('.map-container', { y: 0, scale: 0.96 });

/* ── Slider de depoimentos ───────────────────────────────────── */
const track = document.getElementById('feedbackTrack');
const cards = track.querySelectorAll('.feedback-card');
let fbIndex = 0;

function getVisible() {
  const w = window.innerWidth;
  if (w >= 1024) return 3;
  if (w >= 768)  return 2;
  return 1;
}

function slideTo(idx) {
  const visible = getVisible();
  const max = cards.length - visible;
  fbIndex = Math.max(0, Math.min(idx, max));
  const cardW = cards[0].offsetWidth + 32;
  gsap.to(track, { x: -fbIndex * cardW, duration: 0.6, ease: 'power2.inOut' });
}

document.getElementById('fbNext').addEventListener('click', () => slideTo(fbIndex + 1));
document.getElementById('fbPrev').addEventListener('click', () => slideTo(fbIndex - 1));
window.addEventListener('resize', () => slideTo(fbIndex));

/* ── Formulário → WhatsApp ───────────────────────────────────── */
document.getElementById('orderForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const nome  = document.getElementById('nome').value;
  const tel   = document.getElementById('tel').value;
  const sabor = document.getElementById('sabor').value;
  const qtd   = document.getElementById('qtd').value;
  const data  = document.getElementById('data').value;
  const obs   = document.getElementById('obs').value;

  const msg = encodeURIComponent(
    `Olá! Gostaria de fazer um pedido 🍫\n\n` +
    `*Nome:* ${nome}\n` +
    `*Sabor:* ${sabor}\n` +
    `*Quantidade:* ${qtd}\n` +
    `*Data desejada:* ${data}\n` +
    `*Observações:* ${obs || 'Nenhuma'}`
  );
  window.open(`https://wa.me/5561999999999?text=${msg}`, '_blank');
  gsap.fromTo(this, { scale: 1 }, {
    scale: 0.98, duration: 0.1, yoyo: true, repeat: 1,
    onComplete: () => this.reset()
  });
});

/* ── Parallax suave no Hero ──────────────────────────────────── */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const heroLeft  = document.querySelector('.hero-left');
  const heroRight = document.querySelector('.hero-right');
  if (heroLeft && heroRight && y < window.innerHeight) {
    heroLeft.style.transform  = `translateY(${y * 0.12}px)`;
    heroRight.style.transform = `translateY(${y * 0.07}px)`;
  }
});