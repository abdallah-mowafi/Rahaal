/**
 * Scroll-Triggered Animation System
 * iOS-style liquid glass professional animations with intersection observer
 * Optimized for performance and accessibility
 */

class ScrollAnimationSystem {
    constructor(options = {}) {
        this.options = {
            // Intersection Observer configuration
            threshold: options.threshold || [0, 0.1, 0.25, 0.5, 0.75, 1.0],
            rootMargin: options.rootMargin || '-10% 0px -10% 0px',
            
            // Animation configuration
            staggerDelay: options.staggerDelay || 100,
            animationDuration: options.animationDuration || 600,
            easing: options.easing || 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            
            // Performance options
            enableParallax: options.enableParallax !== false,
            respectReducedMotion: options.respectReducedMotion !== false,
            enableDebug: options.enableDebug || false,
            
            // Selectors
            animateSelector: options.animateSelector || '[data-animate]',
            parallaxSelector: options.parallaxSelector || '[data-parallax]',
            staggerSelector: options.staggerSelector || '[data-stagger]'
        };

        this.observers = new Map();
        this.animatedElements = new Set();
        this.parallaxElements = new Map();
        this.isReducedMotion = false;
        this.isInitialized = false;
        
        this.init();
    }

    /**
     * Initialize the animation system
     */
    init() {
        if (this.isInitialized) return;
        
        // Check for reduced motion preference
        this.checkReducedMotion();
        
        // Set up intersection observers
        this.setupIntersectionObserver();
        
        // Initialize parallax if enabled
        if (this.options.enableParallax && !this.isReducedMotion) {
            this.setupParallaxObserver();
        }
        
        // Scan for existing elements
        this.scanForElements();
        
        // Set up event listeners
        this.setupEventListeners();
        
        this.isInitialized = true;
        
        if (this.options.enableDebug) {
            console.log('ScrollAnimationSystem initialized', this.options);
        }
    }

    /**
     * Check for reduced motion preference
     */
    checkReducedMotion() {
        if (!this.options.respectReducedMotion) return;
        
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Listen for changes in motion preference
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            this.isReducedMotion = e.matches;
            if (this.isReducedMotion) {
                this.disableAnimations();
            }
        });
    }

    /**
     * Set up main intersection observer for animations
     */
    setupIntersectionObserver() {
        const animationObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => this.handleIntersection(entry));
        }, {
            threshold: this.options.threshold,
            rootMargin: this.options.rootMargin
        });

        this.observers.set('animation', animationObserver);
    }

    /**
     * Set up parallax intersection observer
     */
    setupParallaxObserver() {
        const parallaxObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => this.handleParallaxIntersection(entry));
        }, {
            threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
            rootMargin: '0px'
        });

        this.observers.set('parallax', parallaxObserver);
    }

    /**
     * Scan for elements that need animation
     */
    scanForElements() {
        // Scan for animation elements
        const animateElements = document.querySelectorAll(this.options.animateSelector);
        animateElements.forEach(element => this.observeElement(element));

        // Scan for parallax elements
        if (this.options.enableParallax && !this.isReducedMotion) {
            const parallaxElements = document.querySelectorAll(this.options.parallaxSelector);
            parallaxElements.forEach(element => this.observeParallaxElement(element));
        }

        // Scan for stagger groups
        const staggerGroups = document.querySelectorAll(this.options.staggerSelector);
        staggerGroups.forEach(group => this.setupStaggerGroup(group));
    }

    /**
     * Observe an element for animations
     */
    observeElement(element) {
        if (!element || this.animatedElements.has(element)) return;

        // Prepare element for animation
        this.prepareElement(element);
        
        // Start observing
        const observer = this.observers.get('animation');
        if (observer) {
            observer.observe(element);
        }
    }

    /**
     * Observe an element for parallax effects
     */
    observeParallaxElement(element) {
        if (!element || this.parallaxElements.has(element)) return;

        const parallaxData = {
            element,
            speed: parseFloat(element.dataset.parallaxSpeed) || 0.5,
            direction: element.dataset.parallaxDirection || 'vertical',
            intensity: element.dataset.parallaxIntensity || 'medium',
            offset: 0,
            lastUpdate: 0,
            isVisible: false
        };

        // Adjust speed based on intensity
        switch (parallaxData.intensity) {
            case 'subtle':
                parallaxData.speed *= 0.3;
                break;
            case 'medium':
                parallaxData.speed *= 0.6;
                break;
            case 'strong':
                parallaxData.speed *= 1.0;
                break;
        }

        // Set up performance optimizations
        element.style.willChange = 'transform';
        element.style.backfaceVisibility = 'hidden';
        element.style.perspective = '1000px';

        this.parallaxElements.set(element, parallaxData);
        
        const observer = this.observers.get('parallax');
        if (observer) {
            observer.observe(element);
        }
    }

    /**
     * Set up stagger group animations
     */
    setupStaggerGroup(group) {
        const children = group.querySelectorAll('[data-animate]');
        const staggerDelay = parseInt(group.dataset.staggerDelay) || this.options.staggerDelay;
        
        children.forEach((child, index) => {
            const delay = index * staggerDelay;
            child.style.setProperty('--animation-delay', `${delay}ms`);
            child.dataset.staggerIndex = index;
        });
    }

    /**
     * Prepare element for animation
     */
    prepareElement(element) {
        const animationType = element.dataset.animate || 'fade-up';
        const duration = element.dataset.animationDuration || this.options.animationDuration;
        const delay = element.dataset.animationDelay || 0;
        const easing = element.dataset.animationEasing || this.options.easing;

        // Set CSS custom properties
        element.style.setProperty('--animation-duration', `${duration}ms`);
        element.style.setProperty('--animation-delay', `${delay}ms`);
        element.style.setProperty('--animation-easing', easing);

        // Add initial state class
        element.classList.add('animate-initial', `animate-${animationType}`);
        
        // Mark as prepared
        element.dataset.animationPrepared = 'true';
    }

    /**
     * Handle intersection for animation elements
     */
    handleIntersection(entry) {
        const element = entry.target;
        const isVisible = entry.isIntersecting && entry.intersectionRatio > 0.1;

        if (isVisible && !this.animatedElements.has(element)) {
            this.triggerAnimation(element);
        }
    }

    /**
     * Handle intersection for parallax elements
     */
    handleParallaxIntersection(entry) {
        const element = entry.target;
        const parallaxData = this.parallaxElements.get(element);
        
        if (!parallaxData) return;

        parallaxData.isVisible = entry.isIntersecting;
        
        if (entry.isIntersecting) {
            // Initialize parallax effect
            this.updateParallax(element, parallaxData, entry.intersectionRatio);
            element.classList.add('parallax-active');
        } else {
            // Clean up when not visible
            element.style.willChange = 'auto';
            element.classList.remove('parallax-active');
        }
    }

    /**
     * Trigger animation for an element
     */
    triggerAnimation(element) {
        if (this.isReducedMotion) {
            element.classList.add('animate-complete');
            return;
        }

        // Add animation class
        element.classList.add('animate-active');
        
        // Mark as animated
        this.animatedElements.add(element);

        // Handle animation completion
        const duration = parseInt(element.style.getPropertyValue('--animation-duration')) || this.options.animationDuration;
        const delay = parseInt(element.style.getPropertyValue('--animation-delay')) || 0;
        
        setTimeout(() => {
            element.classList.add('animate-complete');
            element.classList.remove('animate-active');
            
            // Dispatch custom event
            element.dispatchEvent(new CustomEvent('animationComplete', {
                detail: { element, animationType: element.dataset.animate }
            }));
        }, duration + delay);

        if (this.options.enableDebug) {
            console.log('Animation triggered for element:', element);
        }
    }

    /**
     * Update parallax effect with advanced calculations
     */
    updateParallax(element, parallaxData, intersectionRatio) {
        if (this.isReducedMotion) return;

        const { speed, direction } = parallaxData;
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const elementCenter = rect.top + rect.height / 2;
        const viewportCenter = windowHeight / 2;
        
        // Calculate distance from viewport center (-1 to 1)
        const distanceFromCenter = (elementCenter - viewportCenter) / viewportCenter;
        
        // Apply easing for smoother parallax
        const easedDistance = this.easeParallax(distanceFromCenter);
        
        // Calculate offset based on speed and direction
        let offset = easedDistance * speed * 50; // Reduced intensity for subtlety
        
        // Apply performance optimizations
        offset = Math.round(offset * 100) / 100; // Round to 2 decimal places
        
        let transform = '';
        if (direction === 'vertical') {
            transform = `translate3d(0, ${offset}px, 0)`;
        } else if (direction === 'horizontal') {
            transform = `translate3d(${offset}px, 0, 0)`;
        } else if (direction === 'both') {
            const horizontalOffset = offset * 0.5;
            transform = `translate3d(${horizontalOffset}px, ${offset}px, 0)`;
        } else if (direction === 'scale') {
            const scale = 1 + (offset * 0.001); // Very subtle scaling
            transform = `translate3d(0, 0, 0) scale(${scale})`;
        } else if (direction === 'rotate') {
            const rotation = offset * 0.1; // Very subtle rotation
            transform = `translate3d(0, 0, 0) rotate(${rotation}deg)`;
        }

        // Apply transform with hardware acceleration
        element.style.transform = transform;
        parallaxData.offset = offset;
        
        // Update will-change property for performance
        if (Math.abs(offset) > 0.1) {
            element.style.willChange = 'transform';
        } else {
            element.style.willChange = 'auto';
        }
    }

    /**
     * Easing function for smoother parallax
     */
    easeParallax(t) {
        // Cubic easing for smooth parallax motion
        return t < 0 ? -Math.pow(-t, 1.5) : Math.pow(t, 1.5);
    }

    /**
     * Add new element to be animated
     */
    addElement(element, options = {}) {
        if (!element) return;

        // Apply options to element
        Object.keys(options).forEach(key => {
            element.dataset[key] = options[key];
        });

        this.observeElement(element);
    }

    /**
     * Remove element from observation
     */
    removeElement(element) {
        if (!element) return;

        // Remove from observers
        this.observers.forEach(observer => {
            observer.unobserve(element);
        });

        // Clean up tracking
        this.animatedElements.delete(element);
        this.parallaxElements.delete(element);
    }

    /**
     * Disable all animations (for reduced motion)
     */
    disableAnimations() {
        document.querySelectorAll('[data-animate]').forEach(element => {
            element.classList.add('animate-complete');
            element.classList.remove('animate-initial', 'animate-active');
        });

        // Clear parallax transforms
        this.parallaxElements.forEach((data, element) => {
            element.style.transform = '';
        });
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Handle dynamic content
        const mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        this.scanNewElement(node);
                    }
                });
            });
        });

        mutationObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAnimations();
            } else {
                this.resumeAnimations();
            }
        });

        // Set up smooth parallax scroll handling
        if (this.options.enableParallax && !this.isReducedMotion) {
            this.setupParallaxScrollHandler();
        }

        // Handle resize events for parallax recalculation
        window.addEventListener('resize', this.debounce(() => {
            this.recalculateParallax();
        }, 250));
    }

    /**
     * Set up parallax scroll handler with performance optimizations
     */
    setupParallaxScrollHandler() {
        let ticking = false;
        let lastScrollY = window.scrollY;

        const updateParallaxElements = () => {
            const currentScrollY = window.scrollY;
            const scrollDelta = currentScrollY - lastScrollY;
            
            // Only update if scroll delta is significant enough
            if (Math.abs(scrollDelta) < 1) {
                ticking = false;
                return;
            }

            this.parallaxElements.forEach((data, element) => {
                if (data.isVisible) {
                    const now = performance.now();
                    // Throttle updates to 60fps max
                    if (now - data.lastUpdate > 16) {
                        const rect = element.getBoundingClientRect();
                        const isInViewport = rect.bottom >= 0 && rect.top <= window.innerHeight;
                        
                        if (isInViewport) {
                            this.updateParallaxSmooth(element, data);
                            data.lastUpdate = now;
                        }
                    }
                }
            });

            lastScrollY = currentScrollY;
            ticking = false;
        };

        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(updateParallaxElements);
                ticking = true;
            }
        };

        // Use passive listener for better performance
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /**
     * Smooth parallax update for scroll events
     */
    updateParallaxSmooth(element, parallaxData) {
        if (this.isReducedMotion) return;

        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const elementTop = rect.top;
        const elementHeight = rect.height;
        
        // Calculate progress through viewport (0 to 1)
        const progress = Math.max(0, Math.min(1, 
            (windowHeight - elementTop) / (windowHeight + elementHeight)
        ));
        
        const { speed, direction, intensity } = parallaxData;
        
        // Calculate offset with easing
        let offset = (progress - 0.5) * speed * 100;
        offset = this.easeParallax(offset / 50) * 50; // Normalize and ease
        
        // Apply intensity modifier
        const intensityMultiplier = intensity === 'subtle' ? 0.3 : 
                                   intensity === 'strong' ? 1.0 : 0.6;
        offset *= intensityMultiplier;
        
        // Round for performance
        offset = Math.round(offset * 100) / 100;
        
        let transform = '';
        switch (direction) {
            case 'vertical':
                transform = `translate3d(0, ${offset}px, 0)`;
                break;
            case 'horizontal':
                transform = `translate3d(${offset}px, 0, 0)`;
                break;
            case 'both':
                transform = `translate3d(${offset * 0.5}px, ${offset}px, 0)`;
                break;
            case 'scale':
                const scale = 1 + (offset * 0.001);
                transform = `translate3d(0, 0, 0) scale(${Math.max(0.8, Math.min(1.2, scale))})`;
                break;
            case 'rotate':
                const rotation = offset * 0.05;
                transform = `translate3d(0, 0, 0) rotate(${Math.max(-5, Math.min(5, rotation))}deg)`;
                break;
        }

        element.style.transform = transform;
        parallaxData.offset = offset;
    }

    /**
     * Recalculate parallax on resize
     */
    recalculateParallax() {
        this.parallaxElements.forEach((data, element) => {
            if (data.isVisible) {
                this.updateParallaxSmooth(element, data);
            }
        });
    }

    /**
     * Debounce utility function
     */
    debounce(func, wait) {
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

    /**
     * Scan new element for animation attributes
     */
    scanNewElement(element) {
        // Check if element itself needs animation
        if (element.matches && element.matches(this.options.animateSelector)) {
            this.observeElement(element);
        }

        // Check for parallax
        if (element.matches && element.matches(this.options.parallaxSelector)) {
            this.observeParallaxElement(element);
        }

        // Check for stagger groups
        if (element.matches && element.matches(this.options.staggerSelector)) {
            this.setupStaggerGroup(element);
        }

        // Check children
        const animateChildren = element.querySelectorAll && element.querySelectorAll(this.options.animateSelector);
        if (animateChildren) {
            animateChildren.forEach(child => this.observeElement(child));
        }

        const parallaxChildren = element.querySelectorAll && element.querySelectorAll(this.options.parallaxSelector);
        if (parallaxChildren) {
            parallaxChildren.forEach(child => this.observeParallaxElement(child));
        }
    }

    /**
     * Pause animations (for performance)
     */
    pauseAnimations() {
        this.observers.forEach(observer => {
            observer.disconnect();
        });
    }

    /**
     * Resume animations
     */
    resumeAnimations() {
        this.observers.forEach((observer, type) => {
            if (type === 'animation') {
                document.querySelectorAll(this.options.animateSelector).forEach(element => {
                    if (!this.animatedElements.has(element)) {
                        observer.observe(element);
                    }
                });
            } else if (type === 'parallax') {
                this.parallaxElements.forEach((data, element) => {
                    observer.observe(element);
                });
            }
        });
    }

    /**
     * Get animation state for debugging
     */
    getState() {
        return {
            isInitialized: this.isInitialized,
            isReducedMotion: this.isReducedMotion,
            animatedElements: this.animatedElements.size,
            parallaxElements: this.parallaxElements.size,
            observers: this.observers.size
        };
    }

    /**
     * Clean up resources
     */
    destroy() {
        // Disconnect all observers
        this.observers.forEach(observer => {
            observer.disconnect();
        });

        // Clear collections
        this.observers.clear();
        this.animatedElements.clear();
        this.parallaxElements.clear();

        this.isInitialized = false;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScrollAnimationSystem;
}

// Global initialization
window.ScrollAnimationSystem = ScrollAnimationSystem;

// Auto-initialize if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.scrollAnimationSystem) {
            window.scrollAnimationSystem = new ScrollAnimationSystem();
        }
    });
} else {
    if (!window.scrollAnimationSystem) {
        window.scrollAnimationSystem = new ScrollAnimationSystem();
    }
}