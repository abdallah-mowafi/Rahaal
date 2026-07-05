/**
 * ScrollAnimationController
 * Central orchestrator for the scroll animation system
 * Manages element discovery, IntersectionObserver, and animation lifecycle
 */
class ScrollAnimationController {
  constructor(options = {}) {
    // Initialize DeviceDetector first for device-adaptive settings
    this.deviceDetector = new DeviceDetector({
      debug: options.debug || false
    });
    
    // Get device-specific configuration
    const deviceConfig = this.deviceDetector.getOptimalAnimationSettings();
    
    // Initialize fallback system
    this.fallbacks = new AnimationFallbacks({
      debug: options.debug || false,
      enablePolyfills: options.enablePolyfills !== false,
      fallbackMode: options.fallbackMode || 'graceful'
    });
    
    // Initialize browser compatibility
    this.browserCompat = new BrowserCompatibility({
      debug: options.debug || false
    });
    
    // Get browser-specific recommended config
    const browserConfig = this.browserCompat.getRecommendedConfig();
    
    // Default configuration
    this.defaultOptions = {
      // Observer settings
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
      
      // Animation settings (will be overridden by device config)
      defaultDuration: 600,
      defaultEasing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      enableStagger: true,
      staggerDelay: 100,
      
      // Performance settings (will be overridden by device config)
      enablePerformanceMonitoring: true,
      targetFPS: 60,
      lowFPSThreshold: 30,
      
      // Accessibility settings
      respectReducedMotion: true,
      enableKeyboardFocus: true,
      
      // Feature flags (will be overridden by device config)
      enableParallax: true,
      enableMutationObserver: true,
      
      // Debug mode
      debug: false,
      
      // Browser compatibility
      autoBrowserOptimizations: true,
      
      // Device-adaptive settings
      enableDeviceAdaptation: true
    };
    
    // Merge device config, browser config, defaults, and user options
    // Priority: user options > device config > browser config > defaults
    this.options = { 
      ...this.defaultOptions, 
      ...browserConfig,
      ...deviceConfig,
      ...options 
    };
    
    // Internal state
    this.elements = new Map(); // Stores registered elements and their configs
    this.observers = new Map(); // Stores IntersectionObserver instances
    this.isInitialized = false;
    this.isPaused = false;
    this.mutationObserver = null;
    this.currentDeviceType = this.deviceDetector.getDeviceType();
    
    // Initialize AnimationManager
    this.animationManager = new AnimationManager(this);
    
    // Initialize StaggerManager
    this.staggerManager = null; // Will be initialized in setup()
    
    // Event listeners storage
    this.eventListeners = {
      error: [],
      elementRegistered: [],
      elementUnregistered: [],
      animationStart: [],
      animationComplete: [],
      deviceTypeChange: []
    };
    
    // Setup device change listener
    this.deviceDetector.onDeviceTypeChange((data) => {
      this._handleDeviceTypeChange(data);
    });
    
    // Log initialization in debug mode
    this._log('ScrollAnimationController initialized with options:', this.options);
    this._log('Device type:', this.currentDeviceType);
    this._log('Device config:', deviceConfig);
  }
  
  /**
   * Initialize the animation system
   */
  init() {
    if (this.isInitialized) {
      this._log('Already initialized, skipping...');
      return;
    }
    
    try {
      this._log('Initializing ScrollAnimationController...');
      
      // Apply browser-specific CSS fixes
      if (this.options.autoBrowserOptimizations) {
        this.browserCompat.applyCSSFixes();
      }
      
      // Check for IntersectionObserver support
      if (!this.browserCompat.supportsIntersectionObserver()) {
        this._log('IntersectionObserver not supported, attempting fallback...');
        
        // Try to install polyfill first
        const polyfillInstalled = this.fallbacks.installIntersectionObserverPolyfill();
        
        if (!polyfillInstalled) {
          // Polyfill failed, apply immediate display fallback
          this._log('Polyfill installation failed, applying immediate display fallback');
          this._handleError(
            new Error('IntersectionObserver not supported and polyfill failed'),
            'OBSERVER_NOT_SUPPORTED'
          );
          return;
        }
        
        this._log('IntersectionObserver polyfill installed successfully');
      }
      
      // Apply automatic fallbacks for missing CSS features
      this.fallbacks.applyAutoFallbacks();
      
      // Setup the system
      this.setup();
      
      // Apply device-specific styles
      this._applyDeviceStyles();
      
      this.isInitialized = true;
      this._log('ScrollAnimationController initialized successfully');
      this._log('Device:', this.currentDeviceType);
      this._log('Browser:', this.browserCompat.browser);
      this._log('Features:', this.browserCompat.features);
    } catch (error) {
      this._handleError(error, 'INITIALIZATION_ERROR');
    }
  }
  
  /**
   * Setup the animation system
   */
  setup() {
    // Initialize StaggerManager if stagger is enabled
    if (this.options.enableStagger) {
      this.staggerManager = new StaggerManager(this);
      this.staggerManager.defaultStaggerDelay = this.options.staggerDelay;
    }
    
    // Discover and register elements
    this.discoverElements();
    
    // Detect and setup stagger containers
    if (this.staggerManager) {
      this.staggerManager.detectStaggerContainers();
    }
    
    // Setup MutationObserver for dynamic content
    if (this.options.enableMutationObserver) {
      this._setupMutationObserver();
    }
    
    // Setup keyboard focus enhancement if enabled
    if (this.options.enableKeyboardFocus) {
      this._setupKeyboardFocus();
    }
  }
  
  /**
   * Discover all elements with data-animate attributes
   */
  discoverElements() {
    this._log('Discovering elements with data-animate attributes...');
    
    const elements = document.querySelectorAll('[data-animate]');
    this._log(`Found ${elements.length} elements to animate`);
    
    elements.forEach(element => {
      this.registerElement(element);
    });
  }
  
  /**
   * Register a single element for animation
   * Public API method for manual element registration
   * @param {HTMLElement} element - The element to register
   * @param {boolean} force - Force re-registration even if already registered
   * @returns {boolean} True if registration was successful
   */
  registerElement(element, force = false) {
    if (!element || !(element instanceof HTMLElement)) {
      this._log('Invalid element provided to registerElement', element);
      return false;
    }
    
    // Check if element has data-animate attribute
    if (!element.hasAttribute('data-animate')) {
      this._log('Element does not have data-animate attribute', element);
      return false;
    }
    
    // Skip if already registered (unless force is true)
    if (this.elements.has(element) && !force) {
      this._log('Element already registered, skipping...', element);
      return false;
    }
    
    // If forcing re-registration, unregister first
    if (force && this.elements.has(element)) {
      this._log('Force re-registering element:', element);
      this.unregisterElement(element);
    }
    
    try {
      // Parse element configuration using AnimationManager
      const config = this.animationManager.parseElementConfig(element);
      
      // Store element configuration
      this.elements.set(element, {
        element,
        config,
        state: 'initial',
        observer: null
      });
      
      // Set initial state in AnimationManager
      this.animationManager.setAnimationState(element, 'initial');
      
      // Create and attach IntersectionObserver
      this._attachObserver(element);
      
      // Add initial class
      element.classList.add('animate-initial');
      
      // Emit event
      this._emit('elementRegistered', { element, config });
      
      this._log('Element registered:', element, config);
      return true;
    } catch (error) {
      this._handleError(error, 'ELEMENT_REGISTRATION_ERROR', element);
      return false;
    }
  }
  
  /**
   * Unregister an element from animation
   * Public API method for manual element cleanup
   * @param {HTMLElement} element - The element to unregister
   * @param {boolean} removeClasses - Whether to remove animation classes (default: false)
   * @returns {boolean} True if unregistration was successful
   */
  unregisterElement(element, removeClasses = false) {
    if (!this.elements.has(element)) {
      this._log('Element not registered, cannot unregister', element);
      return false;
    }
    
    const elementData = this.elements.get(element);
    
    // Disconnect observer
    if (elementData.observer) {
      elementData.observer.unobserve(element);
    }
    
    // Optionally remove animation classes
    if (removeClasses) {
      this.animationManager.removeAnimationClasses(element);
      element.classList.remove('animate-initial', 'animate-active', 'animate-complete');
    }
    
    // Remove from registry
    this.elements.delete(element);
    
    // Emit event
    this._emit('elementUnregistered', { element });
    
    this._log('Element unregistered:', element);
    return true;
  }
  
  /**
   * Trigger animation for an element
   * @param {HTMLElement} element - The element to animate
   */
  triggerAnimation(element) {
    if (!this.elements.has(element)) {
      this._log('Element not registered, cannot trigger animation', element);
      return;
    }
    
    if (this.isPaused) {
      this._log('Animations are paused, skipping trigger');
      return;
    }
    
    const elementData = this.elements.get(element);
    
    // Skip if already animated
    if (elementData.state === 'complete' || elementData.state === 'active') {
      return;
    }
    
    try {
      // Use AnimationManager to start animation
      const success = this.animationManager.startAnimation(element, elementData.config);
      
      if (success) {
        // Update local state
        elementData.state = 'active';
        
        // Emit event
        this._emit('animationStart', { element, config: elementData.config });
        
        this._log('Animation triggered for element:', element);
      }
    } catch (error) {
      this._handleError(error, 'ANIMATION_TRIGGER_ERROR', element);
    }
  }
  
  /**
   * Reset an element's animation
   * @param {HTMLElement} element - The element to reset
   */
  resetAnimation(element) {
    if (!this.elements.has(element)) {
      return;
    }
    
    const elementData = this.elements.get(element);
    
    // Reset state in AnimationManager
    this.animationManager.setAnimationState(element, 'initial');
    elementData.state = 'initial';
    
    // Remove animation classes using AnimationManager
    this.animationManager.removeAnimationClasses(element);
    
    // Add initial class back
    element.classList.add('animate-initial');
    
    // Clear inline styles
    element.style.animationDuration = '';
    element.style.animationDelay = '';
    element.style.animationTimingFunction = '';
    
    // Re-attach observer
    this._attachObserver(element);
    
    this._log('Animation reset for element:', element);
  }
  
  /**
   * Pause all animations
   */
  pauseAnimations() {
    this.isPaused = true;
    this._log('Animations paused');
  }
  
  /**
   * Resume all animations
   */
  resumeAnimations() {
    this.isPaused = false;
    this._log('Animations resumed');
  }
  
  /**
   * Update configuration options
   * @param {Object} options - New options to merge
   */
  updateOptions(options) {
    this.options = { ...this.options, ...options };
    this._log('Options updated:', this.options);
  }
  
  /**
   * Get current configuration options
   * @returns {Object} Current options
   */
  getOptions() {
    return { ...this.options };
  }
  
  /**
   * Refresh the animation system
   * Re-scans the DOM for new animated elements and updates stagger containers
   * Public API method for manual updates after dynamic content changes
   * @param {Object} options - Refresh options
   * @param {boolean} options.reRegisterExisting - Re-register existing elements (default: false)
   * @param {HTMLElement} options.scope - Limit refresh to a specific element and its children (default: document)
   * @returns {Object} Statistics about the refresh operation
   */
  refresh(options = {}) {
    const {
      reRegisterExisting = false,
      scope = document
    } = options;
    
    this._log('Refreshing animation system...', options);
    
    const stats = {
      elementsFound: 0,
      elementsRegistered: 0,
      elementsSkipped: 0,
      staggerContainersUpdated: 0
    };
    
    // Find all elements with data-animate in the scope
    const elements = scope.querySelectorAll('[data-animate]');
    stats.elementsFound = elements.length;
    
    this._log(`Found ${elements.length} elements with data-animate in scope`);
    
    // Register each element
    elements.forEach(element => {
      if (this.elements.has(element)) {
        if (reRegisterExisting) {
          // Force re-registration
          if (this.registerElement(element, true)) {
            stats.elementsRegistered++;
          }
        } else {
          stats.elementsSkipped++;
        }
      } else {
        // Register new element
        if (this.registerElement(element)) {
          stats.elementsRegistered++;
        }
      }
    });
    
    // Refresh stagger containers in scope
    if (this.staggerManager) {
      const staggerContainers = scope.querySelectorAll('.stagger-container');
      
      if (scope.classList && scope.classList.contains('stagger-container')) {
        // Include the scope element itself if it's a stagger container
        this.staggerManager.updateStaggerContainer(scope);
        stats.staggerContainersUpdated++;
      }
      
      staggerContainers.forEach(container => {
        this.staggerManager.updateStaggerContainer(container);
        stats.staggerContainersUpdated++;
      });
      
      this._log(`Updated ${stats.staggerContainersUpdated} stagger containers`);
    }
    
    this._log('Refresh complete:', stats);
    
    return stats;
  }
  
  /**
   * Register multiple elements at once
   * Convenience method for bulk registration
   * @param {HTMLElement[]|NodeList} elements - Array or NodeList of elements to register
   * @returns {Object} Statistics about the registration
   */
  registerElements(elements) {
    const stats = {
      total: elements.length,
      registered: 0,
      failed: 0
    };
    
    this._log(`Registering ${elements.length} elements...`);
    
    Array.from(elements).forEach(element => {
      if (this.registerElement(element)) {
        stats.registered++;
      } else {
        stats.failed++;
      }
    });
    
    this._log('Bulk registration complete:', stats);
    
    return stats;
  }
  
  /**
   * Unregister multiple elements at once
   * Convenience method for bulk cleanup
   * @param {HTMLElement[]|NodeList} elements - Array or NodeList of elements to unregister
   * @param {boolean} removeClasses - Whether to remove animation classes
   * @returns {Object} Statistics about the unregistration
   */
  unregisterElements(elements, removeClasses = false) {
    const stats = {
      total: elements.length,
      unregistered: 0,
      notFound: 0
    };
    
    this._log(`Unregistering ${elements.length} elements...`);
    
    Array.from(elements).forEach(element => {
      if (this.unregisterElement(element, removeClasses)) {
        stats.unregistered++;
      } else {
        stats.notFound++;
      }
    });
    
    this._log('Bulk unregistration complete:', stats);
    
    return stats;
  }
  
  /**
   * Check if an element is registered
   * @param {HTMLElement} element - The element to check
   * @returns {boolean} True if the element is registered
   */
  isElementRegistered(element) {
    return this.elements.has(element);
  }
  
  /**
   * Get the state of a registered element
   * @param {HTMLElement} element - The element to query
   * @returns {string|null} The element's animation state or null if not registered
   */
  getElementState(element) {
    if (!this.elements.has(element)) {
      return null;
    }
    
    return this.elements.get(element).state;
  }
  
  /**
   * Get statistics about the animation system
   * @returns {Object} System statistics
   */
  getStats() {
    const states = {
      initial: 0,
      active: 0,
      complete: 0,
      paused: 0,
      cancelled: 0
    };
    
    this.elements.forEach(elementData => {
      if (states.hasOwnProperty(elementData.state)) {
        states[elementData.state]++;
      }
    });
    
    return {
      totalElements: this.elements.size,
      observers: this.observers.size,
      isPaused: this.isPaused,
      isInitialized: this.isInitialized,
      mutationObserverActive: this.mutationObserver !== null,
      states
    };
  }
  
  /**
   * Get browser compatibility information
   * @returns {Object} Browser and feature support information
   */
  getBrowserInfo() {
    return {
      browser: this.browserCompat.browser,
      features: this.browserCompat.features,
      prefixes: this.browserCompat.prefixes,
      optimizations: {
        animation: this.browserCompat.getAnimationOptimizations(),
        scroll: this.browserCompat.getScrollOptimizations()
      }
    };
  }
  
  /**
   * Destroy the animation system and cleanup
   */
  destroy() {
    this._log('Destroying ScrollAnimationController...');
    
    // Disconnect all observers
    this.elements.forEach((elementData) => {
      if (elementData.observer) {
        elementData.observer.unobserve(elementData.element);
      }
    });
    
    // Clear observers map
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
    
    // Disconnect mutation observer
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    
    // Destroy stagger manager
    if (this.staggerManager) {
      this.staggerManager.destroy();
      this.staggerManager = null;
    }
    
    // Clear elements
    this.elements.clear();
    
    // Clear event listeners
    Object.keys(this.eventListeners).forEach(event => {
      this.eventListeners[event] = [];
    });
    
    this.isInitialized = false;
    this._log('ScrollAnimationController destroyed');
  }
  
  /**
   * Add event listener
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  on(event, callback) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].push(callback);
    }
  }
  
  /**
   * Remove event listener
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  off(event, callback) {
    if (this.eventListeners[event]) {
      this.eventListeners[event] = this.eventListeners[event].filter(
        cb => cb !== callback
      );
    }
  }
  
  // ==================== Private Methods ====================
  
  /**
   * Attach IntersectionObserver to an element
   * @private
   */
  _attachObserver(element) {
    // Create observer if it doesn't exist
    const observerKey = `${this.options.rootMargin}-${this.options.threshold}`;
    
    if (!this.observers.has(observerKey)) {
      const observer = new IntersectionObserver(
        (entries) => this._handleIntersection(entries),
        {
          rootMargin: this.options.rootMargin,
          threshold: this.options.threshold
        }
      );
      
      this.observers.set(observerKey, observer);
    }
    
    const observer = this.observers.get(observerKey);
    
    // Store observer reference
    const elementData = this.elements.get(element);
    if (elementData) {
      elementData.observer = observer;
    }
    
    // Start observing
    observer.observe(element);
  }
  
  /**
   * Handle IntersectionObserver callback
   * @private
   */
  _handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.triggerAnimation(entry.target);
      }
    });
  }
  
  /**
   * Complete animation for an element
   * @private
   */
  _completeAnimation(element) {
    if (!this.elements.has(element)) {
      return;
    }
    
    const elementData = this.elements.get(element);
    
    // Use AnimationManager to complete animation
    this.animationManager.completeAnimation(element);
    
    // Update local state
    elementData.state = 'complete';
    
    // Unobserve element (animation only happens once)
    if (elementData.observer) {
      elementData.observer.unobserve(element);
    }
    
    // Emit event
    this._emit('animationComplete', { element, config: elementData.config });
    
    this._log('Animation completed for element:', element);
  }
  
  /**
   * Setup MutationObserver for dynamic content
   * Observes DOM changes and automatically registers/unregisters animated elements
   * @private
   */
  _setupMutationObserver() {
    if (!('MutationObserver' in window)) {
      this._log('MutationObserver not supported, dynamic content detection disabled');
      return;
    }
    
    this.mutationObserver = new MutationObserver((mutations) => {
      let hasChanges = false;
      
      mutations.forEach(mutation => {
        // Handle added nodes
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            hasChanges = true;
            
            // Check if the node itself has data-animate
            if (node.hasAttribute && node.hasAttribute('data-animate')) {
              this._log('Dynamic element detected:', node);
              this.registerElement(node);
            }
            
            // Check for child elements with data-animate
            if (node.querySelectorAll) {
              const animatedChildren = node.querySelectorAll('[data-animate]');
              if (animatedChildren.length > 0) {
                this._log(`Found ${animatedChildren.length} animated children in dynamic content`);
                animatedChildren.forEach(child => this.registerElement(child));
              }
            }
            
            // Check if node is a stagger container
            if (this.staggerManager && node.classList && node.classList.contains('stagger-container')) {
              this._log('Dynamic stagger container detected:', node);
              this.staggerManager.updateStaggerContainer(node);
            }
            
            // Check for stagger containers in children
            if (this.staggerManager && node.querySelectorAll) {
              const staggerContainers = node.querySelectorAll('.stagger-container');
              if (staggerContainers.length > 0) {
                this._log(`Found ${staggerContainers.length} stagger containers in dynamic content`);
                staggerContainers.forEach(container => {
                  this.staggerManager.updateStaggerContainer(container);
                });
              }
            }
          }
        });
        
        // Handle removed nodes
        mutation.removedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Unregister the node itself if it was registered
            if (this.elements.has(node)) {
              this._log('Removing dynamic element:', node);
              this.unregisterElement(node);
              hasChanges = true;
            }
            
            // Unregister any registered children
            if (node.querySelectorAll) {
              const registeredChildren = Array.from(this.elements.keys()).filter(
                element => node.contains(element)
              );
              
              if (registeredChildren.length > 0) {
                this._log(`Cleaning up ${registeredChildren.length} child elements`);
                registeredChildren.forEach(child => this.unregisterElement(child));
                hasChanges = true;
              }
            }
          }
        });
        
        // Handle attribute changes on data-animate
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-animate') {
          const element = mutation.target;
          
          if (element.hasAttribute('data-animate')) {
            // Re-register element with new configuration
            if (this.elements.has(element)) {
              this._log('Animation attribute changed, re-registering:', element);
              this.unregisterElement(element);
            }
            this.registerElement(element);
            hasChanges = true;
          } else {
            // data-animate attribute was removed
            if (this.elements.has(element)) {
              this._log('Animation attribute removed, unregistering:', element);
              this.unregisterElement(element);
              hasChanges = true;
            }
          }
        }
      });
      
      if (hasChanges) {
        this._log('DOM mutations processed, animation system updated');
      }
    });
    
    // Start observing with comprehensive options
    this.mutationObserver.observe(document.body, {
      childList: true,      // Watch for added/removed nodes
      subtree: true,        // Watch entire subtree
      attributes: true,     // Watch for attribute changes
      attributeFilter: ['data-animate', 'data-animation-delay', 'data-animation-duration', 'data-animation-easing'] // Only watch animation-related attributes
    });
    
    this._log('MutationObserver setup complete - watching for dynamic content changes');
  }
  
  /**
   * Setup keyboard focus enhancement
   * @private
   */
  _setupKeyboardFocus() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });
    
    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });
    
    this._log('Keyboard focus enhancement setup complete');
  }
  
  /**
   * Emit an event
   * @private
   */
  _emit(event, data) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          this._log('Error in event callback:', error);
        }
      });
    }
  }
  
  /**
   * Handle errors
   * @private
   */
  _handleError(error, type, element = null) {
    if (this.options.debug) {
      console.error(`[ScrollAnimation] ${type}:`, error);
    }
    
    // Graceful degradation
    switch (type) {
      case 'OBSERVER_NOT_SUPPORTED':
        this._fallbackToImmediateDisplay();
        break;
        
      case 'ELEMENT_REGISTRATION_ERROR':
      case 'ANIMATION_TRIGGER_ERROR':
        if (element) {
          this._showContentImmediately(element);
        }
        break;
        
      default:
        // Log and continue
        break;
    }
    
    // Emit error event
    this._emit('error', { error, type, element });
  }
  
  /**
   * Fallback to immediate display when IntersectionObserver is not supported
   * @private
   */
  _fallbackToImmediateDisplay() {
    this._log('Falling back to immediate display mode');
    
    const elements = document.querySelectorAll('[data-animate]');
    
    // Use centralized fallback system
    this.fallbacks.applyIntersectionObserverFallback(elements);
  }
  
  /**
   * Show content immediately without animation
   * @private
   */
  _showContentImmediately(element) {
    element.classList.remove('animate-initial', 'animate-active');
    element.classList.add('animate-complete');
    element.style.opacity = '1';
    element.style.transform = 'none';
  }
  
  /**
   * Handle device type change
   * @private
   */
  _handleDeviceTypeChange(data) {
    this._log('Device type changed:', data);
    
    const { previousType, currentType, config } = data;
    this.currentDeviceType = currentType;
    
    // Update options with new device config
    this.options = {
      ...this.options,
      ...config
    };
    
    // Update CSS custom properties for device-specific settings
    this._applyDeviceStyles();
    
    // Emit device type change event
    this._emit('deviceTypeChange', {
      previousType,
      currentType,
      config: this.options
    });
    
    this._log('Animation settings updated for device type:', currentType);
  }
  
  /**
   * Apply device-specific styles to CSS custom properties
   * @private
   */
  _applyDeviceStyles() {
    const root = document.documentElement;
    
    // Apply device-specific animation settings
    root.style.setProperty('--scroll-animation-duration', `${this.options.animationDuration}ms`);
    root.style.setProperty('--animation-distance-medium', `${this.options.animationDistance}px`);
    root.style.setProperty('--stagger-delay-base', `${this.options.staggerDelay}ms`);
    
    // Apply device class to body for CSS targeting
    document.body.classList.remove('device-mobile', 'device-tablet', 'device-desktop');
    document.body.classList.add(`device-${this.currentDeviceType}`);
    
    this._log('Device-specific styles applied');
  }
  
  /**
   * Get current device type
   * @returns {string} Current device type
   */
  getDeviceType() {
    return this.currentDeviceType;
  }
  
  /**
   * Get device detector instance
   * @returns {DeviceDetector} Device detector instance
   */
  getDeviceDetector() {
    return this.deviceDetector;
  }
  
  /**
   * Get device-specific configuration
   * @returns {Object} Device configuration
   */
  getDeviceConfig() {
    return this.deviceDetector.getDeviceConfig();
  }

  /**
   * Log message in debug mode
   * @private
   */
  _log(...args) {
    if (this.options.debug) {
      console.log('[ScrollAnimation]', ...args);
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ScrollAnimationController;
}
