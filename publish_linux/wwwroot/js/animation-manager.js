/**
 * AnimationManager
 * Manages individual element animations and state transitions
 * Handles CSS class application, timing configuration, and animation lifecycle
 */
class AnimationManager {
  constructor(controller) {
    this.controller = controller;
    
    // Animation states
    this.STATES = {
      INITIAL: 'initial',
      ACTIVE: 'active',
      COMPLETE: 'complete',
      PAUSED: 'paused',
      CANCELLED: 'cancelled'
    };
    
    // Supported animation types (from scroll-animations.css)
    this.SUPPORTED_ANIMATIONS = [
      // Fade animations
      'fade', 'fade-up', 'fade-down', 'fade-left', 'fade-right',
      // Slide animations
      'slide-up', 'slide-down', 'slide-left', 'slide-right',
      // Scale animations
      'scale-up', 'scale-down',
      // Rotation animations
      'rotate-in',
      // Glass morphism animations
      'glass-card', 'glass-overlay', 'glass-glow',
      // Progressive animations
      'progressive-fade-up', 'progressive-slide-rotate', 'progressive-scale-glow',
      'service-card', 'advantage-item', 'gallery-item',
      // Text animations
      'text-cascade', 'heading-reveal'
    ];
    
    // Element state tracking
    this.elementStates = new WeakMap();
    
    // Animation callbacks storage
    this.callbacks = new WeakMap();
    
    this._log('AnimationManager initialized');
  }
  
  /**
   * Start animation for an element
   * @param {HTMLElement} element - The element to animate
   * @param {Object} config - Animation configuration
   * @returns {boolean} Success status
   */
  startAnimation(element, config) {
    if (!element || !(element instanceof HTMLElement)) {
      this._log('Invalid element provided to startAnimation');
      return false;
    }
    
    try {
      const currentState = this.getAnimationState(element);
      
      // Validate state transition
      if (currentState === this.STATES.ACTIVE || currentState === this.STATES.COMPLETE) {
        this._log('Animation already active or complete, skipping', element);
        return false;
      }
      
      // Transition to active state
      this.setAnimationState(element, this.STATES.ACTIVE);
      
      // Apply animation classes
      this.applyAnimationClasses(element, config.animationType);
      
      // Apply custom timing
      this.applyCustomTiming(element, config.duration, config.delay, config.easing);
      
      // Execute onStart callback
      this._executeCallback(element, 'onStart', { element, config });
      
      // Listen for animation end
      const handleAnimationEnd = (e) => {
        // Only handle events from the target element
        if (e.target === element) {
          this.completeAnimation(element);
          element.removeEventListener('animationend', handleAnimationEnd);
          element.removeEventListener('animationcancel', handleAnimationCancel);
        }
      };
      
      const handleAnimationCancel = (e) => {
        if (e.target === element) {
          this.cancelAnimation(element);
          element.removeEventListener('animationend', handleAnimationEnd);
          element.removeEventListener('animationcancel', handleAnimationCancel);
        }
      };
      
      element.addEventListener('animationend', handleAnimationEnd);
      element.addEventListener('animationcancel', handleAnimationCancel);
      
      this._log('Animation started for element:', element, config);
      return true;
    } catch (error) {
      this._handleError(error, 'START_ANIMATION_ERROR', element);
      return false;
    }
  }
  
  /**
   * Complete animation for an element
   * @param {HTMLElement} element - The element to complete
   */
  completeAnimation(element) {
    if (!element) return;
    
    try {
      const currentState = this.getAnimationState(element);
      
      // Only complete if currently active
      if (currentState !== this.STATES.ACTIVE) {
        return;
      }
      
      // Transition to complete state
      this.setAnimationState(element, this.STATES.COMPLETE);
      
      // Add complete class
      element.classList.add('animate-complete');
      
      // Execute onComplete callback
      this._executeCallback(element, 'onComplete', { element });
      
      // Cleanup: remove animation-specific inline styles after a delay
      setTimeout(() => {
        this._cleanupAnimationStyles(element);
      }, 100);
      
      this._log('Animation completed for element:', element);
    } catch (error) {
      this._handleError(error, 'COMPLETE_ANIMATION_ERROR', element);
    }
  }
  
  /**
   * Cancel animation for an element
   * @param {HTMLElement} element - The element to cancel
   */
  cancelAnimation(element) {
    if (!element) return;
    
    try {
      const currentState = this.getAnimationState(element);
      
      // Only cancel if currently active
      if (currentState !== this.STATES.ACTIVE) {
        return;
      }
      
      // Transition to cancelled state
      this.setAnimationState(element, this.STATES.CANCELLED);
      
      // Remove animation classes
      this.removeAnimationClasses(element);
      
      // Execute onCancel callback
      this._executeCallback(element, 'onCancel', { element });
      
      // Cleanup styles
      this._cleanupAnimationStyles(element);
      
      this._log('Animation cancelled for element:', element);
    } catch (error) {
      this._handleError(error, 'CANCEL_ANIMATION_ERROR', element);
    }
  }
  
  /**
   * Get animation state for an element
   * @param {HTMLElement} element - The element to query
   * @returns {string} Current animation state
   */
  getAnimationState(element) {
    return this.elementStates.get(element) || this.STATES.INITIAL;
  }
  
  /**
   * Set animation state for an element
   * @param {HTMLElement} element - The element to update
   * @param {string} state - New state
   */
  setAnimationState(element, state) {
    if (!Object.values(this.STATES).includes(state)) {
      this._log('Invalid state provided:', state);
      return;
    }
    
    this.elementStates.set(element, state);
    this._log('State updated for element:', element, state);
  }
  
  /**
   * Apply animation CSS classes to an element
   * @param {HTMLElement} element - The element to apply classes to
   * @param {string} animationType - Type of animation
   */
  applyAnimationClasses(element, animationType) {
    if (!element) return;
    
    try {
      // Validate animation type
      const validatedType = this._validateAnimationType(animationType);
      
      // Remove initial class
      element.classList.remove('animate-initial');
      
      // Add active class
      element.classList.add('animate-active');
      
      // Add animation type class
      if (validatedType) {
        element.classList.add(`animate-${validatedType}`);
      }
      
      this._log('Animation classes applied:', element, validatedType);
    } catch (error) {
      this._handleError(error, 'APPLY_CLASSES_ERROR', element);
    }
  }
  
  /**
   * Remove animation CSS classes from an element
   * @param {HTMLElement} element - The element to remove classes from
   */
  removeAnimationClasses(element) {
    if (!element) return;
    
    try {
      // Remove state classes
      element.classList.remove('animate-initial', 'animate-active');
      
      // Remove all animation type classes
      this.SUPPORTED_ANIMATIONS.forEach(type => {
        element.classList.remove(`animate-${type}`);
      });
      
      this._log('Animation classes removed:', element);
    } catch (error) {
      this._handleError(error, 'REMOVE_CLASSES_ERROR', element);
    }
  }
  
  /**
   * Parse element configuration from data attributes
   * @param {HTMLElement} element - The element to parse
   * @returns {Object} Parsed configuration
   */
  parseElementConfig(element) {
    if (!element) {
      return this._getDefaultConfig();
    }
    
    try {
      // Get animation type
      const animationType = element.getAttribute('data-animate') || 'fade-up';
      
      // Get custom duration (in milliseconds)
      const durationAttr = element.getAttribute('data-animation-duration');
      const duration = durationAttr ? parseInt(durationAttr, 10) : this.controller.options.defaultDuration;
      
      // Get custom delay (in milliseconds)
      const delayAttr = element.getAttribute('data-animation-delay');
      const delay = delayAttr ? parseInt(delayAttr, 10) : 0;
      
      // Get custom easing
      const easing = element.getAttribute('data-animation-easing') || this.controller.options.defaultEasing;
      
      // Validate animation type
      const validatedType = this._validateAnimationType(animationType);
      
      // Apply defaults for invalid values
      const config = {
        animationType: validatedType,
        duration: isNaN(duration) || duration <= 0 ? this.controller.options.defaultDuration : duration,
        delay: isNaN(delay) || delay < 0 ? 0 : delay,
        easing: easing || this.controller.options.defaultEasing,
        staggerIndex: null,
        staggerDelay: 0
      };
      
      this._log('Element config parsed:', element, config);
      return config;
    } catch (error) {
      this._handleError(error, 'PARSE_CONFIG_ERROR', element);
      return this._getDefaultConfig();
    }
  }
  
  /**
   * Apply custom timing to an element
   * @param {HTMLElement} element - The element to apply timing to
   * @param {number} duration - Animation duration in milliseconds
   * @param {number} delay - Animation delay in milliseconds
   * @param {string} easing - Animation easing function
   */
  applyCustomTiming(element, duration, delay, easing) {
    if (!element) return;
    
    try {
      // Apply duration
      if (duration && duration > 0) {
        element.style.animationDuration = `${duration}ms`;
      }
      
      // Apply delay
      if (delay && delay >= 0) {
        element.style.animationDelay = `${delay}ms`;
      }
      
      // Apply easing
      if (easing) {
        element.style.animationTimingFunction = easing;
      }
      
      this._log('Custom timing applied:', element, { duration, delay, easing });
    } catch (error) {
      this._handleError(error, 'APPLY_TIMING_ERROR', element);
    }
  }
  
  /**
   * Register callbacks for an element
   * @param {HTMLElement} element - The element to register callbacks for
   * @param {Object} callbacks - Callback functions { onStart, onComplete, onCancel }
   */
  registerCallbacks(element, callbacks = {}) {
    if (!element) return;
    
    const validCallbacks = {
      onStart: typeof callbacks.onStart === 'function' ? callbacks.onStart : null,
      onComplete: typeof callbacks.onComplete === 'function' ? callbacks.onComplete : null,
      onCancel: typeof callbacks.onCancel === 'function' ? callbacks.onCancel : null
    };
    
    this.callbacks.set(element, validCallbacks);
    this._log('Callbacks registered for element:', element);
  }
  
  /**
   * Unregister callbacks for an element
   * @param {HTMLElement} element - The element to unregister callbacks for
   */
  unregisterCallbacks(element) {
    if (!element) return;
    
    this.callbacks.delete(element);
    this._log('Callbacks unregistered for element:', element);
  }
  
  /**
   * Check if an element is currently animating
   * @param {HTMLElement} element - The element to check
   * @returns {boolean} True if animating
   */
  isAnimating(element) {
    return this.getAnimationState(element) === this.STATES.ACTIVE;
  }
  
  /**
   * Check if an element has completed animation
   * @param {HTMLElement} element - The element to check
   * @returns {boolean} True if completed
   */
  isComplete(element) {
    return this.getAnimationState(element) === this.STATES.COMPLETE;
  }
  
  /**
   * Pause animation for an element
   * @param {HTMLElement} element - The element to pause
   */
  pauseAnimation(element) {
    if (!element) return;
    
    const currentState = this.getAnimationState(element);
    
    if (currentState === this.STATES.ACTIVE) {
      element.style.animationPlayState = 'paused';
      this.setAnimationState(element, this.STATES.PAUSED);
      this._log('Animation paused for element:', element);
    }
  }
  
  /**
   * Resume animation for an element
   * @param {HTMLElement} element - The element to resume
   */
  resumeAnimation(element) {
    if (!element) return;
    
    const currentState = this.getAnimationState(element);
    
    if (currentState === this.STATES.PAUSED) {
      element.style.animationPlayState = 'running';
      this.setAnimationState(element, this.STATES.ACTIVE);
      this._log('Animation resumed for element:', element);
    }
  }
  
  // ==================== Private Methods ====================
  
  /**
   * Validate animation type against supported list
   * @private
   * @param {string} animationType - Animation type to validate
   * @returns {string} Validated animation type or default
   */
  _validateAnimationType(animationType) {
    if (!animationType) {
      return 'fade-up'; // Default
    }
    
    // Check if animation type is supported
    if (this.SUPPORTED_ANIMATIONS.includes(animationType)) {
      return animationType;
    }
    
    // Use fallback system if available
    if (this.controller.fallbacks) {
      return this.controller.fallbacks.validateAnimationType(animationType, this.SUPPORTED_ANIMATIONS);
    }
    
    // Log warning for unsupported type
    this._log(`Unsupported animation type: ${animationType}, using default 'fade-up'`);
    return 'fade-up';
  }
  
  /**
   * Get default configuration
   * @private
   * @returns {Object} Default configuration
   */
  _getDefaultConfig() {
    return {
      animationType: 'fade-up',
      duration: this.controller.options.defaultDuration,
      delay: 0,
      easing: this.controller.options.defaultEasing,
      staggerIndex: null,
      staggerDelay: 0
    };
  }
  
  /**
   * Execute callback for an element
   * @private
   * @param {HTMLElement} element - The element
   * @param {string} callbackName - Name of callback to execute
   * @param {Object} data - Data to pass to callback
   */
  _executeCallback(element, callbackName, data) {
    const elementCallbacks = this.callbacks.get(element);
    
    if (elementCallbacks && elementCallbacks[callbackName]) {
      try {
        elementCallbacks[callbackName](data);
      } catch (error) {
        this._log('Error executing callback:', callbackName, error);
      }
    }
  }
  
  /**
   * Cleanup animation styles from an element
   * @private
   * @param {HTMLElement} element - The element to cleanup
   */
  _cleanupAnimationStyles(element) {
    if (!element) return;
    
    try {
      // Remove inline animation styles
      element.style.animationDuration = '';
      element.style.animationDelay = '';
      element.style.animationTimingFunction = '';
      element.style.animationPlayState = '';
      
      this._log('Animation styles cleaned up for element:', element);
    } catch (error) {
      this._log('Error cleaning up animation styles:', error);
    }
  }
  
  /**
   * Handle errors
   * @private
   * @param {Error} error - The error object
   * @param {string} type - Error type
   * @param {HTMLElement} element - Related element
   */
  _handleError(error, type, element = null) {
    if (this.controller.options.debug) {
      console.error(`[AnimationManager] ${type}:`, error, element);
    }
    
    // Graceful degradation - show content immediately
    if (element) {
      element.classList.remove('animate-initial', 'animate-active');
      element.classList.add('animate-complete');
      element.style.opacity = '1';
      element.style.transform = 'none';
    }
  }
  
  /**
   * Log message in debug mode
   * @private
   * @param {...any} args - Arguments to log
   */
  _log(...args) {
    if (this.controller.options.debug) {
      console.log('[AnimationManager]', ...args);
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnimationManager;
}
