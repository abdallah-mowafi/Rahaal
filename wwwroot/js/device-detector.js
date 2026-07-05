/**
 * DeviceDetector - Detects device type, screen size, and capabilities
 * 
 * Provides device-specific configuration for adaptive animations
 * Monitors screen size changes and orientation for responsive behavior
 */
class DeviceDetector {
  constructor(options = {}) {
    this.options = {
      // Breakpoints for device detection
      mobileMaxWidth: options.mobileMaxWidth || 768,
      tabletMaxWidth: options.tabletMaxWidth || 1024,
      
      // Debug mode
      debug: options.debug || false
    };

    // Current device state
    this.currentDeviceType = null;
    this.screenSize = {
      width: 0,
      height: 0
    };
    this.orientation = null;

    // Callbacks
    this.callbacks = {
      onScreenSizeChange: [],
      onOrientationChange: [],
      onDeviceTypeChange: []
    };

    // Device capabilities cache
    this.capabilities = {
      backdropFilter: null,
      transform3D: null,
      touchCapable: null,
      curvedScreen: null,
      hardwareConcurrency: null,
      deviceMemory: null
    };

    // Device-specific configurations
    this.deviceConfigs = {
      mobile: {
        animationDuration: 400,
        animationDistance: 20,
        backdropBlur: 6,
        enableParallax: false,
        enableStagger: true,
        staggerDelay: 60,
        enableSecondaryAnimations: false,
        easingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)', // Smooth iOS-style
        targetFPS: 50
      },
      tablet: {
        animationDuration: 500,
        animationDistance: 35,
        backdropBlur: 12,
        enableParallax: true,
        parallaxIntensity: 0.3,
        enableStagger: true,
        staggerDelay: 80,
        enableSecondaryAnimations: true,
        easingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        targetFPS: 55
      },
      desktop: {
        animationDuration: 600,
        animationDistance: 50,
        backdropBlur: 16,
        enableParallax: true,
        parallaxIntensity: 0.5,
        enableStagger: true,
        staggerDelay: 100,
        enableSecondaryAnimations: true,
        easingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        targetFPS: 60
      }
    };

    // Initialize
    this.init();
  }

  /**
   * Initialize device detector
   */
  init() {
    this.log('Initializing DeviceDetector...');
    
    // Detect initial device type
    this.updateScreenSize();
    this.detectDeviceType();
    this.detectOrientation();
    
    // Detect capabilities
    this.detectCapabilities();
    
    // Setup event listeners
    this.setupEventListeners();
    
    this.log('DeviceDetector initialized:', {
      deviceType: this.currentDeviceType,
      screenSize: this.screenSize,
      orientation: this.orientation,
      capabilities: this.capabilities
    });
  }

  /**
   * Setup event listeners for responsive behavior
   * @private
   */
  setupEventListeners() {
    // Throttled resize handler
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 150);
    });

    // Orientation change handler
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.handleOrientationChange();
      }, 100);
    });

    this.log('Event listeners setup complete');
  }

  /**
   * Handle window resize
   * @private
   */
  handleResize() {
    const previousDeviceType = this.currentDeviceType;
    const previousScreenSize = { ...this.screenSize };

    this.updateScreenSize();
    this.detectDeviceType();

    // Trigger screen size change callbacks
    this.triggerCallbacks('onScreenSizeChange', {
      previousSize: previousScreenSize,
      currentSize: this.screenSize,
      deviceType: this.currentDeviceType
    });

    // Trigger device type change if changed
    if (previousDeviceType !== this.currentDeviceType) {
      this.log(`Device type changed: ${previousDeviceType} → ${this.currentDeviceType}`);
      this.triggerCallbacks('onDeviceTypeChange', {
        previousType: previousDeviceType,
        currentType: this.currentDeviceType,
        config: this.getDeviceConfig()
      });
    }
  }

  /**
   * Handle orientation change
   * @private
   */
  handleOrientationChange() {
    const previousOrientation = this.orientation;
    this.detectOrientation();
    this.updateScreenSize();

    if (previousOrientation !== this.orientation) {
      this.log(`Orientation changed: ${previousOrientation} → ${this.orientation}`);
      this.triggerCallbacks('onOrientationChange', {
        previousOrientation,
        currentOrientation: this.orientation,
        screenSize: this.screenSize
      });
    }
  }

  /**
   * Update screen size
   * @private
   */
  updateScreenSize() {
    this.screenSize = {
      width: window.innerWidth,
      height: window.innerHeight
    };
  }

  /**
   * Detect device type based on screen width
   * @private
   */
  detectDeviceType() {
    const width = this.screenSize.width;

    if (width < this.options.mobileMaxWidth) {
      this.currentDeviceType = 'mobile';
    } else if (width < this.options.tabletMaxWidth) {
      this.currentDeviceType = 'tablet';
    } else {
      this.currentDeviceType = 'desktop';
    }

    // Add touch capability as secondary indicator
    if (this.isTouchCapable() && this.currentDeviceType === 'desktop') {
      // Might be a touch-enabled laptop, keep as desktop
      this.log('Touch-capable desktop detected');
    }
  }

  /**
   * Detect screen orientation
   * @private
   */
  detectOrientation() {
    if (window.matchMedia('(orientation: portrait)').matches) {
      this.orientation = 'portrait';
    } else {
      this.orientation = 'landscape';
    }
  }

  /**
   * Detect device capabilities
   * @private
   */
  detectCapabilities() {
    // Backdrop filter support
    this.capabilities.backdropFilter = this.supportsBackdropFilter();
    
    // Transform3D support
    this.capabilities.transform3D = this.supportsTransform3D();
    
    // Touch capability
    this.capabilities.touchCapable = this.isTouchCapable();
    
    // Curved screen detection
    this.capabilities.curvedScreen = this.hasCurvedScreen();
    
    // Hardware concurrency (CPU cores)
    this.capabilities.hardwareConcurrency = navigator.hardwareConcurrency || 2;
    
    // Device memory (GB)
    this.capabilities.deviceMemory = navigator.deviceMemory || null;

    this.log('Capabilities detected:', this.capabilities);
  }

  /**
   * Get current device type
   * @returns {string} 'mobile' | 'tablet' | 'desktop'
   */
  getDeviceType() {
    return this.currentDeviceType;
  }

  /**
   * Get current screen size
   * @returns {Object} {width, height}
   */
  getScreenSize() {
    return { ...this.screenSize };
  }

  /**
   * Check if device is mobile
   * @returns {boolean}
   */
  isMobile() {
    return this.currentDeviceType === 'mobile';
  }

  /**
   * Check if device is tablet
   * @returns {boolean}
   */
  isTablet() {
    return this.currentDeviceType === 'tablet';
  }

  /**
   * Check if device is desktop
   * @returns {boolean}
   */
  isDesktop() {
    return this.currentDeviceType === 'desktop';
  }

  /**
   * Check if backdrop-filter is supported
   * @returns {boolean}
   */
  supportsBackdropFilter() {
    if (this.capabilities.backdropFilter !== null) {
      return this.capabilities.backdropFilter;
    }

    const testElement = document.createElement('div');
    testElement.style.backdropFilter = 'blur(1px)';
    const supported = testElement.style.backdropFilter !== '';
    
    if (!supported) {
      // Try webkit prefix
      testElement.style.webkitBackdropFilter = 'blur(1px)';
      return testElement.style.webkitBackdropFilter !== '';
    }
    
    return supported;
  }

  /**
   * Check if transform3D is supported
   * @returns {boolean}
   */
  supportsTransform3D() {
    if (this.capabilities.transform3D !== null) {
      return this.capabilities.transform3D;
    }

    const testElement = document.createElement('div');
    testElement.style.transform = 'translate3d(0, 0, 0)';
    return testElement.style.transform !== '';
  }

  /**
   * Check if device has touch capability
   * @returns {boolean}
   */
  isTouchCapable() {
    if (this.capabilities.touchCapable !== null) {
      return this.capabilities.touchCapable;
    }

    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      navigator.msMaxTouchPoints > 0
    );
  }

  /**
   * Detect if device has curved screen
   * Uses safe-area-inset as indicator
   * @returns {boolean}
   */
  hasCurvedScreen() {
    if (this.capabilities.curvedScreen !== null) {
      return this.capabilities.curvedScreen;
    }

    // Check for safe-area-inset support (iPhone X+, curved screens)
    const testElement = document.createElement('div');
    testElement.style.paddingLeft = 'env(safe-area-inset-left)';
    document.body.appendChild(testElement);
    
    const computedStyle = window.getComputedStyle(testElement);
    const hasSafeArea = computedStyle.paddingLeft !== '0px';
    
    document.body.removeChild(testElement);
    
    return hasSafeArea;
  }

  /**
   * Estimate if device has high performance GPU
   * @returns {boolean}
   */
  hasHighPerformanceGPU() {
    // Use hardware concurrency and device memory as indicators
    const cores = this.capabilities.hardwareConcurrency;
    const memory = this.capabilities.deviceMemory;

    // Desktop with 4+ cores likely has good GPU
    if (this.isDesktop() && cores >= 4) {
      return true;
    }

    // Device with 4GB+ memory likely has good GPU
    if (memory && memory >= 4) {
      return true;
    }

    // Mobile devices - assume moderate GPU
    if (this.isMobile()) {
      return false;
    }

    // Default to moderate performance
    return cores >= 4;
  }

  /**
   * Get device-specific configuration
   * @returns {Object} Device configuration object
   */
  getDeviceConfig() {
    return { ...this.deviceConfigs[this.currentDeviceType] };
  }

  /**
   * Get optimal animation settings for current device
   * @returns {Object} Optimized animation settings
   */
  getOptimalAnimationSettings() {
    const baseConfig = this.getDeviceConfig();

    // Adjust based on capabilities
    if (!this.capabilities.backdropFilter) {
      baseConfig.backdropBlur = 0;
    }

    if (!this.capabilities.transform3D) {
      baseConfig.enableParallax = false;
    }

    // Adjust for low-end devices
    if (this.capabilities.hardwareConcurrency < 4) {
      baseConfig.animationDuration *= 0.8;
      baseConfig.backdropBlur = Math.min(baseConfig.backdropBlur, 8);
    }

    return baseConfig;
  }

  /**
   * Register callback for screen size changes
   * @param {Function} callback
   */
  onScreenSizeChange(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onScreenSizeChange.push(callback);
    }
  }

  /**
   * Register callback for orientation changes
   * @param {Function} callback
   */
  onOrientationChange(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onOrientationChange.push(callback);
    }
  }

  /**
   * Register callback for device type changes
   * @param {Function} callback
   */
  onDeviceTypeChange(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onDeviceTypeChange.push(callback);
    }
  }

  /**
   * Trigger callbacks for an event
   * @private
   */
  triggerCallbacks(eventType, data) {
    if (this.callbacks[eventType]) {
      this.callbacks[eventType].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          this.log('Error in callback:', error);
        }
      });
    }
  }

  /**
   * Get all device information
   * @returns {Object} Complete device information
   */
  getDeviceInfo() {
    return {
      deviceType: this.currentDeviceType,
      screenSize: this.screenSize,
      orientation: this.orientation,
      capabilities: this.capabilities,
      config: this.getDeviceConfig(),
      optimalSettings: this.getOptimalAnimationSettings()
    };
  }

  /**
   * Log debug messages
   * @private
   */
  log(...args) {
    if (this.options.debug) {
      console.log('[DeviceDetector]', ...args);
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DeviceDetector;
}
