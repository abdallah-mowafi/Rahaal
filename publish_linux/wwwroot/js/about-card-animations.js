/**
 * About Page Card Animations - 3D Effects and Interactive Animations
 * Implements 3D tilt effects, cursor-following shine, and performance monitoring
 * 
 * Cross-Browser Compatibility:
 * - Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
 * - Graceful degradation for older browsers
 * - Touch device detection and optimization
 * - Feature detection for advanced CSS support
 */

/**
 * Polyfills for older browsers
 */
(function() {
    // Polyfill for requestAnimationFrame
    if (!window.requestAnimationFrame) {
        window.requestAnimationFrame = function(callback) {
            return window.setTimeout(callback, 1000 / 60);
        };
    }
    
    if (!window.cancelAnimationFrame) {
        window.cancelAnimationFrame = function(id) {
            clearTimeout(id);
        };
    }
    
    // Polyfill for performance.now()
    if (!window.performance || !window.performance.now) {
        window.performance = window.performance || {};
        window.performance.now = function() {
            return Date.now();
        };
    }
    
    // Polyfill for CSS.supports()
    if (!window.CSS || !window.CSS.supports) {
        window.CSS = window.CSS || {};
        window.CSS.supports = function() {
            return false;
        };
    }
    
    // Polyfill for Element.classList (IE9+)
    if (!('classList' in document.documentElement)) {
        Object.defineProperty(HTMLElement.prototype, 'classList', {
            get: function() {
                var self = this;
                function update(fn) {
                    return function(value) {
                        var classes = self.className.split(/\s+/);
                        var index = classes.indexOf(value);
                        fn(classes, index, value);
                        self.className = classes.join(' ');
                    };
                }
                
                return {
                    add: update(function(classes, index, value) {
                        if (index === -1) classes.push(value);
                    }),
                    remove: update(function(classes, index) {
                        if (index !== -1) classes.splice(index, 1);
                    }),
                    toggle: update(function(classes, index, value) {
                        if (index === -1) classes.push(value);
                        else classes.splice(index, 1);
                    }),
                    contains: function(value) {
                        return self.className.split(/\s+/).indexOf(value) !== -1;
                    }
                };
            }
        });
    }
    
    // Polyfill for Array.forEach (IE8+)
    if (!Array.prototype.forEach) {
        Array.prototype.forEach = function(callback, thisArg) {
            if (this == null) throw new TypeError('Array.prototype.forEach called on null or undefined');
            var T, k = 0, O = Object(this), len = O.length >>> 0;
            if (typeof callback !== 'function') throw new TypeError(callback + ' is not a function');
            if (arguments.length > 1) T = thisArg;
            while (k < len) {
                var kValue;
                if (k in O) {
                    kValue = O[k];
                    callback.call(T, kValue, k, O);
                }
                k++;
            }
        };
    }
    
    // Polyfill for addEventListener (IE8+)
    if (!window.addEventListener) {
        window.addEventListener = function(type, listener) {
            window.attachEvent('on' + type, listener);
        };
        
        Element.prototype.addEventListener = function(type, listener) {
            this.attachEvent('on' + type, listener);
        };
    }
    
    // Polyfill for removeEventListener (IE8+)
    if (!window.removeEventListener) {
        window.removeEventListener = function(type, listener) {
            window.detachEvent('on' + type, listener);
        };
        
        Element.prototype.removeEventListener = function(type, listener) {
            this.detachEvent('on' + type, listener);
        };
    }
})();

/**
 * BrowserFeatureDetector - Detects browser capabilities and features
 */
class BrowserFeatureDetector {
    constructor() {
        this.features = {
            cssGrid: this.detectCSSGrid(),
            cssTransforms: this.detectCSSTransforms(),
            cssTransitions: this.detectCSSTransitions(),
            cssAnimations: this.detectCSSAnimations(),
            cssCustomProperties: this.detectCSSCustomProperties(),
            backdropFilter: this.detectBackdropFilter(),
            intersectionObserver: this.detectIntersectionObserver(),
            requestAnimationFrame: this.detectRequestAnimationFrame(),
            touchEvents: this.detectTouchEvents(),
            pointerEvents: this.detectPointerEvents()
        };
        
        this.browser = this.detectBrowser();
        this.applyFeatureClasses();
    }
    
    detectCSSGrid() {
        return CSS.supports('display', 'grid');
    }
    
    detectCSSTransforms() {
        return CSS.supports('transform', 'translateZ(0)') || 
               CSS.supports('-webkit-transform', 'translateZ(0)');
    }
    
    detectCSSTransitions() {
        return CSS.supports('transition', 'all 0.3s') ||
               CSS.supports('-webkit-transition', 'all 0.3s');
    }
    
    detectCSSAnimations() {
        return CSS.supports('animation', 'test 1s') ||
               CSS.supports('-webkit-animation', 'test 1s');
    }
    
    detectCSSCustomProperties() {
        return CSS.supports('--test', '0');
    }
    
    detectBackdropFilter() {
        return CSS.supports('backdrop-filter', 'blur(10px)') ||
               CSS.supports('-webkit-backdrop-filter', 'blur(10px)');
    }
    
    detectIntersectionObserver() {
        return 'IntersectionObserver' in window;
    }
    
    detectRequestAnimationFrame() {
        return 'requestAnimationFrame' in window;
    }
    
    detectTouchEvents() {
        return 'ontouchstart' in window || 
               navigator.maxTouchPoints > 0 ||
               navigator.msMaxTouchPoints > 0;
    }
    
    detectPointerEvents() {
        return 'PointerEvent' in window;
    }
    
    detectBrowser() {
        const ua = navigator.userAgent;
        
        if (ua.indexOf('Firefox') > -1) {
            return { name: 'firefox', version: this.extractVersion(ua, 'Firefox/') };
        } else if (ua.indexOf('Edg') > -1) {
            return { name: 'edge', version: this.extractVersion(ua, 'Edg/') };
        } else if (ua.indexOf('Chrome') > -1) {
            return { name: 'chrome', version: this.extractVersion(ua, 'Chrome/') };
        } else if (ua.indexOf('Safari') > -1) {
            return { name: 'safari', version: this.extractVersion(ua, 'Version/') };
        } else if (ua.indexOf('MSIE') > -1 || ua.indexOf('Trident/') > -1) {
            return { name: 'ie', version: this.extractVersion(ua, 'MSIE ') || 11 };
        }
        
        return { name: 'unknown', version: 0 };
    }
    
    extractVersion(ua, prefix) {
        const index = ua.indexOf(prefix);
        if (index === -1) return 0;
        
        const versionString = ua.substring(index + prefix.length);
        const version = parseFloat(versionString);
        return isNaN(version) ? 0 : version;
    }
    
    applyFeatureClasses() {
        const html = document.documentElement;
        
        // Add feature classes
        Object.keys(this.features).forEach(feature => {
            const className = this.features[feature] ? feature : `no-${feature}`;
            html.classList.add(className);
        });
        
        // Add browser class
        html.classList.add(`browser-${this.browser.name}`);
        
        // Add touch class
        if (this.features.touchEvents) {
            html.classList.add('touch-device');
            document.body.classList.add('touch-device');
        }
        
        console.log('BrowserFeatureDetector: Features detected', this.features);
        console.log('BrowserFeatureDetector: Browser detected', this.browser);
    }
    
    getFeatures() {
        return this.features;
    }
    
    getBrowser() {
        return this.browser;
    }
    
    isFeatureSupported(feature) {
        return this.features[feature] === true;
    }
}

/**
 * ServiceCardAnimator - Handles 3D tilt and cursor-following shine effects
 */
class ServiceCardAnimator {
    constructor(cardElement, featureDetector) {
        this.card = cardElement;
        this.shine = null;
        this.icon = null;
        this.gradientBg = null;
        this.isHovering = false;
        this.featureDetector = featureDetector || window.browserFeatureDetector;
        this.isTouchDevice = this.featureDetector ? 
            this.featureDetector.isFeatureSupported('touchEvents') : 
            'ontouchstart' in window;
        this.supportsTransforms = this.featureDetector ?
            this.featureDetector.isFeatureSupported('cssTransforms') :
            true;
        
        // Configuration
        this.config = {
            maxTilt: 10, // Maximum tilt angle in degrees
            perspective: 1000, // Perspective value in pixels
            scale: 1.02, // Scale on hover
            transitionSpeed: 300, // Transition speed in ms
            shineSize: 150 // Shine effect size in pixels
        };
        
        this.init();
    }
    
    init() {
        // Skip 3D effects on touch devices or browsers without transform support
        if (this.isTouchDevice || !this.supportsTransforms) {
            this.card.classList.add('touch-device');
            return;
        }
        
        // Find or create necessary elements
        this.setupElements();
        
        // Bind event listeners
        this.bindEvents();
    }
    
    setupElements() {
        // Wrap card in 3D container if not already wrapped
        if (!this.card.parentElement.classList.contains('service-card-3d')) {
            const wrapper = document.createElement('div');
            wrapper.className = 'service-card-3d';
            this.card.parentNode.insertBefore(wrapper, this.card);
            wrapper.appendChild(this.card);
        }
        
        // Find or create shine element
        this.shine = this.card.querySelector('.service-card-shine');
        if (!this.shine) {
            this.shine = document.createElement('div');
            this.shine.className = 'service-card-shine';
            this.card.appendChild(this.shine);
        }
        
        // Find or create gradient background
        this.gradientBg = this.card.querySelector('.service-card-gradient-bg');
        if (!this.gradientBg) {
            this.gradientBg = document.createElement('div');
            this.gradientBg.className = 'service-card-gradient-bg';
            this.card.insertBefore(this.gradientBg, this.card.firstChild);
        }
        
        // Find icon element
        this.icon = this.card.querySelector('.service-icon, .service-card .icon, .service-card i');
        if (this.icon) {
            this.icon.classList.add('service-icon-animated');
        }
    }
    
    bindEvents() {
        // Mouse move for 3D tilt and shine effect
        this.card.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        
        // Mouse enter
        this.card.addEventListener('mouseenter', () => this.handleMouseEnter());
        
        // Mouse leave
        this.card.addEventListener('mouseleave', () => this.handleMouseLeave());
    }
    
    handleMouseMove(e) {
        if (!this.isHovering) return;
        
        const rect = this.card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate center position
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Calculate rotation angles
        const rotateX = ((y - centerY) / centerY) * this.config.maxTilt;
        const rotateY = ((centerX - x) / centerX) * this.config.maxTilt;
        
        // Apply 3D transform
        this.card.style.transform = `
            perspective(${this.config.perspective}px)
            rotateX(${rotateX}deg)
            rotateY(${rotateY}deg)
            scale3d(${this.config.scale}, ${this.config.scale}, ${this.config.scale})
        `;
        
        // Update shine position
        this.updateShinePosition(x, y);
    }
    
    handleMouseEnter() {
        this.isHovering = true;
        
        // Show shine effect
        if (this.shine) {
            this.shine.style.opacity = '1';
        }
    }
    
    handleMouseLeave() {
        this.isHovering = false;
        
        // Reset card transform
        this.card.style.transform = '';
        
        // Hide shine effect
        if (this.shine) {
            this.shine.style.opacity = '0';
        }
    }
    
    updateShinePosition(x, y) {
        if (!this.shine) return;
        
        // Position shine at cursor location
        this.shine.style.left = `${x}px`;
        this.shine.style.top = `${y}px`;
    }
    
    // Public method to destroy animator
    destroy() {
        this.card.removeEventListener('mousemove', this.handleMouseMove);
        this.card.removeEventListener('mouseenter', this.handleMouseEnter);
        this.card.removeEventListener('mouseleave', this.handleMouseLeave);
    }
}

/**
 * AnimationPerformanceMonitor - Monitors FPS and adjusts animation complexity
 */
class AnimationPerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        this.isMonitoring = false;
        this.performanceThreshold = 30; // FPS threshold
        this.hasOptimized = false;
        this.fpsHistory = [];
        this.maxHistoryLength = 5; // Track last 5 seconds
        this.checkInterval = 1000; // Check every second
        this.consecutiveLowFPS = 0;
        this.requiredLowFPSCount = 3; // Require 3 consecutive low FPS readings
        
        this.init();
    }
    
    init() {
        // Only monitor on devices that might have performance issues
        if (this.shouldMonitorPerformance()) {
            this.startMonitoring();
        }
    }
    
    shouldMonitorPerformance() {
        // Check for mobile devices or older browsers
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isOlderBrowser = !window.requestAnimationFrame || !window.IntersectionObserver;
        
        // Also check for low-end devices
        const isLowEndDevice = this.detectLowEndDevice();
        
        return isMobile || isOlderBrowser || isLowEndDevice;
    }
    
    detectLowEndDevice() {
        // Check hardware concurrency (CPU cores)
        if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) {
            return true;
        }
        
        // Check device memory (if available)
        if (navigator.deviceMemory && navigator.deviceMemory <= 2) {
            return true;
        }
        
        return false;
    }
    
    startMonitoring() {
        this.isMonitoring = true;
        this.monitorFrame();
    }
    
    monitorFrame() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        this.frameCount++;
        
        if (currentTime - this.lastTime >= this.checkInterval) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // Add to FPS history
            this.fpsHistory.push(this.fps);
            if (this.fpsHistory.length > this.maxHistoryLength) {
                this.fpsHistory.shift();
            }
            
            // Check if performance is below threshold
            if (this.fps < this.performanceThreshold && !this.hasOptimized) {
                this.consecutiveLowFPS++;
                
                // Only optimize if we have consistent low FPS
                if (this.consecutiveLowFPS >= this.requiredLowFPSCount) {
                    this.optimizePerformance();
                }
            } else {
                // Reset counter if FPS is good
                this.consecutiveLowFPS = 0;
            }
            
            // Log FPS for debugging (only in development)
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                console.log(`AnimationPerformanceMonitor: Current FPS: ${this.fps}, Average: ${this.getAverageFPS().toFixed(1)}`);
            }
        }
        
        requestAnimationFrame(() => this.monitorFrame());
    }
    
    optimizePerformance() {
        console.warn(`AnimationPerformanceMonitor: Low FPS detected (${this.fps} FPS), reducing animation complexity`);
        
        this.hasOptimized = true;
        
        // Add reduced-animations class to body
        document.body.classList.add('reduced-animations');
        
        // Disable 3D effects
        const cards = document.querySelectorAll('.service-card-3d .service-card');
        cards.forEach(card => {
            card.style.transform = 'none';
            card.style.willChange = 'auto';
        });
        
        // Hide shine effects
        const shines = document.querySelectorAll('.service-card-shine');
        shines.forEach(shine => {
            shine.style.display = 'none';
        });
        
        // Simplify gradient animations
        const gradients = document.querySelectorAll('.service-card-gradient-bg');
        gradients.forEach(gradient => {
            gradient.style.animation = 'none';
            gradient.style.background = 'transparent';
        });
        
        // Disable hero floating elements
        const heroFloating = document.querySelectorAll('.hero-floating-elements, .floating-shape-2');
        heroFloating.forEach(element => {
            element.style.display = 'none';
        });
        
        // Simplify icon animations
        const icons = document.querySelectorAll('.service-icon-animated');
        icons.forEach(icon => {
            icon.style.animation = 'none';
        });
        
        // Optimize testimonial card animations
        const testimonialCards = document.querySelectorAll('.testimonial-card, .comment-card');
        testimonialCards.forEach(card => {
            card.style.animation = 'simple-fade-in 0.3s ease-out forwards';
        });
        
        // Add performance optimization CSS
        this.addPerformanceCSS();
        
        // Continue monitoring to track improvement
        // Don't stop monitoring completely
        console.log('AnimationPerformanceMonitor: Performance optimizations applied');
    }
    
    addPerformanceCSS() {
        // Check if style already exists
        if (document.getElementById('performance-optimization-styles')) {
            return;
        }
        
        const style = document.createElement('style');
        style.id = 'performance-optimization-styles';
        style.textContent = `
            .reduced-animations .service-card-3d .service-card {
                transform: none !important;
                transition: box-shadow 0.2s ease, border-color 0.2s ease !important;
                will-change: auto !important;
            }
            
            .reduced-animations .service-card-3d .service-card:hover {
                transform: translateY(-4px) !important;
            }
            
            .reduced-animations .service-card-shine {
                display: none !important;
            }
            
            .reduced-animations .service-card-gradient-bg {
                animation: none !important;
                background: transparent !important;
            }
            
            .reduced-animations .service-icon-animated {
                animation: none !important;
                transition: transform 0.2s ease !important;
            }
            
            .reduced-animations .testimonial-card,
            .reduced-animations .comment-card {
                animation: simple-fade-in 0.3s ease-out forwards !important;
            }
            
            @keyframes simple-fade-in {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            .reduced-animations .hero-section::before,
            .reduced-animations .hero-section::after,
            .reduced-animations .floating-shape-2 {
                animation: none !important;
                display: none !important;
            }
            
            .reduced-animations .star-rating input:checked ~ label {
                animation: none !important;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Public method to get current FPS
    getFPS() {
        return this.fps;
    }
    
    // Public method to get average FPS
    getAverageFPS() {
        if (this.fpsHistory.length === 0) return 60;
        
        const sum = this.fpsHistory.reduce((a, b) => a + b, 0);
        return sum / this.fpsHistory.length;
    }
    
    // Public method to get performance stats
    getPerformanceStats() {
        return {
            currentFPS: this.fps,
            averageFPS: this.getAverageFPS(),
            isOptimized: this.hasOptimized,
            isMonitoring: this.isMonitoring,
            fpsHistory: [...this.fpsHistory]
        };
    }
    
    // Public method to stop monitoring
    stopMonitoring() {
        this.isMonitoring = false;
        console.log('AnimationPerformanceMonitor: Monitoring stopped');
    }
    
    // Public method to restart monitoring
    restartMonitoring() {
        if (!this.isMonitoring && !this.hasOptimized) {
            this.isMonitoring = true;
            this.frameCount = 0;
            this.lastTime = performance.now();
            this.monitorFrame();
            console.log('AnimationPerformanceMonitor: Monitoring restarted');
        }
    }
}

/**
 * ScrollAnimationController - Handles scroll-triggered entrance animations
 */
class ScrollAnimationController {
    constructor() {
        this.cards = [];
        this.observer = null;
        this.isInitialized = false;
        
        this.options = {
            threshold: 0.2,
            rootMargin: '0px 0px -50px 0px'
        };
        
        this.init();
    }
    
    init() {
        if (this.isInitialized) return;
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAnimations());
        } else {
            this.setupAnimations();
        }
        
        this.isInitialized = true;
    }
    
    setupAnimations() {
        // Find all service cards
        this.cards = document.querySelectorAll('.service-card');
        
        if (this.cards.length === 0) {
            return;
        }
        
        // Check for Intersection Observer support
        if (!('IntersectionObserver' in window)) {
            this.fallbackAnimation();
            return;
        }
        
        // Setup Intersection Observer
        this.setupIntersectionObserver();
        
        // Add animated class to cards
        this.cards.forEach(card => {
            card.classList.add('service-card-animated');
        });
    }
    
    setupIntersectionObserver() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    this.observer.unobserve(entry.target);
                }
            });
        }, this.options);
        
        // Observe all service cards
        this.cards.forEach(card => {
            this.observer.observe(card);
        });
    }
    
    fallbackAnimation() {
        // Immediate animation for browsers without Intersection Observer
        this.cards.forEach(card => {
            card.classList.add('service-card-animated', 'in-view');
        });
    }
    
    // Public method to destroy observer
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        
        this.cards = [];
        this.isInitialized = false;
    }
}

/**
 * Initialize all card animations
 */
class AboutCardAnimationsManager {
    constructor() {
        this.animators = [];
        this.performanceMonitor = null;
        this.scrollController = null;
        this.featureDetector = null;
        this.isInitialized = false;
        
        this.init();
    }
    
    init() {
        if (this.isInitialized) return;
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
        
        this.isInitialized = true;
    }
    
    setup() {
        // Initialize feature detector first
        this.featureDetector = new BrowserFeatureDetector();
        window.browserFeatureDetector = this.featureDetector;
        
        // Check if animations should be enabled
        if (!this.shouldEnableAnimations()) {
            console.log('AboutCardAnimations: Animations disabled due to browser limitations');
            return;
        }
        
        // Initialize performance monitor
        this.performanceMonitor = new AnimationPerformanceMonitor();
        
        // Initialize scroll animations
        this.scrollController = new ScrollAnimationController();
        
        // Initialize 3D animators for each card
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(card => {
            const animator = new ServiceCardAnimator(card, this.featureDetector);
            this.animators.push(animator);
        });
        
        // Apply GPU acceleration hints to animated elements
        this.applyGPUAcceleration();
        
        // Optimize animation timing for 60fps
        this.optimizeAnimationTiming();
        
        console.log(`AboutCardAnimations: Initialized ${this.animators.length} card animators`);
    }
    
    shouldEnableAnimations() {
        // Check for minimum browser requirements
        const features = this.featureDetector.getFeatures();
        const browser = this.featureDetector.getBrowser();
        
        // Disable animations in IE11 and older
        if (browser.name === 'ie' && browser.version < 12) {
            return false;
        }
        
        // Require at least CSS transitions for basic animations
        if (!features.cssTransitions) {
            return false;
        }
        
        return true;
    }
    
    applyGPUAcceleration() {
        // Apply GPU acceleration to service cards
        const serviceCards = document.querySelectorAll('.service-card, .testimonial-card, .comment-card');
        serviceCards.forEach(card => {
            card.style.transform = 'translateZ(0)';
            card.style.backfaceVisibility = 'hidden';
            card.style.webkitBackfaceVisibility = 'hidden';
        });
        
        // Apply to buttons
        const buttons = document.querySelectorAll('.hero-cta, .btn-animated, .btn-primary, .testimonial-submit-btn');
        buttons.forEach(button => {
            button.style.transform = 'translateZ(0)';
            button.style.backfaceVisibility = 'hidden';
        });
        
        console.log('AboutCardAnimations: GPU acceleration applied');
    }
    
    optimizeAnimationTiming() {
        // Limit concurrent animations by adjusting delays
        const serviceCards = document.querySelectorAll('.service-card');
        const maxConcurrent = 3; // Maximum 3 cards animating at once
        
        serviceCards.forEach((card, index) => {
            const delay = Math.floor(index / maxConcurrent) * 0.2;
            card.style.animationDelay = `${delay}s`;
        });
        
        // Same for testimonial cards
        const testimonialCards = document.querySelectorAll('.testimonial-card, .comment-card');
        testimonialCards.forEach((card, index) => {
            const delay = Math.floor(index / maxConcurrent) * 0.2;
            card.style.animationDelay = `${delay}s`;
        });
        
        console.log('AboutCardAnimations: Animation timing optimized for 60fps');
    }
    
    // Public method to get performance stats
    getPerformanceStats() {
        if (this.performanceMonitor) {
            return this.performanceMonitor.getPerformanceStats();
        }
        return null;
    }
    
    // Public method to manually trigger performance optimization
    optimizePerformance() {
        if (this.performanceMonitor && !this.performanceMonitor.hasOptimized) {
            this.performanceMonitor.optimizePerformance();
        }
    }
    
    // Public method to destroy all animations
    destroy() {
        // Destroy all animators
        this.animators.forEach(animator => animator.destroy());
        this.animators = [];
        
        // Stop performance monitoring
        if (this.performanceMonitor) {
            this.performanceMonitor.stopMonitoring();
            this.performanceMonitor = null;
        }
        
        // Destroy scroll controller
        if (this.scrollController) {
            this.scrollController.destroy();
            this.scrollController = null;
        }
        
        this.isInitialized = false;
    }
}

// Auto-initialize when script loads
let aboutCardAnimationsManager;

(function() {
    aboutCardAnimationsManager = new AboutCardAnimationsManager();
    
    // Expose to global scope for debugging
    window.AboutCardAnimations = aboutCardAnimationsManager;
    
    // Expose performance monitoring API
    window.AboutCardAnimations.getPerformanceStats = function() {
        return aboutCardAnimationsManager.getPerformanceStats();
    };
    
    window.AboutCardAnimations.optimizePerformance = function() {
        aboutCardAnimationsManager.optimizePerformance();
    };
})();

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
    if (document.hidden && aboutCardAnimationsManager && aboutCardAnimationsManager.performanceMonitor) {
        aboutCardAnimationsManager.performanceMonitor.stopMonitoring();
    } else if (!document.hidden && aboutCardAnimationsManager && aboutCardAnimationsManager.performanceMonitor) {
        if (aboutCardAnimationsManager.performanceMonitor.shouldMonitorPerformance() && !aboutCardAnimationsManager.performanceMonitor.hasOptimized) {
            aboutCardAnimationsManager.performanceMonitor.restartMonitoring();
        }
    }
});

// Handle reduced motion preference
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    console.log('AboutCardAnimations: Reduced motion detected, disabling 3D effects');
    document.body.classList.add('reduced-motion');
}

// Listen for changes to reduced motion preference
if (window.matchMedia) {
    try {
        const motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        // Create handler function
        const handleMotionChange = function(e) {
            if (e.matches) {
                console.log('AboutCardAnimations: Reduced motion enabled');
                document.body.classList.add('reduced-motion');
            } else {
                console.log('AboutCardAnimations: Reduced motion disabled');
                document.body.classList.remove('reduced-motion');
            }
        };
        
        // Modern browsers (addEventListener)
        if (motionMediaQuery.addEventListener) {
            motionMediaQuery.addEventListener('change', handleMotionChange);
        }
        // Older browsers (addListener)
        else if (motionMediaQuery.addListener) {
            motionMediaQuery.addListener(handleMotionChange);
        }
        // Fallback for very old browsers
        else {
            console.log('AboutCardAnimations: matchMedia listener not supported');
        }
    } catch (e) {
        console.warn('AboutCardAnimations: Error setting up motion preference listener', e);
    }
}

/**
 * TestimonialCardAnimator - Handles testimonial card entrance animations
 */
class TestimonialCardAnimator {
    constructor() {
        this.cards = [];
        this.observer = null;
        this.isInitialized = false;
        
        this.options = {
            threshold: 0.15,
            rootMargin: '0px 0px -30px 0px'
        };
        
        this.init();
    }
    
    init() {
        if (this.isInitialized) return;
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAnimations());
        } else {
            this.setupAnimations();
        }
        
        this.isInitialized = true;
    }
    
    setupAnimations() {
        // Find all testimonial cards (both .testimonial-card and .comment-card)
        this.cards = document.querySelectorAll('.testimonial-card, .comment-card');
        
        if (this.cards.length === 0) {
            return;
        }
        
        // Check for Intersection Observer support
        if (!('IntersectionObserver' in window)) {
            this.fallbackAnimation();
            return;
        }
        
        // Setup Intersection Observer
        this.setupIntersectionObserver();
    }
    
    setupIntersectionObserver() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add in-view class to trigger animation
                    entry.target.classList.add('in-view');
                    
                    // Unobserve after animation starts
                    this.observer.unobserve(entry.target);
                }
            });
        }, this.options);
        
        // Observe all testimonial cards
        this.cards.forEach(card => {
            this.observer.observe(card);
        });
        
        console.log(`TestimonialCardAnimator: Observing ${this.cards.length} testimonial cards`);
    }
    
    fallbackAnimation() {
        // Immediate animation for browsers without Intersection Observer
        this.cards.forEach(card => {
            card.classList.add('in-view');
        });
        
        console.log('TestimonialCardAnimator: Using fallback animation (no IntersectionObserver)');
    }
    
    // Public method to destroy observer
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        
        this.cards = [];
        this.isInitialized = false;
    }
    
    // Public method to refresh (useful if cards are dynamically added)
    refresh() {
        this.destroy();
        this.isInitialized = false;
        this.init();
    }
}

// Update AboutCardAnimationsManager to include testimonial animations
(function() {
    // Store original setup method
    const originalSetup = AboutCardAnimationsManager.prototype.setup;
    
    // Override setup method to include testimonial animations
    AboutCardAnimationsManager.prototype.setup = function() {
        // Call original setup
        originalSetup.call(this);
        
        // Initialize testimonial card animations
        this.testimonialAnimator = new TestimonialCardAnimator();
        
        console.log('AboutCardAnimations: Testimonial card animations initialized');
    };
    
    // Store original destroy method
    const originalDestroy = AboutCardAnimationsManager.prototype.destroy;
    
    // Override destroy method to include testimonial cleanup
    AboutCardAnimationsManager.prototype.destroy = function() {
        // Destroy testimonial animator
        if (this.testimonialAnimator) {
            this.testimonialAnimator.destroy();
            this.testimonialAnimator = null;
        }
        
        // Call original destroy
        originalDestroy.call(this);
    };
})();

// Expose TestimonialCardAnimator to global scope for debugging
window.TestimonialCardAnimator = TestimonialCardAnimator;

