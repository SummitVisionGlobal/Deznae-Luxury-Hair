// ─────────────────────────────────────────────────────────────
//  Deznae Luxury Hair — Landing Page
//  Built with: SKILLS/skill.md — deznae-luxury-hair-website
//  Animations: Lenis + GSAP + ScrollTrigger (4+ types)
// ─────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initLenis();
  initHero();
  initScrollAnimations();
  initHeader();
  initMobileMenu();
  initWishlist();
  initCart();
  initNewsletter();
});

// ── 1. Lenis Smooth Scroll ────────────────────────────────────
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    lerp: 0.075,
    smoothWheel: true,
    syncTouch: false,
  });

  if (typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80, duration: 1.4 });
      }
    });
  });
}

// ── 2. Hero Entrance (staggered — type 1: fade+rise) ─────────
function initHero() {
  // Fallback: show elements if GSAP unavailable
  const heroEls = [
    '.hero__label', '.hero__heading', '.hero__sub',
    '.hero__ctas', '.hero__badges', '.hero__scroll-hint',
  ];
  if (typeof gsap === 'undefined') {
    heroEls.forEach(sel => {
      const el = document.querySelector(sel);
      if (el) el.style.opacity = '1';
    });
    return;
  }

  gsap.set('.hero__label',       { opacity: 0, y: 22 });
  gsap.set('.hero__heading',     { opacity: 0, y: 38 });
  gsap.set('.hero__sub',         { opacity: 0, y: 22 });
  gsap.set('.hero__ctas',        { opacity: 0, y: 20 });
  gsap.set('.hero__badges',      { opacity: 0, y: 14 });
  gsap.set('.hero__scroll-hint', { opacity: 0 });

  const tl = gsap.timeline({ delay: 0.55 });
  tl.to('.hero__label',   { opacity: 1, y: 0, duration: 0.9,  ease: 'power3.out' })
    .to('.hero__heading', { opacity: 1, y: 0, duration: 1.15, ease: 'power3.out' }, '-=0.55')
    .to('.hero__sub',     { opacity: 1, y: 0, duration: 0.9,  ease: 'power3.out' }, '-=0.65')
    .to('.hero__ctas',    { opacity: 1, y: 0, duration: 0.8,  ease: 'power3.out' }, '-=0.5')
    .to('.hero__badges',  { opacity: 1, y: 0, duration: 0.7,  ease: 'power3.out' }, '-=0.42')
    .to('.hero__scroll-hint', { opacity: 0.45, duration: 0.6, ease: 'power2.out' }, '-=0.2');
}

// ── 3. Scroll Animations ──────────────────────────────────────
function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    document.querySelectorAll('[data-anim]').forEach(el => {
      el.style.opacity = '1';
      el.style.clipPath = '';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Type 1: fade-up — label + body text + stat items
  gsap.utils.toArray('[data-anim="fade-up"]').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 36 },
      {
        opacity: 1, y: 0,
        duration: 0.95, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
  });

  // Type 2: clip-up — large headings revealed via clip-path
  gsap.utils.toArray('[data-anim="clip-up"]').forEach(el => {
    gsap.set(el, { opacity: 1, clipPath: 'inset(102% 0 0 0)' });
    gsap.to(el, {
      clipPath: 'inset(0% 0 0 0)',
      duration: 1.15, ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // Type 3: fade-scale — product cards + feature cards
  gsap.utils.toArray('[data-anim="fade-scale"]').forEach((el, i) => {
    const col = i % 3;
    gsap.fromTo(el,
      { opacity: 0, scale: 0.93, y: 28 },
      {
        opacity: 1, scale: 1, y: 0,
        duration: 0.88, ease: 'power3.out',
        delay: col * 0.1,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
  });

  // Type 4: counter animation — stat numbers
  gsap.utils.toArray('.stat-number').forEach(el => {
    const target   = parseFloat(el.dataset.count);
    const isDecimal = el.dataset.decimal === 'true';

    gsap.fromTo(el,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, scrollTrigger: { trigger: el, start: 'top 85%', once: true } }
    );

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter() {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 2.3, ease: 'power2.out',
          onUpdate() {
            el.textContent = isDecimal
              ? obj.val.toFixed(1)
              : Math.round(obj.val).toLocaleString();
          },
          onComplete() {
            el.textContent = isDecimal ? target.toFixed(1) : target.toLocaleString();
          },
        });
      },
    });
  });
}

// ── 4. Header Scroll Behavior ─────────────────────────────────
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  let lastY   = 0;
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;

      // Show scrolled state after hero
      header.classList.toggle('is-scrolled', y > 60);

      // Hide on scroll down, reveal on scroll up
      if (y > lastY && y > 200) {
        header.classList.add('is-hidden');
      } else {
        header.classList.remove('is-hidden');
      }
      lastY   = y;
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

// ── 5. Mobile Menu ────────────────────────────────────────────
function initMobileMenu() {
  const toggle = document.querySelector('.mobile-menu-toggle');
  const nav    = document.getElementById('mobileNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('is-open');
    nav.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close on link click
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('is-open');
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  const headerEl = document.getElementById('header');
  document.addEventListener('click', e => {
    if (headerEl && !headerEl.contains(e.target) && nav.classList.contains('is-open')) {
      toggle.classList.remove('is-open');
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// ── 6. Wishlist ───────────────────────────────────────────────
function initWishlist() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const active = btn.classList.toggle('is-active');
      btn.setAttribute('aria-label', active ? 'Remove from wishlist' : 'Add to wishlist');
    });
  });
}

// ── 7. Cart ───────────────────────────────────────────────────
let toastTimer;

function initCart() {
  document.querySelectorAll('.btn-cart, .quick-add-btn').forEach(btn => {
    btn.addEventListener('click', () => showCartToast());
  });
}

function showCartToast() {
  const toast = document.getElementById('cartToast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.classList.add('is-visible');
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

// ── 8. Newsletter ─────────────────────────────────────────────
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    const btn   = form.querySelector('button[type="submit"]');
    if (!input?.value) return;

    const original = btn.textContent;
    btn.textContent = 'Joined!';
    btn.style.background = '#2e7d32';
    input.value = '';
    input.blur();

    setTimeout(() => {
      btn.textContent    = original;
      btn.style.background = '';
    }, 3500);
  });
}
