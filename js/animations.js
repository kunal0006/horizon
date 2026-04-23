import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Global GSAP defaults for cinematic feel
gsap.defaults({
  ease: 'power3.out',
  duration: 1.2
});

export function initAnimations() {
  // ── Preloader ──
  const tl = gsap.timeline();
  tl.to({}, { duration: 2.8 }) // wait for compass + letter animations
    .to('#preloader', {
      opacity: 0,
      duration: 0.8,
      ease: 'power2.inOut',
      onComplete: () => {
        document.getElementById('preloader').style.display = 'none';
        animateHeroEntrance();
      }
    });

  // ── Navbar scroll effect — use ScrollTrigger for smooth transition ──
  ScrollTrigger.create({
    start: 80,
    onUpdate: (self) => {
      const navbar = document.getElementById('navbar');
      if (self.direction === 1 && self.scroll() > 80) {
        navbar.classList.add('scrolled');
      } else if (self.scroll() <= 80) {
        navbar.classList.remove('scrolled');
      }
    }
  });

  // ── Mobile hamburger ──
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      hamburger.classList.toggle('active');
      if (!isOpen) {
        mobileMenu.classList.add('open');
        gsap.from('.mobile-menu__link, .mobile-menu__cta', {
          y: 40, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power3.out'
        });
      } else {
        gsap.to('.mobile-menu__link, .mobile-menu__cta', {
          y: -20, opacity: 0, stagger: 0.04, duration: 0.3, ease: 'power2.in',
          onComplete: () => mobileMenu.classList.remove('open')
        });
      }
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // ── Smooth section reveals with GSAP ScrollTrigger ──
  initSectionReveals();

  // ── Parallax backgrounds — smoother with GSAP ──
  initParallax();

  // ── Number counters ──
  initCounters();

  // ── Testimonial carousel ──
  initTestimonialCarousel();

  // ── Destination scene effects ──
  initDestinationScenes();

  // ── Destination sections entrance ──
  initDestinationEntrances();

  // ── Experience cards stagger ──
  initExperienceCards();

  // ── Journal cards stagger ──
  initJournalCards();

  // ── Booking CTA entrance ──
  initBookingEntrance();

  // ── Steps entrance ──
  initStepsEntrance();
}

function animateHeroEntrance() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  tl.from('.hero__title-line', {
    y: 120,
    opacity: 0,
    duration: 1.4,
    stagger: 0.25,
    rotationX: 15,
    transformOrigin: 'bottom left'
  })
  .from('.hero__sub', {
    y: 50,
    opacity: 0,
    duration: 1,
  }, '-=0.6')
  .from('.hero__scroll-indicator', {
    y: 30,
    opacity: 0,
    duration: 0.8,
  }, '-=0.5')
  .from('.hero__marquee', {
    y: 20,
    opacity: 0,
    duration: 1,
  }, '-=0.6');
}

function initSectionReveals() {
  // Use GSAP ScrollTrigger for every reveal-group — much smoother than IntersectionObserver
  const revealGroups = document.querySelectorAll('.reveal-group');

  revealGroups.forEach(group => {
    const children = group.children;
    if (children.length === 0) return;

    gsap.set(children, { y: 50, opacity: 0 });

    ScrollTrigger.create({
      trigger: group,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(children, {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.12,
          ease: 'power3.out'
        });
        group.classList.add('revealed');
      }
    });
  });
}

function initParallax() {
  document.querySelectorAll('.destination__bg').forEach(bg => {
    gsap.to(bg, {
      yPercent: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: bg.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8 // smooth scrub with slight lag for cinematic feel
      }
    });
  });
}

function initCounters() {
  document.querySelectorAll('.stat__number').forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      once: true,
      onEnter: () => animateCounter(el)
    });
  });
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals) || 0;
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  
  const obj = { val: 0 };
  gsap.to(obj, {
    val: target,
    duration: 2.5,
    ease: 'power2.out',
    onUpdate: () => {
      if (decimals > 0) {
        el.textContent = prefix + obj.val.toFixed(decimals) + suffix;
      } else {
        el.textContent = prefix + Math.floor(obj.val).toLocaleString() + suffix;
      }
    }
  });
}

function initTestimonialCarousel() {
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.testimonial-dot');
  if (slides.length === 0) return;

  let current = 0;
  let interval;
  let isAnimating = false;

  function goToSlide(index) {
    if (isAnimating || index === current) return;
    isAnimating = true;

    const currentSlide = slides[current];
    const nextSlide = slides[index];

    // Crossfade with GSAP
    gsap.to(currentSlide, {
      opacity: 0,
      y: -20,
      duration: 0.6,
      ease: 'power2.in',
      onComplete: () => {
        currentSlide.classList.remove('active');
      }
    });

    gsap.set(nextSlide, { opacity: 0, y: 30 });
    nextSlide.classList.add('active');
    gsap.to(nextSlide, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.3,
      onComplete: () => {
        isAnimating = false;
      }
    });

    dots.forEach(d => d.classList.remove('active'));
    dots[index].classList.add('active');
    current = index;
  }

  function nextSlide() {
    goToSlide((current + 1) % slides.length);
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToSlide(parseInt(dot.dataset.slide));
      clearInterval(interval);
      interval = setInterval(nextSlide, 6000);
    });
  });

  interval = setInterval(nextSlide, 6000);
}

function initDestinationEntrances() {
  document.querySelectorAll('.destination').forEach(section => {
    const text = section.querySelector('.destination__text');
    const card = section.querySelector('.destination__card');

    if (text) {
      const textChildren = text.querySelectorAll('.destination__label, .destination__name, .destination__tagline, .destination__meta, .destination__cta');
      gsap.set(textChildren, { x: -60, opacity: 0 });

      ScrollTrigger.create({
        trigger: section,
        start: 'top 65%',
        once: true,
        onEnter: () => {
          gsap.to(textChildren, {
            x: 0,
            opacity: 1,
            duration: 1.1,
            stagger: 0.1,
            ease: 'power3.out'
          });
        }
      });
    }

    if (card) {
      gsap.set(card, { y: 80, opacity: 0, rotationX: 8 });

      ScrollTrigger.create({
        trigger: section,
        start: 'top 60%',
        once: true,
        onEnter: () => {
          gsap.to(card, {
            y: 0,
            opacity: 1,
            rotationX: 0,
            duration: 1.3,
            ease: 'power3.out',
            delay: 0.2
          });
        }
      });
    }
  });
}

function initExperienceCards() {
  const cards = document.querySelectorAll('.experience-card');
  gsap.set(cards, { y: 60, opacity: 0 });

  ScrollTrigger.create({
    trigger: '.experiences__grid',
    start: 'top 75%',
    once: true,
    onEnter: () => {
      gsap.to(cards, {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out'
      });
    }
  });
}

function initJournalCards() {
  const cards = document.querySelectorAll('.journal-card');
  gsap.set(cards, { y: 60, opacity: 0 });

  ScrollTrigger.create({
    trigger: '.journal__grid',
    start: 'top 75%',
    once: true,
    onEnter: () => {
      gsap.to(cards, {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out'
      });
    }
  });
}

function initBookingEntrance() {
  const title = document.querySelector('.booking__title');
  const form = document.querySelector('.booking__form');
  const sub = document.querySelector('.booking__sub');

  if (title) {
    gsap.set(title, { y: 80, opacity: 0, scale: 0.95 });
    ScrollTrigger.create({
      trigger: '.booking',
      start: 'top 60%',
      once: true,
      onEnter: () => {
        gsap.to(title, {
          y: 0, opacity: 1, scale: 1,
          duration: 1.4, ease: 'power3.out'
        });
        if (form) {
          gsap.from(form, {
            y: 40, opacity: 0,
            duration: 1, delay: 0.4, ease: 'power3.out'
          });
        }
        if (sub) {
          gsap.from(sub, {
            y: 20, opacity: 0,
            duration: 0.8, delay: 0.6, ease: 'power3.out'
          });
        }
      }
    });
  }
}

function initStepsEntrance() {
  document.querySelectorAll('.step').forEach((step, i) => {
    const number = step.querySelector('.step__number');
    const content = step.querySelector('.step__content');

    gsap.set([number, content], { opacity: 0 });
    if (number) gsap.set(number, { x: -40 });
    if (content) gsap.set(content, { y: 30 });

    ScrollTrigger.create({
      trigger: step,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (number) tl.to(number, { x: 0, opacity: 0.08, duration: 1 }, 0);
        if (content) tl.to(content, { y: 0, opacity: 1, duration: 1 }, 0.15);
      }
    });
  });
}

function initDestinationScenes() {
  // Santorini — floating white cubes
  const santoriniScene = document.getElementById('scene-santorini');
  if (santoriniScene) {
    for (let i = 0; i < 8; i++) {
      const cube = document.createElement('div');
      cube.className = 'dest-cube';
      const size = 20 + Math.random() * 40;
      cube.style.width = `${size}px`;
      cube.style.height = `${size}px`;
      cube.style.left = `${60 + Math.random() * 30}%`;
      cube.style.top = `${20 + Math.random() * 60}%`;
      cube.style.animationDelay = `${-Math.random() * 8}s`;
      cube.style.animationDuration = `${6 + Math.random() * 4}s`;
      santoriniScene.appendChild(cube);
    }
  }

  // Kyoto — cherry blossoms
  const kyotoScene = document.getElementById('scene-kyoto');
  if (kyotoScene) {
    for (let i = 0; i < 50; i++) {
      const blossom = document.createElement('div');
      blossom.className = 'cherry-blossom';
      blossom.style.left = `${Math.random() * 100}%`;
      blossom.style.setProperty('--duration', `${5 + Math.random() * 8}s`);
      blossom.style.animationDelay = `${-Math.random() * 10}s`;
      blossom.style.width = `${5 + Math.random() * 8}px`;
      blossom.style.height = blossom.style.width;
      kyotoScene.appendChild(blossom);
    }
  }

  // Maldives — caustic shimmer
  const maldivesScene = document.getElementById('scene-maldives');
  if (maldivesScene) {
    const caustic = document.createElement('div');
    caustic.className = 'caustic-overlay';
    maldivesScene.appendChild(caustic);
  }

  // Patagonia — mountain silhouettes
  const patagoniaScene = document.getElementById('scene-patagonia');
  if (patagoniaScene) {
    const mountain = document.createElement('div');
    mountain.className = 'mountain-silhouette';
    patagoniaScene.appendChild(mountain);
  }

  // Marrakech — geometric pattern
  const marrakechScene = document.getElementById('scene-marrakech');
  if (marrakechScene) {
    const geo = document.createElement('div');
    geo.className = 'geometric-overlay';
    marrakechScene.appendChild(geo);
  }

  // Amalfi — depth fog
  const amalfiScene = document.getElementById('scene-amalfi');
  if (amalfiScene) {
    const fog = document.createElement('div');
    fog.className = 'depth-fog';
    amalfiScene.appendChild(fog);
  }
}
