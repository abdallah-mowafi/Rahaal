/**
 * AccessibilityManager
 * Manages accessibility features for scroll animations including reduced motion,
 * keyboard navigation, and high contrast mode support.
 */
class AccessibilityManager {
  constructor(controller) {
    this.controller = controller;
    this.reducedMotionEnabled = false;
    this.highContrastEnabled = false;
    this.focusedElements = new Set();
    
    // Media queries
    this.reducedMotionQuery = null;
    this.highContrastQuery = null;
    
    // Callbacks
    this.callbacks = {
      onReducedMotionChange: [],
      onHighContrastChange: []
    };
    
    // Error tracking
    this.errorCount = 0;
    this.lastError = null;
    
    this.init();
  }
  
  /**
   * Handle errors with graceful degradation
   * @private
   * @param {Error} error - The error object
   * @param {string} context - Context where error occurred
   * @param {HTMLElement} element - Related element (optional)
   */
  _handleError(error, context, element = null) {
    this.errorCount++;
    this.lastError = { error, context, element, timestamp: Date.now() };
    
    // Log in debug mode
    if (this.controller.options.debug) {
      console.error(`[AccessibilityManager] ${context}:`, error, element);
    }
    
    // Emit error event through controller
    if (this.controller._emit) {
      this.controller._emit('error', {
        source: 'AccessibilityManager',
        type: context,
        error: error.message || error,
        element
      });
    }
    
    // Graceful degradation based on context
    switch (context) {
      case 'REDUCED_MOTION_SETUP_ERROR':
        // Assume reduced motion is enabled for safety
        this.reducedMotionEnabled = true;
        this.disableAllAnimations();
        break;
        
      case 'HIGH_CONTRAST_SETUP_ERROR':
        // Continue without high contrast detection
        break;
        
      case 'KEYBOARD_NAV_ERROR':
        // Continue without enhanced keyboard navigation
        break;
        
      case 'DISABLE_ANIMATIONS_ERROR':
        // Try to at least show content immediately
        try {
          this.displayContentImmediately();
        } catch (fallbackError) {
          this._log('Failed to display content immediately:', fallbackError);
        }
        break;
        
      default:
        // Log and continue
        break;
    }
  }
  
  /**
   * Log debug messages
   * @private
   */
  _log(...args) {
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager]', ...args);
    }
  }
  
  /**
   * Initialize accessibility features
   */
  init() {
    try {
      this.setupReducedMotionDetection();
      this.setupHighContrastDetection();
      this.setupKeyboardNavigation();
      this.applyAccessibilitySettings();
      this._log('AccessibilityManager initialized successfully');
    } catch (error) {
      this._handleError(error, 'INIT_ERROR');
    }
  }
  
  // ============================================================================
  // Reduced Motion Detection (Subtask 5.1)
  // ============================================================================
  
  /**
   * Set up reduced motion preference detection
   */
  setupReducedMotionDetection() {
    try {
      // Check if matchMedia is supported
      if (!window.matchMedia) {
        this._log('matchMedia not supported, assuming reduced motion for safety');
        this.reducedMotionEnabled = true;
        return;
      }
      
      // Create media query for reduced motion
      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      
      // Set initial state
      this.reducedMotionEnabled = this.reducedMotionQuery.matches;
      
      // Listen for changes
      const handleReducedMotionChange = (e) => {
        try {
          this.reducedMotionEnabled = e.matches;
          this.onReducedMotionChange(e.matches);
        } catch (error) {
          this._handleError(error, 'REDUCED_MOTION_CHANGE_ERROR');
        }
      };
      
      // Use addEventListener if available, otherwise use deprecated addListener
      if (this.reducedMotionQuery.addEventListener) {
        this.reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
      } else if (this.reducedMotionQuery.addListener) {
        this.reducedMotionQuery.addListener(handleReducedMotionChange);
      }
      
      this._log('Reduced motion detection initialized:', this.reducedMotionEnabled);
    } catch (error) {
      this._handleError(error, 'REDUCED_MOTION_SETUP_ERROR');
    }
  }
  
  /**
   * Check if user prefers reduced motion
   * @returns {boolean} True if reduced motion is preferred
   */
  prefersReducedMotion() {
    return this.reducedMotionEnabled;
  }
  
  /**
   * Handle reduced motion preference changes
   * @param {boolean} enabled - Whether reduced motion is enabled
   */
  onReducedMotionChange(enabled) {
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager] Reduced motion changed:', enabled);
    }
    
    if (enabled) {
      this.disableAllAnimations();
    } else {
      this.enableAnimations();
    }
    
    // Trigger callbacks
    this.callbacks.onReducedMotionChange.forEach(callback => callback(enabled));
  }
  
  // ============================================================================
  // Animation Disabling for Reduced Motion (Subtask 5.2)
  // ============================================================================
  
  /**
   * Disable all scroll animations
   */
  disableAllAnimations() {
    try {
      this._log('Disabling all animations');
      
      // Add reduced motion class to body
      if (document.body && document.body.classList) {
        document.body.classList.add('reduced-motion');
      }
      
      // Display all content immediately
      this.displayContentImmediately();
      
      // Apply CSS overrides
      this.applyReducedMotionStyles();
      
      // Pause the controller
      if (this.controller.pauseAnimations) {
        this.controller.pauseAnimations();
      }
    } catch (error) {
      this._handleError(error, 'DISABLE_ANIMATIONS_ERROR');
    }
  }
  
  /**
   * Enable animations (when reduced motion is turned off)
   */
  enableAnimations() {
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager] Enabling animations');
    }
    
    // Remove reduced motion class
    document.body.classList.remove('reduced-motion');
    
    // Remove CSS overrides
    this.removeReducedMotionStyles();
    
    // Resume the controller
    if (this.controller.resumeAnimations) {
      this.controller.resumeAnimations();
    }
  }
  
  /**
   * Display all animated content immediately without delays
   */
  displayContentImmediately() {
    try {
      // Find all elements with data-animate attribute
      const animatedElements = document.querySelectorAll('[data-animate]');
      
      animatedElements.forEach(element => {
        try {
          // Remove animation classes
          if (element.classList) {
            element.classList.remove('animate-initial', 'animate-active');
            element.classList.add('animate-complete');
          }
          
          // Reset opacity and transform
          if (element.style) {
            element.style.opacity = '1';
            element.style.transform = 'none';
            element.style.transition = 'none';
            
            // Remove animation delays
            element.style.animationDelay = '0s';
            element.style.transitionDelay = '0s';
          }
        } catch (error) {
          this._log('Error displaying element immediately:', error, element);
        }
      });
      
      this._log(`Displayed ${animatedElements.length} elements immediately`);
    } catch (error) {
      this._handleError(error, 'DISPLAY_CONTENT_ERROR');
    }
  }
  
  /**
   * Apply CSS overrides for reduced motion
   */
  applyReducedMotionStyles() {
    // Check if style element already exists
    let styleElement = document.getElementById('reduced-motion-styles');
    
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'reduced-motion-styles';
      styleElement.textContent = `
        .reduced-motion * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
        
        .reduced-motion [data-animate] {
          opacity: 1 !important;
          transform: none !important;
        }
        
        .reduced-motion .stagger-container > * {
          animation-delay: 0s !important;
          transition-delay: 0s !important;
        }
      `;
      document.head.appendChild(styleElement);
    }
  }
  
  /**
   * Remove CSS overrides for reduced motion
   */
  removeReducedMotionStyles() {
    const styleElement = document.getElementById('reduced-motion-styles');
    if (styleElement) {
      styleElement.remove();
    }
  }
  
  // ============================================================================
  // Keyboard Navigation Support (Subtask 5.3)
  // ============================================================================
  
  /**
   * Set up keyboard navigation support
   */
  setupKeyboardNavigation() {
    try {
      // Add focus event listeners to animated elements
      document.addEventListener('focusin', this.handleFocusIn.bind(this), true);
      document.addEventListener('focusout', this.handleFocusOut.bind(this), true);
      
      // Add enhanced focus styles
      this.addFocusStyles();
      
      this._log('Keyboard navigation initialized');
    } catch (error) {
      this._handleError(error, 'KEYBOARD_NAV_ERROR');
    }
  }
  
  /**
   * Handle focus in event
   * @param {FocusEvent} event - Focus event
   */
  handleFocusIn(event) {
    try {
      const element = event.target;
      
      if (!element || !element.hasAttribute) {
        return;
      }
      
      // Check if element has animation
      if (element.hasAttribute('data-animate')) {
        this.focusedElements.add(element);
        
        // Add enhanced focus indicator
        if (element.classList) {
          element.classList.add('keyboard-focused');
        }
        
        // Skip animation if element is being focused
        if (element.classList && element.classList.contains('animate-initial')) {
          this.skipAnimationForFocus(element);
        }
        
        // Ensure element is visible during animation
        this.ensureElementAccessible(element);
      }
    } catch (error) {
      this._handleError(error, 'FOCUS_IN_ERROR', event.target);
    }
  }
  
  /**
   * Handle focus out event
   * @param {FocusEvent} event - Focus event
   */
  handleFocusOut(event) {
    const element = event.target;
    
    if (this.focusedElements.has(element)) {
      this.focusedElements.delete(element);
      element.classList.remove('keyboard-focused');
    }
  }
  
  /**
   * Skip animation when element receives keyboard focus
   * @param {HTMLElement} element - Element to skip animation for
   */
  skipAnimationForFocus(element) {
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager] Skipping animation for focused element:', element);
    }
    
    // Complete animation immediately
    element.classList.remove('animate-initial', 'animate-active');
    element.classList.add('animate-complete');
    
    // Reset styles
    element.style.opacity = '1';
    element.style.transform = 'none';
  }
  
  /**
   * Ensure animated element remains keyboard accessible
   * @param {HTMLElement} element - Element to ensure accessibility for
   */
  ensureElementAccessible(element) {
    // Ensure element is not hidden or transparent
    const computedStyle = window.getComputedStyle(element);
    
    if (parseFloat(computedStyle.opacity) < 0.1) {
      element.style.opacity = '1';
    }
    
    // Ensure element is in viewport
    element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  
  /**
   * Add enhanced focus indicator styles
   */
  addFocusStyles() {
    let styleElement = document.getElementById('keyboard-focus-styles');
    
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'keyboard-focus-styles';
      styleElement.textContent = `
        .keyboard-focused {
          outline: 3px solid #4A90E2 !important;
          outline-offset: 2px !important;
          position: relative;
          z-index: 1000;
        }
        
        .keyboard-focused::after {
          content: '';
          position: absolute;
          inset: -4px;
          border: 2px solid rgba(74, 144, 226, 0.3);
          border-radius: inherit;
          pointer-events: none;
        }
        
        /* Ensure focus is visible during animations */
        [data-animate].keyboard-focused {
          opacity: 1 !important;
        }
        
        /* High contrast focus indicators */
        @media (prefers-contrast: high) {
          .keyboard-focused {
            outline: 4px solid currentColor !important;
            outline-offset: 4px !important;
          }
        }
      `;
      document.head.appendChild(styleElement);
    }
  }
  
  // ============================================================================
  // High Contrast Mode Support (Subtask 5.4)
  // ============================================================================
  
  /**
   * Set up high contrast mode detection
   */
  setupHighContrastDetection() {
    try {
      // Check if matchMedia is supported
      if (!window.matchMedia) {
        this._log('matchMedia not supported for high contrast detection');
        return;
      }
      
      // Create media query for high contrast
      this.highContrastQuery = window.matchMedia('(prefers-contrast: high)');
      
      // Set initial state
      this.highContrastEnabled = this.highContrastQuery.matches;
      
      // Listen for changes
      const handleHighContrastChange = (e) => {
        try {
          this.highContrastEnabled = e.matches;
          this.onHighContrastChange(e.matches);
        } catch (error) {
          this._handleError(error, 'HIGH_CONTRAST_CHANGE_ERROR');
        }
      };
      
      // Use addEventListener if available, otherwise use deprecated addListener
      if (this.highContrastQuery.addEventListener) {
        this.highContrastQuery.addEventListener('change', handleHighContrastChange);
      } else if (this.highContrastQuery.addListener) {
        this.highContrastQuery.addListener(handleHighContrastChange);
      }
      
      this._log('High contrast detection initialized:', this.highContrastEnabled);
    } catch (error) {
      this._handleError(error, 'HIGH_CONTRAST_SETUP_ERROR');
    }
  }
  
  /**
   * Check if user prefers high contrast
   * @returns {boolean} True if high contrast is preferred
   */
  prefersHighContrast() {
    return this.highContrastEnabled;
  }
  
  /**
   * Handle high contrast preference changes
   * @param {boolean} enabled - Whether high contrast is enabled
   */
  onHighContrastChange(enabled) {
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager] High contrast changed:', enabled);
    }
    
    if (enabled) {
      this.applyHighContrastStyles();
    } else {
      this.removeHighContrastStyles();
    }
    
    // Trigger callbacks
    this.callbacks.onHighContrastChange.forEach(callback => callback(enabled));
  }
  
  /**
   * Apply high contrast mode styles
   */
  applyHighContrastStyles() {
    // Add high contrast class to body
    document.body.classList.add('high-contrast');
    
    // Create style overrides
    let styleElement = document.getElementById('high-contrast-styles');
    
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'high-contrast-styles';
      styleElement.textContent = `
        /* Remove glass morphism effects */
        .high-contrast .glass-card,
        .high-contrast .glass-overlay,
        .high-contrast [class*="glass-"] {
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          background: var(--bg-solid, #ffffff) !important;
          border: 2px solid currentColor !important;
        }
        
        /* Use solid backgrounds */
        .high-contrast [data-animate] {
          background: var(--bg-solid, #ffffff) !important;
        }
        
        /* Ensure sufficient contrast */
        .high-contrast * {
          text-shadow: none !important;
          box-shadow: none !important;
        }
        
        /* Remove transparency */
        .high-contrast [style*="opacity"] {
          opacity: 1 !important;
        }
        
        /* Solid borders */
        .high-contrast * {
          border-color: currentColor !important;
        }
        
        /* Remove blur effects */
        .high-contrast * {
          filter: none !important;
        }
        
        /* Dark mode high contrast */
        @media (prefers-color-scheme: dark) {
          .high-contrast {
            --bg-solid: #000000;
            --text-color: #ffffff;
          }
        }
        
        /* Light mode high contrast */
        @media (prefers-color-scheme: light) {
          .high-contrast {
            --bg-solid: #ffffff;
            --text-color: #000000;
          }
        }
      `;
      document.head.appendChild(styleElement);
    }
    
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager] High contrast styles applied');
    }
  }
  
  /**
   * Remove high contrast mode styles
   */
  removeHighContrastStyles() {
    document.body.classList.remove('high-contrast');
    
    const styleElement = document.getElementById('high-contrast-styles');
    if (styleElement) {
      styleElement.remove();
    }
    
    if (this.controller.options.debug) {
      console.log('[AccessibilityManager] High contrast styles removed');
    }
  }
  
  // ============================================================================
  // Public API
  // ============================================================================
  
  /**
   * Apply all accessibility settings
   */
  applyAccessibilitySettings() {
    if (this.prefersReducedMotion()) {
      this.disableAllAnimations();
    }
    
    if (this.prefersHighContrast()) {
      this.applyHighContrastStyles();
    }
  }
  
  /**
   * Register callback for reduced motion changes
   * @param {Function} callback - Callback function
   */
  onReducedMotionChangeCallback(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onReducedMotionChange.push(callback);
    }
  }
  
  /**
   * Register callback for high contrast changes
   * @param {Function} callback - Callback function
   */
  onHighContrastChangeCallback(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onHighContrastChange.push(callback);
    }
  }
  
  /**
   * Get accessibility status
   * @returns {Object} Current accessibility settings
   */
  getStatus() {
    return {
      reducedMotion: this.reducedMotionEnabled,
      highContrast: this.highContrastEnabled,
      focusedElements: this.focusedElements.size
    };
  }
  
  /**
   * Clean up and remove event listeners
   */
  destroy() {
    try {
      // Remove media query listeners
      if (this.reducedMotionQuery) {
        try {
          if (this.reducedMotionQuery.removeEventListener) {
            this.reducedMotionQuery.removeEventListener('change', this.onReducedMotionChange);
          } else if (this.reducedMotionQuery.removeListener) {
            this.reducedMotionQuery.removeListener(this.onReducedMotionChange);
          }
        } catch (error) {
          this._log('Error removing reduced motion listener:', error);
        }
      }
      
      if (this.highContrastQuery) {
        try {
          if (this.highContrastQuery.removeEventListener) {
            this.highContrastQuery.removeEventListener('change', this.onHighContrastChange);
          } else if (this.highContrastQuery.removeListener) {
            this.highContrastQuery.removeListener(this.onHighContrastChange);
          }
        } catch (error) {
          this._log('Error removing high contrast listener:', error);
        }
      }
      
      // Remove focus listeners
      try {
        document.removeEventListener('focusin', this.handleFocusIn, true);
        document.removeEventListener('focusout', this.handleFocusOut, true);
      } catch (error) {
        this._log('Error removing focus listeners:', error);
      }
      
      // Remove style elements
      this.removeReducedMotionStyles();
      this.removeHighContrastStyles();
      
      const focusStyles = document.getElementById('keyboard-focus-styles');
      if (focusStyles) {
        focusStyles.remove();
      }
      
      // Clear callbacks
      this.callbacks.onReducedMotionChange = [];
      this.callbacks.onHighContrastChange = [];
      
      this._log('Destroyed');
    } catch (error) {
      this._handleError(error, 'DESTROY_ERROR');
    }
  }
  
  /**
   * Get error statistics
   * @returns {Object} Error statistics
   */
  getErrorStats() {
    return {
      errorCount: this.errorCount,
      lastError: this.lastError
    };
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AccessibilityManager;
}
