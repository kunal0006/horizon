import './style.css';
import { initGlobe } from './js/globe.js';
import { initAnimations } from './js/animations.js';
import { initTiltCards } from './js/cards.js';
import { initTestimonialStars, initBookingScene } from './js/particles.js';
import { initCursor } from './js/cursor.js';

// ── Initialize everything ──
document.addEventListener('DOMContentLoaded', () => {
  // Globe
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas) {
    initGlobe(heroCanvas);
  }

  // GSAP Animations
  initAnimations();

  // 3D Tilt cards
  initTiltCards();

  // Testimonials starfield
  const testCanvas = document.getElementById('testimonialsCanvas');
  if (testCanvas) {
    initTestimonialStars(testCanvas);
  }

  // Booking scene (compass + paper airplane)
  const bookingScene = document.getElementById('bookingScene');
  if (bookingScene) {
    initBookingScene(bookingScene);
  }

  // Custom cursor
  initCursor();

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
