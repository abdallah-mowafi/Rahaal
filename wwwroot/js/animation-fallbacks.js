/**
 * AnimationFallbacks
 * Centralized fallback mechanisms for the scroll animation system
 * Handles missing features, invalid configurations, and performance issues
 */
class AnimationFallbacks {
  constructor(options = {}) {
    this.options = {
      debug: options.debug || false,
      enablePolyfills: options.enablePolyfills !== false,
      fallbackMode: options.fallbackMode || 'graceful' // 'graceful' | 'immediate' | 'none'
    };
    
    this.fallbacksApplied = new Set();
    this.featureSupport = this.detectFeatureSupport();
    
    this._log('AnimationFallbacks initialized', this.featureSupport);
  }
  
  /**
   * Detect browser feature support
   * @returns {Object} Feature support flags
   */
  detectFeatureSupport() {
    return {
      intersectionObserver: 'IntersectionObserver' in window,
      mutationObserver: 'MutationObserver' in window,
      requestAnimationFrame: 'requestAnimationFrame' in window,
      performance: 'performance' in window && 'now' in window.performance,
      matchMedia: 'matchMedia' in window,
      cssAnimations: this.detectCSSAnimationSupport(),
      cssTransforms: this.detectCSSTransformSupport(),
      backdropFilter: this.detectBackdropFilterSupport()
    };
  }
  
  /**
   * Detect CSS animation support
   * @private
   */
  detectCSSAnimationSupport() {
    const el = document.createElement('div');
    return typeof el.style.animation !== 'undefined' ||
           typeof el.style.webkitAnimation !== 'undefined';
  }
  
  /**
   * Detect CSS transform support
   * @private
   */
  detectCSSTransformSupport() {
    const el = document.createElement('div');
    return typeof el.style.transform !== 'undefined' ||
           typeof el.style.webkitTransform !== 'undefined';
  }
  
  /**
   * Detect backdrop-filter support
   * @private
   */
  detectBackdropFilterSupport() {
    const el = document.createElement('div');
    return typeof el.style.backdropFilter !== 'undefined' ||
           typeof el.style.webkitBackdropFilter !== 'undefined';
  }
  
  // ============================================================================
  // Fallback for Missing IntersectionObserver (Requirement 6.5, 7.2)
  // ============================================================================
  
  /**
   * Apply fallback for missing IntersectionObserver
   * Shows all content immediately without animations
   * @param {NodeList|Array} elements - Elements to show
   */
  applyIntersectionObserverFallback(elements) {
    if (this.fallbacksApplied.has('intersectionObserver')) {
      return;
    }
    
    this._log('Applying IntersectionObserver fallback');
    
    try {
      const elementArray = Array.isArray(elements) ? elements : Array.from(elements);
      
      elementArray.forEach(element => {
        if (element && element.classList) {
          // Remove animation classes
          element.classList.remove('animate-initial', 'animate-active');
          element.classList.add('animate-complete', 'fallback-immediate');
          
          // Show content immediately
          if (element.style) {
            element.style.opacity = '1';
            element.style.transform = 'none';
            element.style.transition = 'none';
          }
        }
      });
      
      // Add CSS to ensure all animated elements are visible
      this.injectFallbackCSS('intersectionObserver', `
        [data-animate] {
          opacity: 1 !important;
          transform: none !important;
          animation: none !important;
        }
        
        .animate-initial,
        .animate-active {
          opacity: 1 !important;
          transform: none !important;
        }
      `);
      
      this.fallbacksApplied.add('intersectionObserver');
      this._log(`IntersectionObserver fallback applied to ${elementArray.length} elements`);
    } catch (error) {
      this._log('Error applying IntersectionObserver fallback:', error);
    }
  }
  
  /**
   * Create a simple IntersectionObserver polyfill
   * @returns {boolean} True if polyfill was installed
   */
  installIntersectionObserverPolyfill() {
    if (!this.options.enablePolyfills) {
      return false;
    }
    
    if ('IntersectionObserver' in window) {
      return true; // Already supported
    }
    
    try {
      this._log('Installing IntersectionObserver polyfill');
      
      // Simple polyfill that immediately triggers all elements
      window.IntersectionObserver = class IntersectionObserverPolyfill {
        constructor(callback, options = {}) {
          this.callback = callback;
          this.options = options;
          this.elements = new Set();
        }
        
        observe(element) {
          this.elements.add(element);
          // Immediately trigger as intersecting
          setTimeout(() => {
            this.callback([{
              target: element,
              isIntersecting: true,
              intersectionRatio: 1
            }]);
          }, 0);
        }
        
        unobserve(element) {
          this.elements.delete(element);
        }
        
        disconnect() {
          this.elements.clear();
        }
      };
      
      this._log('IntersectionObserver polyfill installed');
      return true;
    } catch (error) {
      this._log('Failed to install IntersectionObserver polyfill:', error);
      return false;
    }
  }
  
  // ============================================================================
  // Fallback for Invalid Animation Types (Requirement 6.5)
  // ============================================================================
  
  /**
   * Apply fallback for invalid animation type
   * Uses default fade-up animation
   * @param {HTMLElement} element - Element with invalid animation
   * @param {string} invalidType - The invalid animation type
   * @returns {string} Fallback animation type
   */
  applyInvalidAnimationTypeFallback(element, invalidType) {
    this._log(`Invalid animation type "${invalidType}", using fallback`);
    
    const fallbackType = 'fade-up';
    
    try {
      if (element && element.setAttribute) {
        element.setAttribute('data-animate', fallbackType);
        element.setAttribute('data-animation-fallback', 'true');
        element.setAttribute('data-original-animation', invalidType);
      }
    } catch (error) {
      this._log('Error applying animation type fallback:', error);
    }
    
    return fallbackType;
  }
  
  /**
   * Validate animation type and apply fallback if needed
   * @param {string} animationType - Animation type to validate
   * @param {Array<string>} supportedTypes - List of supported animation types
   * @returns {string} Valid animation type
   */
  validateAnimationType(animationType, supportedTypes = []) {
    if (!animationType || typeof animationType !== 'string') {
      return 'fade-up';
    }
    
    if (supportedTypes.length === 0 || supportedTypes.includes(animationType)) {
      return animationType;
    }
    
    this._log(`Animation type "${animationType}" not in supported list, using fade-up`);
    return 'fade-up';
  }
  
  // ============================================================================
  // Fallback for Performance Issues (Requirement 6.5)
  // ============================================================================
  
  /**
   * Apply performance fallback
   * Simplifies or disables animations based on severity
   * @param {string} severity - 'mild' | 'moderate' | 'severe'
   */
  applyPerformanceFallback(severity = 'moderate') {
    const fallbackKey = `performance-${severity}`;
    
    if (this.fallbacksApplied.has(fallbackKey)) {
      return;
    }
    
    this._log(`Applying performance fallback: ${severity}`);
    
    try {
      switch (severity) {
        case 'mild':
          this.applyMildPerformanceFallback();
          break;
          
        case 'moderate':
          this.applyModeratePerformanceFallback();
          break;
          
        case 'severe':
          this.applySeverePerformanceFallback();
          break;
          
        default:
          this.applyModeratePerformanceFallback();
      }
      
      this.fallbacksApplied.add(fallbackKey);
    } catch (error) {
      this._log('Error applying performance fallback:', error);
    }
  }
  
  /**
   * Apply mild performance fallback
   * Reduces animation complexity slightly
   * @private
   */
  applyMildPerformanceFallback() {
    this.injectFallbackCSS('performance-mild', `
      [data-animate] {
        animation-duration: 0.4s !important;
      }
      
      .stagger-container [data-animate] {
        animation-delay: 50ms !important;
      }
      
      [data-parallax] {
        transform: none !important;
      }
    `);
    
    this._log('Mild performance fallback applied');
  }
  
  /**
   * Apply moderate performance fallback
   * Significantly reduces animation complexity
   * @private
   */
  applyModeratePerformanceFallback() {
    this.injectFallbackCSS('performance-moderate', `
      [data-animate] {
        animation-duration: 0.3s !important;
        animation-delay: 0s !important;
      }
      
      .glass-card,
      .glass-overlay,
      [class*="glass-"] {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        background: rgba(255, 255, 255, 0.95) !important;
      }
      
      [data-parallax],
      .floating-element,
      .decorative-element {
        display: none !important;
      }
    `);
    
    this._log('Moderate performance fallback applied');
  }
  
  /**
   * Apply severe performance fallback
   * Disables all animations
   * @private
   */
  applySeverePerformanceFallback() {
    this.injectFallbackCSS('performance-severe', `
      * {
        animation: none !important;
        transition: none !important;
      }
      
      [data-animate] {
        opacity: 1 !important;
        transform: none !important;
      }
      
      .animate-initial,
      .animate-active {
        opacity: 1 !important;
        transform: none !important;
      }
    `);
    
    // Show all content immediately
    const elements = document.querySelectorAll('[data-animate]');
    this.applyIntersectionObserverFallback(elements);
    
    this._log('Severe performance fallback applied');
  }
  
  /**
   * Remove performance fallback
   * @param {string} severity - Severity level to remove
   */
  removePerformanceFallback(severity) {
    const fallbackKey = `performance-${severity}`;
    
    if (!this.fallbacksApplied.has(fallbackKey)) {
      return;
    }
    
    this.removeFallbackCSS(fallbackKey);
    this.fallbacksApplied.delete(fallbackKey);
    
    this._log(`Performance fallback removed: ${severity}`);
  }
  
  // ============================================================================
  // Fallback for Missing CSS Features
  // ============================================================================
  
  /**
   * Apply fallback for missing CSS animations
   */
  applyCSSAnimationFallback() {
    if (this.fallbacksApplied.has('cssAnimations')) {
      return;
    }
    
    this._log('Applying CSS animation fallback');
    
    // Use transitions instead of animations
    this.injectFallbackCSS('cssAnimations', `
      [data-animate] {
        transition: opacity 0.6s ease, transform 0.6s ease !important;
      }
      
      .animate-initial {
        opacity: 0;
        transform: translateY(20px);
      }
      
      .animate-active,
      .animate-complete {
        opacity: 1 !important;
        transform: none !important;
      }
    `);
    
    this.fallbacksApplied.add('cssAnimations');
  }
  
  /**
   * Apply fallback for missing backdrop-filter
   */
  applyBackdropFilterFallback() {
    if (this.fallbacksApplied.has('backdropFilter')) {
      return;
    }
    
    this._log('Applying backdrop-filter fallback');
    
    this.injectFallbackCSS('backdropFilter', `
      .glass-card,
      .glass-overlay,
      [class*="glass-"] {
        background: rgba(255, 255, 255, 0.95) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      
      @media (prefers-color-scheme: dark) {
        .glass-card,
        .glass-overlay,
        [class*="glass-"] {
          background: rgba(0, 0, 0, 0.85) !important;
        }
      }
    `);
    
    this.fallbacksApplied.add('backdropFilter');
  }
  
  // ============================================================================
  // Utility Methods
  // ============================================================================
  
  /**
   * Inject fallback CSS
   * @private
   * @param {string} id - Unique identifier for the fallback
   * @param {string} css - CSS to inject
   */
  injectFallbackCSS(id, css) {
    const styleId = `fallback-${id}`;
    
    // Remove existing style if present
    const existing = document.getElementById(styleId);
    if (existing) {
      existing.remove();
    }
    
    // Create and inject new style
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = css;
    document.head.appendChild(style);
    
    this._log(`Fallback CSS injected: ${id}`);
  }
  
  /**
   * Remove fallback CSS
   * @private
   * @param {string} id - Unique identifier for the fallback
   */
  removeFallbackCSS(id) {
    const styleId = `fallback-${id}`;
    const style = document.getElementById(styleId);
    
    if (style) {
      style.remove();
      this._log(`Fallback CSS removed: ${id}`);
    }
  }
  
  /**
   * Check if a specific fallback is applied
   * @param {string} fallbackName - Name of the fallback
   * @returns {boolean} True if fallback is applied
   */
  isFallbackApplied(fallbackName) {
    return this.fallbacksApplied.has(fallbackName);
  }
  
  /**
   * Get all applied fallbacks
   * @returns {Array<string>} List of applied fallback names
   */
  getAppliedFallbacks() {
    return Array.from(this.fallbacksApplied);
  }
  
  /**
   * Get feature support information
   * @returns {Object} Feature support flags
   */
  getFeatureSupport() {
    return { ...this.featureSupport };
  }
  
  /**
   * Apply all necessary fallbacks based on feature detection
   */
  applyAutoFallbacks() {
    this._log('Applying automatic fallbacks based on feature detection');
    
    if (!this.featureSupport.cssAnimations) {
      this.applyCSSAnimationFallback();
    }
    
    if (!this.featureSupport.backdropFilter) {
      this.applyBackdropFilterFallback();
    }
    
    if (!this.featureSupport.intersectionObserver && !this.options.enablePolyfills) {
      const elements = document.querySelectorAll('[data-animate]');
      this.applyIntersectionObserverFallback(elements);
    }
    
    this._log('Automatic fallbacks applied');
  }
  
  /**
   * Reset all fallbacks
   */
  resetAllFallbacks() {
    this._log('Resetting all fallbacks');
    
    this.fallbacksApplied.forEach(fallbackName => {
      this.removeFallbackCSS(fallbackName);
    });
    
    this.fallbacksApplied.clear();
    
    this._log('All fallbacks reset');
  }
  
  /**
   * Log debug messages
   * @private
   */
  _log(...args) {
    if (this.options.debug) {
      console.log('[AnimationFallbacks]', ...args);
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnimationFallbacks;
}
