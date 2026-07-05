/**
 * Skeleton Loader Manager
 * Manages skeleton screen display and transitions
 * Vanilla JavaScript implementation for ASP.NET MVC
 */

class SkeletonLoader {
  constructor(options = {}) {
    this.options = {
      minDisplayTime: options.minDisplayTime || 500, // Minimum time to show skeleton (ms)
      fadeOutDuration: options.fadeOutDuration || 300, // Fade out animation duration (ms)
      autoInit: options.autoInit !== false,
      debug: options.debug || false
    };

    this.startTime = Date.now();
    this.containers = new Map();

    if (this.options.autoInit) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.init());
      } else {
        this.init();
      }
    }
  }

  /**
   * Initialize skeleton loaders
   */
  init() {
    this.log('Initializing Skeleton Loader...');
    
    // Find all skeleton containers
    const containers = document.querySelectorAll('.skeleton-container');
    
    containers.forEach(container => {
      const targetSelector = container.getAttribute('data-skeleton-target');
      const target = targetSelector ? document.querySelector(targetSelector) : container.nextElementSibling;
      
      if (target) {
        this.containers.set(container, {
          target,
          loaded: false
        });
        
        // Hide target initially
        target.style.display = 'none';
      }
    });

    this.log(`Found ${this.containers.size} skeleton containers`);

    // Set up page load complete handler
    this.setupLoadHandlers();
  }

  /**
   * Set up load event handlers
   */
  setupLoadHandlers() {
    // Wait for all critical resources to load
    if (document.readyState === 'complete') {
      this.handlePageLoad();
    } else {
      window.addEventListener('load', () => this.handlePageLoad());
    }

    // Also listen for DOMContentLoaded as fallback
    if (document.readyState !== 'loading') {
      setTimeout(() => this.handlePageLoad(), 100);
    }
  }

  /**
   * Handle page load completion
   */
  handlePageLoad() {
    const elapsedTime = Date.now() - this.startTime;
    const remainingTime = Math.max(0, this.options.minDisplayTime - elapsedTime);

    this.log(`Page loaded in ${elapsedTime}ms, waiting ${remainingTime}ms before hiding skeletons`);

    // Ensure minimum display time
    setTimeout(() => {
      this.hideAllSkeletons();
    }, remainingTime);
  }

  /**
   * Hide all skeleton loaders
   */
  hideAllSkeletons() {
    this.log('Hiding all skeletons...');

    this.containers.forEach((data, container) => {
      this.hideSkeleton(container);
    });
  }

  /**
   * Hide specific skeleton loader
   */
  hideSkeleton(container) {
    if (!container) return;

    const data = this.containers.get(container);
    if (!data || data.loaded) return;

    this.log('Hiding skeleton:', container);

    // Fade out skeleton
    container.style.transition = `opacity ${this.options.fadeOutDuration}ms ease-out`;
    container.style.opacity = '0';

    setTimeout(() => {
      // Hide skeleton
      container.style.display = 'none';
      
      // Show actual content
      if (data.target) {
        data.target.style.display = '';
        data.target.classList.add('content-loaded');
      }

      // Mark as loaded
      data.loaded = true;

      // Dispatch custom event
      this.dispatchEvent('skeletonHidden', { container, target: data.target });
    }, this.options.fadeOutDuration);
  }

  /**
   * Show skeleton loader (for dynamic content)
   */
  showSkeleton(container) {
    if (!container) return;

    const  data = this.containers.get(container);
    if (!data) return;

    this.log('Showing skeleton:', container);

    // Hide content
    if (data.target) {
      data.target.style.display = 'none';
      data.target.classList.remove('content-loaded');
    }

    // Show skeleton
    container.style.display = '';
    container.style.opacity = '1';
    data.loaded = false;

    // Dispatch custom event
    this.dispatchEvent('skeletonShown', { container, target: data.target });
  }

  /**
   * Register new skeleton container dynamically
   */
  register(container, target) {
    if (!container) return;

    this.log('Registering new skeleton:', container);

    this.containers.set(container, {
      target: target || container.nextElementSibling,
      loaded: false
    });

    // Hide target initially
    if (target) {
      target.style.display = 'none';
    }
  }

  /**
   * Unregister skeleton container
   */
  unregister(container) {
    if (!container) return;

    this.log('Unregistering skeleton:', container);
    this.containers.delete(container);
  }

  /**
   * Create skeleton for university card
   */
  createUniversitySkeleton() {
    return `
      <div class="skeleton-university-card">
        <div class="skeleton-university-image"></div>
        <div class="skeleton-university-body">
          <div class="skeleton skeleton-university-title"></div>
          <div class="skeleton skeleton-university-text"></div>
          <div class="skeleton skeleton-university-text"></div>
          <div class="skeleton skeleton-university-text"></div>
          <div class="skeleton-university-badges">
            <div class="skeleton skeleton-badge"></div>
            <div class="skeleton skeleton-badge"></div>
          </div>
          <div class="skeleton-university-buttons">
            <div class="skeleton skeleton-button"></div>
            <div class="skeleton skeleton-button"></div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Create skeleton for testimonial card
   */
  createTestimonialSkeleton() {
    return `
      <div class="skeleton-testimonial-card">
        <div class="skeleton-testimonial-header">
          <div class="skeleton-testimonial-avatar-section">
            <div class="skeleton skeleton-avatar-circle"></div>
            <div>
              <div class="skeleton skeleton-testimonial-name"></div>
              <div class="skeleton skeleton-testimonial-role"></div>
            </div>
          </div>
          <div class="skeleton-rating-stars">
            <div class="skeleton skeleton-star"></div>
            <div class="skeleton skeleton-star"></div>
            <div class="skeleton skeleton-star"></div>
            <div class="skeleton skeleton-star"></div>
            <div class="skeleton skeleton-star"></div>
          </div>
        </div>
        <div class="skeleton skeleton-testimonial-text"></div>
        <div class="skeleton skeleton-testimonial-text"></div>
        <div class="skeleton skeleton-testimonial-text"></div>
      </div>
    `;
  }

  /**
   * Create skeleton for statistics card
   */
  createStatSkeleton() {
    return `
      <div class="skeleton-stat-card">
        <div class="skeleton-stat-icon"></div>
        <div class="skeleton skeleton-stat-value"></div>
        <div class="skeleton skeleton-stat-title"></div>
        <div class="skeleton skeleton-stat-progress"></div>
      </div>
    `;
  }

  /**
   * Create skeleton for gallery item
   */
  createGallerySkeleton() {
    return `
      <div class="skeleton-gallery-item">
        <div class="skeleton-gallery-image"></div>
        <div class="skeleton-gallery-caption">
          <div class="skeleton skeleton-gallery-text"></div>
        </div>
      </div>
    `;
  }

  /**
   * Create skeleton for service card
   */
  createServiceSkeleton() {
    return `
      <div class="skeleton-service-card">
        <div class="skeleton skeleton-service-icon"></div>
        <div class="skeleton skeleton-service-title"></div>
        <div class="skeleton skeleton-service-description"></div>
        <div class="skeleton skeleton-service-description"></div>
        <div class="skeleton skeleton-service-description"></div>
      </div>
    `;
  }

  /**
   * Insert skeleton into container
   */
  insertSkeleton(container, skeletonHTML, count = 1) {
    if (!container) return;

    const skeletons = Array(count).fill(skeletonHTML).join('');
    container.innerHTML = skeletons;
  }

  /**
   * Dispatch custom event
   */
  dispatchEvent(eventName, detail) {
    const event = new CustomEvent(eventName, { detail });
    window.dispatchEvent(event);
  }

  /**
   * Log message (debug mode)
   */
  log(...args) {
    if (this.options.debug) {
      console.log('[SkeletonLoader]', ...args);
    }
  }

  /**
   * Destroy and cleanup
   */
  destroy() {
    this.log('Destroying SkeletonLoader...');
    this.containers.clear();
  }
}

// Auto-initialize on page load
if (typeof window !== 'undefined') {
  window.SkeletonLoader = SkeletonLoader;
  
  // Create global instance
  window.skeletonLoader = new SkeletonLoader({
    debug: false,
    minDisplayTime: 500,
    fadeOutDuration: 300
  });
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SkeletonLoader;
}
