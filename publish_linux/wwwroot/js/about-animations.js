/**
 * About Page Animation System
 * Comprehensive animation controller for the About page
 * Implements entrance animations, hover effects, micro-interactions, and theme transitions
 */

(function() {
  'use strict';

  // ============================================
  // CONFIGURATION
  // ============================================
  
  const CONFIG = {
    // Intersection Observer options
    observerOptions: {
      root: null,
      rootMargin: '0px 0px -100px 0px', // Trigger 100px before element enters viewport
      threshold: 0.1 // Trigger when 10% of element is visible
    },
    
    // Animation delays for staggered effects
    staggerDelay: 100, // milliseconds between each item
    
    // Reduced motion preference
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    
    // Selectors for animated elements
    selectors: {
      // Entrance animations
      serviceCards: '.service-card, .services-section .service-item, .services-section .card',
      advantageItems: '.advantage-item',
      galleryCards: '.gallery-card, .gallery-section .gallery-item, .gallery-section .image-card',
      testimonialCards: '.comment-card, .testimonial-card',
      
      // Interactive elements
      buttons: '.hero-cta, .btn-primary, .btn-animated, .btn-submit',
      icons: '.service-icon, .advantage-icon, .icon',
      badges: '.highlight-stat, .service-badge',
      stats: '.advantage-stat-number',
      
      // Background elements
      floatingShapes: '.hero-floating-circle, .hero-floating-square',
      
      // Theme switcher
      themeSwitcher: '[data-theme-toggle], .theme-toggle, #theme-toggle'
    }
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  
  /**
   * Check if animations should be disabled based on user preferences
   */
  function shouldDisableAnimations() {
    return CONFIG.prefersReducedMotion;
  }

  /**
   * Add GPU acceleration hints to elements
   */
  function enableGPUAcceleration(element) {
    if (!element) return;
    element.style.transform = 'translateZ(0)';
    element.style.backfaceVisibility = 'hidden';
    element.style.webkitBackfaceVisibility = 'hidden';
  }

  /**
   * Remove will-change property after animation completes
   */
  function cleanupWillChange(element) {
    if (!element) return;
    element.style.willChange = 'auto';
  }

  /**
   * Debounce function for performance optimization
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // ============================================
  // ENTRANCE ANIMATIONS - INTERSECTION OBSERVER
  // ============================================
  
  /**
   * Initialize Intersection Observer for entrance animations
   */
  function initEntranceAnimations() {
    if (shouldDisableAnimations()) {
      // Make all elements visible immediately if reduced motion is preferred
      makeAllVisible();
      return;
    }

    // Create Intersection Observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Add 'in-view' class to trigger CSS animations
          entry.target.classList.add('in-view');
          
          // Enable GPU acceleration for smooth animations
          enableGPUAcceleration(entry.target);
          
          // Clean up will-change after animation completes
          entry.target.addEventListener('animationend', () => {
            cleanupWillChange(entry.target);
          }, { once: true });
          
          // Stop observing this element
          observer.unobserve(entry.target);
        }
      });
    }, CONFIG.observerOptions);

    // Observe all animated elements
    const animatedSelectors = [
      CONFIG.selectors.serviceCards,
      CONFIG.selectors.advantageItems,
      CONFIG.selectors.galleryCards,
      CONFIG.selectors.testimonialCards
    ];

    animatedSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        observer.observe(element);
      });
    });
  }

  /**
   * Make all elements visible immediately (for reduced motion)
   */
  function makeAllVisible() {
    const allAnimatedElements = document.querySelectorAll(
      `${CONFIG.selectors.serviceCards}, 
       ${CONFIG.selectors.advantageItems}, 
       ${CONFIG.selectors.galleryCards}, 
       ${CONFIG.selectors.testimonialCards}`
    );
    
    allAnimatedElements.forEach(element => {
      element.style.opacity = '1';
      element.style.transform = 'none';
      element.classList.add('in-view');
    });
  }

  // ============================================
  // HOVER ANIMATIONS FOR INTERACTIVE ELEMENTS
  // ============================================
  
  /**
   * Initialize hover animations for buttons
   */
  function initButtonHoverAnimations() {
    if (shouldDisableAnimations()) return;

    const buttons = document.querySelectorAll(CONFIG.selectors.buttons);
    
    buttons.forEach(button => {
      // Add ripple effect on click
      button.addEventListener('click', function(e) {
        createRippleEffect(this, e);
      });
      
      // Add hover sound effect (optional - can be enabled if audio files are available)
      button.addEventListener('mouseenter', function() {
        this.style.willChange = 'transform, box-shadow';
      });
      
      button.addEventListener('mouseleave', function() {
        cleanupWillChange(this);
      });
    });
  }

  /**
   * Create ripple effect on button click
   */
  function createRippleEffect(button, event) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple-effect');
    
    // Add ripple styles if not already in CSS
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(255, 255, 255, 0.6)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple-animation 0.6s ease-out';
    ripple.style.pointerEvents = 'none';
    
    button.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
      ripple.remove();
    }, 600);
  }

  // ============================================
  // MICRO-INTERACTIONS FOR ICONS, BADGES, STATS
  // ============================================
  
  /**
   * Initialize icon pulse animations on hover
   */
  function initIconMicroInteractions() {
    if (shouldDisableAnimations()) return;

    const icons = document.querySelectorAll(CONFIG.selectors.icons);
    
    icons.forEach(icon => {
      const parentCard = icon.closest('.service-card, .advantage-item, .gallery-card');
      
      if (parentCard) {
        parentCard.addEventListener('mouseenter', function() {
          icon.style.willChange = 'transform';
        });
        
        parentCard.addEventListener('mouseleave', function() {
          cleanupWillChange(icon);
        });
      }
    });
  }

  /**
   * Initialize badge pulse animations
   */
  function initBadgeMicroInteractions() {
    if (shouldDisableAnimations()) return;

    const badges = document.querySelectorAll(CONFIG.selectors.badges);
    
    badges.forEach(badge => {
      enableGPUAcceleration(badge);
      
      // Add hover effect
      badge.addEventListener('mouseenter', function() {
        this.style.willChange = 'transform, box-shadow';
      });
      
      badge.addEventListener('mouseleave', function() {
        cleanupWillChange(this);
      });
    });
  }

  /**
   * Initialize stat counter animations
   */
  function initStatCounterAnimations() {
    if (shouldDisableAnimations()) {
      // Show stats immediately
      const stats = document.querySelectorAll(CONFIG.selectors.stats);
      stats.forEach(stat => {
        stat.style.opacity = '1';
        stat.style.transform = 'none';
      });
      return;
    }

    const stats = document.querySelectorAll(CONFIG.selectors.stats);
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const stat = entry.target;
          const finalValue = parseInt(stat.textContent) || 0;
          
          // Animate counter from 0 to final value
          animateCounter(stat, 0, finalValue, 1000);
          
          observer.unobserve(stat);
        }
      });
    }, CONFIG.observerOptions);
    
    stats.forEach(stat => observer.observe(stat));
  }

  /**
   * Animate number counter
   */
  function animateCounter(element, start, end, duration) {
    const startTime = performance.now();
    const range = end - start;
    
    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + range * easeOut);
      
      element.textContent = current.toLocaleString();
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = end.toLocaleString();
      }
    }
    
    requestAnimationFrame(updateCounter);
  }

  // ============================================
  // BACKGROUND FLOATING ELEMENT ANIMATIONS
  // ============================================
  
  /**
   * Initialize floating background shapes
   */
  function initFloatingShapes() {
    if (shouldDisableAnimations()) return;

    const shapes = document.querySelectorAll(CONFIG.selectors.floatingShapes);
    
    shapes.forEach(shape => {
      enableGPUAcceleration(shape);
      
      // Add random animation delay for more organic movement
      const randomDelay = Math.random() * 2;
      shape.style.animationDelay = `${randomDelay}s`;
    });
  }

  /**
   * Create additional floating shapes dynamically (optional enhancement)
   */
  function createDynamicFloatingShapes() {
    if (shouldDisableAnimations()) return;

    const heroSection = document.querySelector('.hero-section');
    if (!heroSection) return;

    // Check if floating elements container exists
    let container = heroSection.querySelector('.hero-floating-elements');
    if (!container) {
      container = document.createElement('div');
      container.className = 'hero-floating-elements';
      heroSection.appendChild(container);
    }

    // Create additional shapes if needed
    const existingShapes = container.querySelectorAll('.hero-floating-circle, .hero-floating-square');
    if (existingShapes.length < 5) {
      // Add more shapes for richer animation
      for (let i = existingShapes.length; i < 5; i++) {
        const isCircle = Math.random() > 0.5;
        const shape = document.createElement('div');
        shape.className = isCircle ? 'hero-floating-circle small' : 'hero-floating-square small';
        
        // Random positioning
        shape.style.top = `${Math.random() * 80 + 10}%`;
        shape.style.left = `${Math.random() * 80 + 10}%`;
        
        container.appendChild(shape);
        enableGPUAcceleration(shape);
      }
    }
  }

  // ============================================
  // SMOOTH THEME SWITCHING TRANSITIONS
  // ============================================
  
  /**
   * Initialize theme switching with smooth transitions
   */
  function initThemeSwitching() {
    const themeSwitchers = document.querySelectorAll(CONFIG.selectors.themeSwitcher);
    
    themeSwitchers.forEach(switcher => {
      switcher.addEventListener('click', function(e) {
        e.preventDefault();
        handleThemeSwitch();
      });
    });
    
    // Listen for theme changes from other sources
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') {
          applyThemeTransition();
        }
      });
    });
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  /**
   * Handle theme switch with smooth transition
   */
  function handleThemeSwitch() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    // Add transition class
    document.body.classList.add('theme-transitioning');
    
    // Change theme
    html.setAttribute('data-theme', newTheme);
    
    // Store preference
    try {
      localStorage.setItem('theme', newTheme);
    } catch (e) {
      console.warn('Could not save theme preference:', e);
    }
    
    // Remove transition class after animation
    setTimeout(() => {
      document.body.classList.remove('theme-transitioning');
    }, 300);
  }

  /**
   * Apply smooth transition effect during theme change
   */
  function applyThemeTransition() {
    if (shouldDisableAnimations()) return;
    
    // Add a subtle fade effect
    const aboutSections = document.querySelectorAll('.about-section, .hero-section, .services-section, .gallery-section');
    
    aboutSections.forEach(section => {
      section.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    });
  }

  // ============================================
  // SCROLL PERFORMANCE OPTIMIZATION
  // ============================================
  
  /**
   * Optimize scroll performance with passive event listeners
   */
  function initScrollOptimization() {
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // Perform scroll-based updates here if needed
          ticking = false;
        });
        ticking = true;
      }
    };
    
    // Use passive listener for better scroll performance
    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  // ============================================
  // ACCESSIBILITY ENHANCEMENTS
  // ============================================
  
  /**
   * Ensure keyboard navigation works with animations
   */
  function initAccessibilityEnhancements() {
    // Add focus-visible polyfill behavior
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });
    
    document.addEventListener('mousedown', function() {
      document.body.classList.remove('keyboard-navigation');
    });
    
    // Ensure animated elements are accessible
    const interactiveElements = document.querySelectorAll(
      `${CONFIG.selectors.buttons}, 
       ${CONFIG.selectors.serviceCards}, 
       ${CONFIG.selectors.galleryCards}`
    );
    
    interactiveElements.forEach(element => {
      // Ensure elements have proper focus states
      if (!element.hasAttribute('tabindex') && element.tagName !== 'BUTTON' && element.tagName !== 'A') {
        element.setAttribute('tabindex', '0');
      }
    });
  }

  // ============================================
  // PERFORMANCE MONITORING
  // ============================================
  
  /**
   * Monitor animation performance (development only)
   */
  function monitorPerformance() {
    if (typeof performance === 'undefined' || !performance.mark) return;
    
    // Mark animation initialization
    performance.mark('animations-init-start');
    
    // Monitor FPS (optional - for debugging)
    if (window.location.search.includes('debug=true')) {
      let lastTime = performance.now();
      let frames = 0;
      
      function measureFPS() {
        frames++;
        const currentTime = performance.now();
        
        if (currentTime >= lastTime + 1000) {
          const fps = Math.round((frames * 1000) / (currentTime - lastTime));
          console.log(`Animation FPS: ${fps}`);
          frames = 0;
          lastTime = currentTime;
        }
        
        requestAnimationFrame(measureFPS);
      }
      
      requestAnimationFrame(measureFPS);
    }
  }

  // ============================================
  // INITIALIZATION
  // ============================================
  
  /**
   * Initialize all animation systems
   */
  function init() {
    // Check if we're on the About page
    const isAboutPage = document.querySelector('.hero-section, .services-section, .gallery-section');
    if (!isAboutPage) return;
    
    // Start performance monitoring
    monitorPerformance();
    
    // Initialize all animation systems
    try {
      initEntranceAnimations();
      initButtonHoverAnimations();
      initIconMicroInteractions();
      initBadgeMicroInteractions();
      initStatCounterAnimations();
      initFloatingShapes();
      createDynamicFloatingShapes();
      initThemeSwitching();
      initScrollOptimization();
      initAccessibilityEnhancements();
      
      // Mark initialization complete
      if (typeof performance !== 'undefined' && performance.mark) {
        performance.mark('animations-init-end');
        performance.measure('animations-init', 'animations-init-start', 'animations-init-end');
      }
      
      console.log('About page animations initialized successfully');
    } catch (error) {
      console.error('Error initializing animations:', error);
    }
  }

  // ============================================
  // AUTO-INITIALIZE
  // ============================================
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-initialize on page show (for back/forward cache)
  window.addEventListener('pageshow', function(event) {
    if (event.persisted) {
      init();
    }
  });

  // Export for manual initialization if needed
  window.AboutAnimations = {
    init: init,
    config: CONFIG
  };

})();
