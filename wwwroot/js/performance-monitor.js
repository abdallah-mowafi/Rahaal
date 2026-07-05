/**
 * PerformanceMonitor - Monitors animation performance and adjusts complexity
 * 
 * Tracks frame rate (FPS), detects performance degradation, and triggers
 * complexity reduction when needed to maintain smooth animations.
 */
class PerformanceMonitor {
  constructor(options = {}) {
    this.options = {
      targetFPS: options.targetFPS || 60,
      lowFPSThreshold: options.lowFPSThreshold || 30,
      excellentFPSThreshold: options.excellentFPSThreshold || 55,
      goodFPSThreshold: options.goodFPSThreshold || 45,
      sampleSize: options.sampleSize || 60, // Number of frames to average
      checkInterval: options.checkInterval || 1000, // Check every 1 second
      hysteresisFrames: options.hysteresisFrames || 180, // 3 seconds at 60fps
      debug: options.debug || false
    };

    // FPS tracking
    this.frameCount = 0;
    this.lastFrameTime = performance.now();
    this.frameTimes = [];
    this.currentFPS = 0;
    this.averageFPS = 0;
    this.droppedFrames = 0;

    // Performance state
    this.isMonitoring = false;
    this.animationFrameId = null;
    this.performanceLevel = 'excellent'; // 'excellent' | 'good' | 'fair' | 'poor'
    this.complexityLevel = 'full'; // 'full' | 'reduced' | 'minimal'
    
    // Performance history
    this.performanceHistory = [];
    this.maxHistorySize = 300; // 5 minutes at 1 check per second

    // Callbacks
    this.callbacks = {
      onLowPerformance: [],
      onHighPerformance: [],
      onPerformanceChange: []
    };

    // Hysteresis tracking
    this.consecutiveLowFrames = 0;
    this.consecutiveHighFrames = 0;

    // Metrics
    this.metrics = {
      totalFrames: 0,
      totalDroppedFrames: 0,
      startTime: null,
      lastCheckTime: null,
      checksPerformed: 0
    };
    
    // Error tracking
    this.errorCount = 0;
    this.lastError = null;

    this.log('PerformanceMonitor initialized', this.options);
  }
  
  /**
   * Handle errors with graceful degradation
   * @private
   * @param {Error} error - The error object
   * @param {string} context - Context where error occurred
   */
  _handleError(error, context) {
    this.errorCount++;
    this.lastError = { error, context, timestamp: Date.now() };
    
    // Log in debug mode
    if (this.options.debug) {
      console.error(`[PerformanceMonitor] ${context}:`, error);
    }
    
    // Graceful degradation based on context
    switch (context) {
      case 'TRACKING_ERROR':
        // Stop monitoring if tracking fails critically
        this.stop();
        break;
        
      case 'COMPLEXITY_REDUCTION_ERROR':
        // If complexity reduction fails, try to restore full complexity
        try {
          this.complexityLevel = 'full';
        } catch (fallbackError) {
          this.log('Failed to restore complexity:', fallbackError);
        }
        break;
        
      case 'CALLBACK_ERROR':
        // Continue monitoring even if callbacks fail
        break;
        
      default:
        // Log and continue
        break;
    }
  }

  /**
   * Start monitoring performance
   */
  start() {
    try {
      if (this.isMonitoring) {
        this.log('Already monitoring');
        return;
      }

      this.isMonitoring = true;
      this.metrics.startTime = performance.now();
      this.metrics.lastCheckTime = this.metrics.startTime;
      this.lastFrameTime = this.metrics.startTime;

      this.log('Performance monitoring started');
      this.trackFrame();
    } catch (error) {
      this._handleError(error, 'START_MONITORING_ERROR');
    }
  }

  /**
   * Stop monitoring performance
   */
  stop() {
    if (!this.isMonitoring) {
      return;
    }

    this.isMonitoring = false;
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.log('Performance monitoring stopped');
  }

  /**
   * Track individual frames using requestAnimationFrame
   * @private
   */
  trackFrame() {
    if (!this.isMonitoring) {
      return;
    }

    try {
      const currentTime = performance.now();
      const deltaTime = currentTime - this.lastFrameTime;

      // Calculate instantaneous FPS
      if (deltaTime > 0) {
        const instantFPS = 1000 / deltaTime;
        this.frameTimes.push(instantFPS);

        // Keep only recent samples
        if (this.frameTimes.length > this.options.sampleSize) {
          this.frameTimes.shift();
        }

        // Calculate average FPS
        this.averageFPS = this.frameTimes.reduce((sum, fps) => sum + fps, 0) / this.frameTimes.length;
        this.currentFPS = instantFPS;

        // Track dropped frames (frames that took longer than target)
        const targetFrameTime = 1000 / this.options.targetFPS;
        if (deltaTime > targetFrameTime * 1.5) {
          this.droppedFrames++;
          this.metrics.totalDroppedFrames++;
        }

        // Track for hysteresis
        if (instantFPS < this.options.lowFPSThreshold) {
          this.consecutiveLowFrames++;
          this.consecutiveHighFrames = 0;
        } else if (instantFPS > this.options.excellentFPSThreshold) {
          this.consecutiveHighFrames++;
          this.consecutiveLowFrames = 0;
        }
      }

      this.frameCount++;
      this.metrics.totalFrames++;
      this.lastFrameTime = currentTime;

      // Perform periodic performance check
      if (currentTime - this.metrics.lastCheckTime >= this.options.checkInterval) {
        this.checkPerformance();
        this.metrics.lastCheckTime = currentTime;
        this.metrics.checksPerformed++;
      }

      // Continue tracking
      this.animationFrameId = requestAnimationFrame(() => this.trackFrame());
    } catch (error) {
      this._handleError(error, 'TRACKING_ERROR');
      // Try to continue monitoring after error
      if (this.isMonitoring) {
        this.animationFrameId = requestAnimationFrame(() => this.trackFrame());
      }
    }
  }

  /**
   * Get current FPS
   * @returns {number} Current frames per second
   */
  getCurrentFPS() {
    return Math.round(this.currentFPS);
  }

  /**
   * Get average FPS over sample period
   * @returns {number} Average frames per second
   */
  getAverageFPS() {
    return Math.round(this.averageFPS);
  }

  /**
   * Get current performance level
   * @returns {string} Performance level: 'excellent', 'good', 'fair', or 'poor'
   */
  getPerformanceLevel() {
    return this.performanceLevel;
  }

  /**
   * Get current complexity level
   * @returns {string} Complexity level: 'full', 'reduced', or 'minimal'
   */
  getComplexityLevel() {
    return this.complexityLevel;
  }

  /**
   * Check if performance is good
   * @returns {boolean} True if performance is excellent or good
   */
  isPerformanceGood() {
    return this.performanceLevel === 'excellent' || this.performanceLevel === 'good';
  }

  /**
   * Check if performance is poor
   * @returns {boolean} True if performance is poor
   */
  isPerformancePoor() {
    return this.performanceLevel === 'poor';
  }

  /**
   * Get comprehensive performance metrics
   * @returns {Object} Performance metrics object
   */
  getMetrics() {
    const uptime = this.metrics.startTime ? performance.now() - this.metrics.startTime : 0;
    
    return {
      currentFPS: this.getCurrentFPS(),
      averageFPS: this.getAverageFPS(),
      performanceLevel: this.performanceLevel,
      complexityLevel: this.complexityLevel,
      droppedFrames: this.droppedFrames,
      totalFrames: this.metrics.totalFrames,
      totalDroppedFrames: this.metrics.totalDroppedFrames,
      dropRate: this.metrics.totalFrames > 0 
        ? (this.metrics.totalDroppedFrames / this.metrics.totalFrames * 100).toFixed(2) + '%'
        : '0%',
      uptime: Math.round(uptime),
      checksPerformed: this.metrics.checksPerformed,
      historySize: this.performanceHistory.length
    };
  }

  /**
   * Reset performance metrics
   */
  resetMetrics() {
    this.frameCount = 0;
    this.droppedFrames = 0;
    this.frameTimes = [];
    this.performanceHistory = [];
    this.consecutiveLowFrames = 0;
    this.consecutiveHighFrames = 0;
    
    this.metrics = {
      totalFrames: 0,
      totalDroppedFrames: 0,
      startTime: performance.now(),
      lastCheckTime: performance.now(),
      checksPerformed: 0
    };

    this.log('Metrics reset');
  }

  /**
   * Register callback for low performance events
   * @param {Function} callback - Function to call when performance drops
   */
  onLowPerformance(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onLowPerformance.push(callback);
    }
  }

  /**
   * Register callback for high performance events
   * @param {Function} callback - Function to call when performance improves
   */
  onHighPerformance(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onHighPerformance.push(callback);
    }
  }

  /**
   * Register callback for any performance change
   * @param {Function} callback - Function to call when performance level changes
   */
  onPerformanceChange(callback) {
    if (typeof callback === 'function') {
      this.callbacks.onPerformanceChange.push(callback);
    }
  }

  /**
   * Check current performance and classify level
   * @private
   */
  checkPerformance() {
    const avgFPS = this.getAverageFPS();
    const previousLevel = this.performanceLevel;

    // Classify performance level based on average FPS
    let newLevel;
    if (avgFPS >= this.options.excellentFPSThreshold) {
      newLevel = 'excellent';
    } else if (avgFPS >= this.options.goodFPSThreshold) {
      newLevel = 'good';
    } else if (avgFPS >= this.options.lowFPSThreshold) {
      newLevel = 'fair';
    } else {
      newLevel = 'poor';
    }

    // Store in history
    this.performanceHistory.push({
      timestamp: performance.now(),
      fps: avgFPS,
      level: newLevel,
      droppedFrames: this.droppedFrames
    });

    // Trim history
    if (this.performanceHistory.length > this.maxHistorySize) {
      this.performanceHistory.shift();
    }

    // Reset frame counters for next interval
    this.frameCount = 0;
    this.droppedFrames = 0;

    // Check if level changed
    if (newLevel !== previousLevel) {
      this.performanceLevel = newLevel;
      this.log(`Performance level changed: ${previousLevel} → ${newLevel} (${avgFPS} FPS)`);
      
      // Trigger callbacks
      this.triggerPerformanceChangeCallbacks(newLevel, previousLevel, avgFPS);
    }

    // Check for sustained low or high performance (hysteresis)
    this.checkHysteresis();
  }

  /**
   * Check hysteresis to prevent thrashing between complexity levels
   * Implements performance recovery mechanism with gradual restoration
   * @private
   */
  checkHysteresis() {
    const previousComplexity = this.complexityLevel;

    // Check for sustained low performance - reduce complexity
    if (this.consecutiveLowFrames >= this.options.hysteresisFrames) {
      if (this.complexityLevel === 'full') {
        this.complexityLevel = 'reduced';
        this.log(`Reducing complexity: full → reduced (${this.consecutiveLowFrames} low frames)`);
        this.applyComplexityReduction();
        this.triggerLowPerformanceCallbacks();
        
        // Apply fallback system if available
        if (window.scrollAnimationController && window.scrollAnimationController.fallbacks) {
          window.scrollAnimationController.fallbacks.applyPerformanceFallback('mild');
        }
      } else if (this.complexityLevel === 'reduced') {
        this.complexityLevel = 'minimal';
        this.log(`Reducing complexity: reduced → minimal (${this.consecutiveLowFrames} low frames)`);
        this.applyComplexityReduction();
        this.triggerLowPerformanceCallbacks();
        
        // Apply more aggressive fallback
        if (window.scrollAnimationController && window.scrollAnimationController.fallbacks) {
          window.scrollAnimationController.fallbacks.applyPerformanceFallback('moderate');
        }
      }
      this.consecutiveLowFrames = 0;
    }

    // Check for sustained high performance - gradually restore complexity
    if (this.consecutiveHighFrames >= this.options.hysteresisFrames) {
      if (this.complexityLevel === 'minimal') {
        this.complexityLevel = 'reduced';
        this.log(`Restoring complexity: minimal → reduced (${this.consecutiveHighFrames} high frames)`);
        this.applyComplexityReduction(); // Apply reduced settings
        this.triggerHighPerformanceCallbacks();
        
        // Remove severe fallback
        if (window.scrollAnimationController && window.scrollAnimationController.fallbacks) {
          window.scrollAnimationController.fallbacks.removePerformanceFallback('moderate');
        }
      } else if (this.complexityLevel === 'reduced') {
        this.complexityLevel = 'full';
        this.log(`Restoring complexity: reduced → full (${this.consecutiveHighFrames} high frames)`);
        this.restoreFullComplexity();
        this.triggerHighPerformanceCallbacks();
        
        // Remove all performance fallbacks
        if (window.scrollAnimationController && window.scrollAnimationController.fallbacks) {
          window.scrollAnimationController.fallbacks.removePerformanceFallback('mild');
          window.scrollAnimationController.fallbacks.removePerformanceFallback('moderate');
        }
      }
      this.consecutiveHighFrames = 0;
    }

    // Notify if complexity changed
    if (previousComplexity !== this.complexityLevel) {
      this.triggerPerformanceChangeCallbacks(
        this.performanceLevel, 
        this.performanceLevel, 
        this.getAverageFPS()
      );
    }
  }

  /**
   * Manually trigger performance recovery check
   * Useful for testing or forcing a complexity level change
   */
  forcePerformanceCheck() {
    this.checkPerformance();
  }

  /**
   * Manually set complexity level
   * @param {string} level - 'full', 'reduced', or 'minimal'
   */
  setComplexityLevel(level) {
    if (!['full', 'reduced', 'minimal'].includes(level)) {
      console.warn('[PerformanceMonitor] Invalid complexity level:', level);
      return;
    }

    const previousLevel = this.complexityLevel;
    this.complexityLevel = level;

    if (level === 'full') {
      this.restoreFullComplexity();
    } else {
      this.applyComplexityReduction();
    }

    this.log(`Complexity level manually set: ${previousLevel} → ${level}`);
  }

  /**
   * Trigger callbacks for performance level changes
   * @private
   */
  triggerPerformanceChangeCallbacks(newLevel, oldLevel, fps) {
    try {
      const data = {
        newLevel,
        oldLevel,
        fps,
        complexityLevel: this.complexityLevel,
        metrics: this.getMetrics()
      };

      this.callbacks.onPerformanceChange.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          this._handleError(error, 'CALLBACK_ERROR');
        }
      });
    } catch (error) {
      this._handleError(error, 'CALLBACK_TRIGGER_ERROR');
    }
  }

  /**
   * Trigger callbacks for low performance
   * @private
   */
  triggerLowPerformanceCallbacks() {
    const data = {
      performanceLevel: this.performanceLevel,
      complexityLevel: this.complexityLevel,
      fps: this.getAverageFPS(),
      metrics: this.getMetrics()
    };

    this.callbacks.onLowPerformance.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('[PerformanceMonitor] Error in low performance callback:', error);
      }
    });
  }

  /**
   * Trigger callbacks for high performance (recovery)
   * @private
   */
  triggerHighPerformanceCallbacks() {
    const data = {
      performanceLevel: this.performanceLevel,
      complexityLevel: this.complexityLevel,
      fps: this.getAverageFPS(),
      metrics: this.getMetrics()
    };

    this.callbacks.onHighPerformance.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('[PerformanceMonitor] Error in high performance callback:', error);
      }
    });
  }

  /**
   * Get performance history
   * @param {number} limit - Maximum number of history entries to return
   * @returns {Array} Array of performance history entries
   */
  getPerformanceHistory(limit = null) {
    if (limit && limit > 0) {
      return this.performanceHistory.slice(-limit);
    }
    return [...this.performanceHistory];
  }

  /**
   * Apply complexity reduction based on current complexity level
   * This method provides recommendations for what to disable/reduce
   * @returns {Object} Complexity reduction settings
   */
  getComplexitySettings() {
    const settings = {
      complexityLevel: this.complexityLevel,
      enableParallax: true,
      backdropBlurIntensity: 1.0,
      showFloatingElements: true,
      animationDistance: 1.0,
      animationDuration: 1.0,
      enableStagger: true,
      enableSecondaryAnimations: true
    };

    switch (this.complexityLevel) {
      case 'reduced':
        // Moderate reduction
        settings.enableParallax = false;
        settings.backdropBlurIntensity = 0.6;
        settings.showFloatingElements = true;
        settings.animationDistance = 0.7;
        settings.animationDuration = 0.8;
        settings.enableStagger = true;
        settings.enableSecondaryAnimations = false;
        break;

      case 'minimal':
        // Aggressive reduction
        settings.enableParallax = false;
        settings.backdropBlurIntensity = 0.3;
        settings.showFloatingElements = false;
        settings.animationDistance = 0.5;
        settings.animationDuration = 0.6;
        settings.enableStagger = false;
        settings.enableSecondaryAnimations = false;
        break;

      case 'full':
      default:
        // No reduction - all features enabled
        break;
    }

    return settings;
  }

  /**
   * Apply complexity reduction to the DOM
   * Modifies CSS custom properties and classes based on complexity level
   */
  applyComplexityReduction() {
    try {
      const settings = this.getComplexitySettings();
      const root = document.documentElement;

      // Apply CSS custom properties for dynamic adjustment
      root.style.setProperty('--animation-distance-multiplier', settings.animationDistance);
      root.style.setProperty('--animation-duration-multiplier', settings.animationDuration);
      root.style.setProperty('--backdrop-blur-multiplier', settings.backdropBlurIntensity);

      // Apply complexity class to body
      document.body.classList.remove('complexity-full', 'complexity-reduced', 'complexity-minimal');
      document.body.classList.add(`complexity-${this.complexityLevel}`);

      // Disable parallax elements
      try {
        if (!settings.enableParallax) {
          document.querySelectorAll('[data-parallax]').forEach(el => {
            el.style.transform = 'none';
            el.classList.add('parallax-disabled');
          });
        } else {
          document.querySelectorAll('[data-parallax]').forEach(el => {
            el.classList.remove('parallax-disabled');
          });
        }
      } catch (error) {
        this.log('Error handling parallax elements:', error);
      }

      // Hide floating decorative elements
      try {
        if (!settings.showFloatingElements) {
          document.querySelectorAll('.floating-element, .decorative-element').forEach(el => {
            el.style.display = 'none';
          });
        } else {
          document.querySelectorAll('.floating-element, .decorative-element').forEach(el => {
            el.style.display = '';
          });
        }
      } catch (error) {
        this.log('Error handling floating elements:', error);
      }

      // Reduce backdrop blur
      try {
        if (settings.backdropBlurIntensity < 1.0) {
          document.querySelectorAll('.glass-card, .glass-overlay, [class*="glass-"]').forEach(el => {
            try {
              const currentBlur = getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter;
              if (currentBlur && currentBlur !== 'none') {
                const blurMatch = currentBlur.match(/blur\((\d+)px\)/);
                if (blurMatch) {
                  const originalBlur = parseInt(blurMatch[1]);
                  const reducedBlur = Math.max(2, Math.round(originalBlur * settings.backdropBlurIntensity));
                  el.style.backdropFilter = `blur(${reducedBlur}px)`;
                  el.style.webkitBackdropFilter = `blur(${reducedBlur}px)`;
                }
              }
            } catch (error) {
              this.log('Error reducing blur for element:', error);
            }
          });
        }
      } catch (error) {
        this.log('Error handling backdrop blur:', error);
      }

      this.log('Complexity reduction applied:', settings);
    } catch (error) {
      this._handleError(error, 'COMPLEXITY_REDUCTION_ERROR');
    }
  }

  /**
   * Restore full complexity
   * Removes all complexity reduction modifications
   */
  restoreFullComplexity() {
    const root = document.documentElement;

    // Reset CSS custom properties
    root.style.removeProperty('--animation-distance-multiplier');
    root.style.removeProperty('--animation-duration-multiplier');
    root.style.removeProperty('--backdrop-blur-multiplier');

    // Remove complexity classes
    document.body.classList.remove('complexity-full', 'complexity-reduced', 'complexity-minimal');
    document.body.classList.add('complexity-full');

    // Re-enable parallax
    document.querySelectorAll('[data-parallax]').forEach(el => {
      el.classList.remove('parallax-disabled');
    });

    // Show floating elements
    document.querySelectorAll('.floating-element, .decorative-element').forEach(el => {
      el.style.display = '';
    });

    // Restore backdrop blur
    document.querySelectorAll('.glass-card, .glass-overlay, [class*="glass-"]').forEach(el => {
      el.style.backdropFilter = '';
      el.style.webkitBackdropFilter = '';
    });

    this.log('Full complexity restored');
  }

  /**
   * Log debug messages
   * @private
   */
  log(...args) {
    if (this.options.debug) {
      console.log('[PerformanceMonitor]', ...args);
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
