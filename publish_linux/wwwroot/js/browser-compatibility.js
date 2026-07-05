/**
 * BrowserCompatibility
 * Handles browser-specific compatibility issues and optimizations
 * Provides polyfill detection, vendor prefix handling, and browser-specific optimizations
 */
class BrowserCompatibility {
  constructor(options = {}) {
    this.options = {
      debug: false,
      ...options
    };
    
    // Browser detection results
    this.browser = this._detectBrowser();
    
    // Feature support detection
    this.features = {
      intersectionObserver: this._checkIntersectionObserver(),
      mutationObserver: this._checkMutationObserver(),
      backdropFilter: this._checkBackdropFilter(),
      cssTransforms: this._checkCSSTransforms(),
      cssAnimations: this._checkCSSAnimations(),
      requestAnimationFrame: this._checkRequestAnimationFrame()
    };
    
    // Vendor prefixes
    this.prefixes = this._detectVendorPrefixes();
    
    this._log('Browser compatibility initialized:', {
      browser: this.browser,
      features: this.features,
      prefixes: this.prefixes
    });
  }
  
  /**
   * Check if IntersectionObserver is supported
   * @returns {boolean} True if supported
   */
  supportsIntersectionObserver() {
    return this.features.intersectionObserver;
  }
  
  /**
   * Check if MutationObserver is supported
   * @returns {boolean} True if supported
   */
  supportsMutationObserver() {
    return this.features.mutationObserver;
  }
  
  /**
   * Check if backdrop-filter is supported
   * @returns {boolean} True if supported
   */
  supportsBackdropFilter() {
    return this.features.backdropFilter;
  }
  
  /**
   * Get the appropriate backdrop-filter CSS property name
   * @returns {string|null} Property name with vendor prefix if needed, or null if not supported
   */
  getBackdropFilterProperty() {
    if (!this.features.backdropFilter) {
      return null;
    }
    
    // Check for webkit prefix (Safari, older Chrome)
    if (this.prefixes.css === '-webkit-') {
      return '-webkit-backdrop-filter';
    }
    
    return 'backdrop-filter';
  }
  
  /**
   * Apply backdrop-filter with appropriate vendor prefixes
   * @param {HTMLElement} element - Element to apply filter to
   * @param {string} value - Filter value (e.g., 'blur(10px)')
   */
  applyBackdropFilter(element, value) {
    if (!element || !value) return;
    
    const property = this.getBackdropFilterProperty();
    
    if (property) {
      element.style.setProperty(property, value);
      
      // Also set unprefixed version for future compatibility
      if (property.startsWith('-webkit-')) {
        element.style.setProperty('backdrop-filter', value);
      }
    } else {
      this._log('backdrop-filter not supported, skipping');
    }
  }
  
  /**
   * Get browser-specific transform property
   * @returns {string} Transform property name
   */
  getTransformProperty() {
    if (this.prefixes.css === '-webkit-') {
      return '-webkit-transform';
    } else if (this.prefixes.css === '-moz-') {
      return '-moz-transform';
    } else if (this.prefixes.css === '-ms-') {
      return '-ms-transform';
    }
    
    return 'transform';
  }
  
  /**
   * Apply transform with appropriate vendor prefixes
   * @param {HTMLElement} element - Element to apply transform to
   * @param {string} value - Transform value
   */
  applyTransform(element, value) {
    if (!element || !value) return;
    
    // Apply with vendor prefix if needed
    const property = this.getTransformProperty();
    element.style.setProperty(property, value);
    
    // Also set unprefixed version
    if (property !== 'transform') {
      element.style.setProperty('transform', value);
    }
  }
  
  /**
   * Get browser-specific optimizations for animations
   * @returns {Object} Optimization settings
   */
  getAnimationOptimizations() {
    const optimizations = {
      useHardwareAcceleration: true,
      reduceMotion: false,
      simplifyBlur: false,
      disableParallax: false,
      adjustTiming: false,
      timingMultiplier: 1.0
    };
    
    // iOS Safari optimizations
    if (this.browser.isIOSSafari) {
      optimizations.simplifyBlur = true; // Backdrop-filter can be slow on iOS
      optimizations.disableParallax = true; // Parallax can cause jank on iOS
      optimizations.adjustTiming = true;
      optimizations.timingMultiplier = 0.8; // Slightly faster animations on iOS
      
      this._log('Applied iOS Safari optimizations');
    }
    
    // Firefox optimizations
    else if (this.browser.isFirefox) {
      optimizations.simplifyBlur = true; // Firefox backdrop-filter performance
      
      this._log('Applied Firefox optimizations');
    }
    
    // Edge optimizations
    else if (this.browser.isEdge) {
      optimizations.adjustTiming = true;
      optimizations.timingMultiplier = 1.1; // Slightly slower for smoother appearance
      
      this._log('Applied Edge optimizations');
    }
    
    // Safari desktop optimizations
    else if (this.browser.isSafari && !this.browser.isIOSSafari) {
      optimizations.simplifyBlur = false; // Desktop Safari handles blur well
      
      this._log('Applied Safari desktop optimizations');
    }
    
    return optimizations;
  }
  
  /**
   * Get scroll behavior optimizations
   * @returns {Object} Scroll optimization settings
   */
  getScrollOptimizations() {
    const optimizations = {
      usePassiveListeners: true,
      throttleScroll: false,
      throttleDelay: 16,
      useWillChange: true
    };
    
    // iOS Safari scroll optimizations
    if (this.browser.isIOSSafari) {
      optimizations.throttleScroll = true;
      optimizations.throttleDelay = 32; // More aggressive throttling on iOS
      optimizations.useWillChange = false; // will-change can cause issues on iOS
      
      this._log('Applied iOS Safari scroll optimizations');
    }
    
    // Android Chrome optimizations
    else if (this.browser.isAndroidChrome) {
      optimizations.throttleScroll = true;
      optimizations.throttleDelay = 24;
      
      this._log('Applied Android Chrome scroll optimizations');
    }
    
    return optimizations;
  }
  
  /**
   * Apply browser-specific CSS fixes
   * Injects CSS rules to handle browser quirks
   */
  applyCSSFixes() {
    const styleId = 'browser-compatibility-fixes';
    
    // Remove existing style element if present
    const existingStyle = document.getElementById(styleId);
    if (existingStyle) {
      existingStyle.remove();
    }
    
    const style = document.createElement('style');
    style.id = styleId;
    
    let css = '';
    
    // Safari-specific fixes
    if (this.browser.isSafari || this.browser.isIOSSafari) {
      css += `
        /* Safari backdrop-filter fixes */
        .glass-card,
        .glass-overlay,
        [class*="glass-"] {
          -webkit-backdrop-filter: var(--glass-blur, blur(10px));
          backdrop-filter: var(--glass-blur, blur(10px));
        }
        
        /* Safari transform fixes */
        [data-animate] {
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }
        
        /* Safari scroll performance */
        .animate-initial,
        .animate-active {
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
        }
      `;
      
      // iOS-specific fixes
      if (this.browser.isIOSSafari) {
        css += `
          /* iOS Safari scroll fixes */
          body {
            -webkit-overflow-scrolling: touch;
          }
          
          /* Reduce blur intensity on iOS */
          .glass-card,
          .glass-overlay {
            --glass-blur: blur(8px);
          }
          
          /* Disable parallax on iOS */
          [data-parallax] {
            transform: none !important;
          }
        `;
      }
    }
    
    // Firefox-specific fixes
    if (this.browser.isFirefox) {
      css += `
        /* Firefox backdrop-filter performance */
        .glass-card,
        .glass-overlay {
          --glass-blur: blur(8px);
        }
        
        /* Firefox transform smoothing */
        [data-animate] {
          will-change: transform, opacity;
        }
      `;
    }
    
    // Edge-specific fixes
    if (this.browser.isEdge) {
      css += `
        /* Edge animation timing adjustments */
        .animate-active {
          animation-duration: calc(var(--animation-duration, 600ms) * 1.1);
        }
      `;
    }
    
    // Apply CSS if we have any fixes
    if (css) {
      style.textContent = css;
      document.head.appendChild(style);
      this._log('Applied browser-specific CSS fixes');
    }
  }
  
  /**
   * Create a fallback for IntersectionObserver
   * Returns a simple polyfill that immediately triggers callbacks
   * @returns {Function} Polyfill constructor
   */
  createIntersectionObserverFallback() {
    this._log('Creating IntersectionObserver fallback');
    
    return class IntersectionObserverFallback {
      constructor(callback, options = {}) {
        this.callback = callback;
        this.options = options;
        this.elements = new Set();
        
        // Immediately trigger callback for all observed elements
        this._triggerCallback = this._triggerCallback.bind(this);
      }
      
      observe(element) {
        this.elements.add(element);
        
        // Trigger callback immediately to show content
        setTimeout(() => {
          if (this.elements.has(element)) {
            this._triggerCallback(element);
          }
        }, 0);
      }
      
      unobserve(element) {
        this.elements.delete(element);
      }
      
      disconnect() {
        this.elements.clear();
      }
      
      _triggerCallback(element) {
        const entry = {
          target: element,
          isIntersecting: true,
          intersectionRatio: 1,
          boundingClientRect: element.getBoundingClientRect(),
          intersectionRect: element.getBoundingClientRect(),
          rootBounds: null,
          time: Date.now()
        };
        
        this.callback([entry], this);
      }
    };
  }
  
  /**
   * Install IntersectionObserver polyfill if needed
   * @returns {boolean} True if polyfill was installed
   */
  installIntersectionObserverPolyfill() {
    if (this.supportsIntersectionObserver()) {
      this._log('IntersectionObserver already supported, no polyfill needed');
      return false;
    }
    
    this._log('Installing IntersectionObserver polyfill');
    
    // Install the fallback
    window.IntersectionObserver = this.createIntersectionObserverFallback();
    
    // Update feature detection
    this.features.intersectionObserver = true;
    
    return true;
  }
  
  /**
   * Get recommended configuration for ScrollAnimationController
   * @returns {Object} Recommended options based on browser
   */
  getRecommendedConfig() {
    const config = {
      enablePerformanceMonitoring: true,
      respectReducedMotion: true
    };
    
    const animOpts = this.getAnimationOptimizations();
    const scrollOpts = this.getScrollOptimizations();
    
    // Apply animation optimizations
    if (animOpts.disableParallax) {
      config.enableParallax = false;
    }
    
    // Apply scroll optimizations
    if (scrollOpts.throttleScroll) {
      config.throttleScrollEvents = true;
      config.scrollThrottleDelay = scrollOpts.throttleDelay;
    }
    
    // Browser-specific adjustments
    if (this.browser.isIOSSafari || this.browser.isAndroidChrome) {
      config.targetFPS = 30; // Lower target for mobile
      config.lowFPSThreshold = 20;
    }
    
    this._log('Generated recommended config:', config);
    
    return config;
  }
  
  // ==================== Private Methods ====================
  
  /**
   * Detect browser type and version
   * @private
   * @returns {Object} Browser information
   */
  _detectBrowser() {
    const ua = navigator.userAgent;
    const browser = {
      name: 'unknown',
      version: 0,
      isChrome: false,
      isFirefox: false,
      isSafari: false,
      isEdge: false,
      isIOSSafari: false,
      isAndroidChrome: false,
      isMobile: false
    };
    
    // Detect mobile
    browser.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    
    // Detect iOS Safari
    if (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) {
      browser.isIOSSafari = true;
      browser.isSafari = true;
      browser.name = 'iOS Safari';
      browser.isMobile = true;
    }
    // Detect Android Chrome
    else if (/Android/.test(ua) && /Chrome/.test(ua)) {
      browser.isAndroidChrome = true;
      browser.isChrome = true;
      browser.name = 'Android Chrome';
      browser.isMobile = true;
    }
    // Detect Edge
    else if (/Edg/.test(ua)) {
      browser.isEdge = true;
      browser.name = 'Edge';
      const match = ua.match(/Edg\/(\d+)/);
      if (match) browser.version = parseInt(match[1]);
    }
    // Detect Chrome
    else if (/Chrome/.test(ua) && !/Edg/.test(ua)) {
      browser.isChrome = true;
      browser.name = 'Chrome';
      const match = ua.match(/Chrome\/(\d+)/);
      if (match) browser.version = parseInt(match[1]);
    }
    // Detect Firefox
    else if (/Firefox/.test(ua)) {
      browser.isFirefox = true;
      browser.name = 'Firefox';
      const match = ua.match(/Firefox\/(\d+)/);
      if (match) browser.version = parseInt(match[1]);
    }
    // Detect Safari (desktop)
    else if (/Safari/.test(ua) && !/Chrome/.test(ua)) {
      browser.isSafari = true;
      browser.name = 'Safari';
      const match = ua.match(/Version\/(\d+)/);
      if (match) browser.version = parseInt(match[1]);
    }
    
    return browser;
  }
  
  /**
   * Check IntersectionObserver support
   * @private
   * @returns {boolean}
   */
  _checkIntersectionObserver() {
    return 'IntersectionObserver' in window &&
           'IntersectionObserverEntry' in window &&
           'intersectionRatio' in window.IntersectionObserverEntry.prototype;
  }
  
  /**
   * Check MutationObserver support
   * @private
   * @returns {boolean}
   */
  _checkMutationObserver() {
    return 'MutationObserver' in window;
  }
  
  /**
   * Check backdrop-filter support
   * @private
   * @returns {boolean}
   */
  _checkBackdropFilter() {
    const testElement = document.createElement('div');
    const prefixes = ['backdropFilter', 'webkitBackdropFilter'];
    
    for (const prefix of prefixes) {
      if (prefix in testElement.style) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Check CSS transforms support
   * @private
   * @returns {boolean}
   */
  _checkCSSTransforms() {
    const testElement = document.createElement('div');
    const prefixes = ['transform', 'webkitTransform', 'mozTransform', 'msTransform'];
    
    for (const prefix of prefixes) {
      if (prefix in testElement.style) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Check CSS animations support
   * @private
   * @returns {boolean}
   */
  _checkCSSAnimations() {
    const testElement = document.createElement('div');
    return 'animation' in testElement.style ||
           'webkitAnimation' in testElement.style;
  }
  
  /**
   * Check requestAnimationFrame support
   * @private
   * @returns {boolean}
   */
  _checkRequestAnimationFrame() {
    return 'requestAnimationFrame' in window;
  }
  
  /**
   * Detect vendor prefixes
   * @private
   * @returns {Object} Vendor prefix information
   */
  _detectVendorPrefixes() {
    const styles = window.getComputedStyle(document.documentElement, '');
    const pre = (Array.prototype.slice
      .call(styles)
      .join('') 
      .match(/-(moz|webkit|ms)-/) || (styles.OLink === '' && ['', 'o'])
    )[1];
    
    return {
      dom: pre === 'ms' ? 'MS' : pre,
      lowercase: pre,
      css: `-${pre}-`,
      js: pre[0].toUpperCase() + pre.substr(1)
    };
  }
  
  /**
   * Log message in debug mode
   * @private
   */
  _log(...args) {
    if (this.options.debug) {
      console.log('[BrowserCompatibility]', ...args);
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BrowserCompatibility;
}
