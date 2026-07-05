// Welcome Screen Manager
(function() {
  'use strict';

  // Content is always visible - no hiding
  document.body.classList.add('content-loaded');

  // Gather elements animation - makes elements appear to gather from points
  function initGatherAnimation() {
    const elements = document.querySelectorAll('.card, .action-card, .stat-card, .service-card, .testimonial-card, .ad-card');
    
    elements.forEach((el, index) => {
      el.style.setProperty('--gather-delay', `${index * 0.05}s`);
      el.classList.add('gather-effect');
    });
  }

  // Smooth scroll with performance optimization
  function initSmoothScroll() {
    // Use passive event listeners for better performance
    let ticking = false;
    let lastScrollY = 0;

    window.addEventListener('scroll', () => {
      lastScrollY = window.scrollY;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll(lastScrollY);
          ticking = false;
        });

        ticking = true;
      }
    }, { passive: true });
  }

  function handleScroll(scrollY) {
    // Parallax effect on hero sections
    const heroSections = document.querySelectorAll('.hero-section, .universities-hero, .about-hero');
    heroSections.forEach(hero => {
      if (hero.getBoundingClientRect().top < window.innerHeight) {
        hero.style.transform = `translateY(${scrollY * 0.5}px)`;
      }
    });

    // Fade in elements on scroll
    const fadeElements = document.querySelectorAll('[data-scroll-fade]');
    fadeElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        el.classList.add('scrolled-in');
      }
    });
  }

  // Performance optimization for animations
  function optimizeAnimations() {
    // Reduce motion for users who prefer it
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.style.setProperty('--animation-duration', '0.01s');
    }

    // Pause animations when tab is not visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        document.body.classList.add('animations-paused');
      } else {
        document.body.classList.remove('animations-paused');
      }
    });
  }

  // Initialize everything when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    initGatherAnimation();
    initSmoothScroll();
    optimizeAnimations();
  }
})();
