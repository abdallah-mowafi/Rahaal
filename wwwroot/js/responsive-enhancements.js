/**
 * Responsive Enhancements for About Page
 * Handles viewport changes, device orientation, and performance optimizations
 */

(function() {
    'use strict';

    // Viewport height fix for mobile browsers
    function setViewportHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }

    // Debounce function for performance
    function debounce(func, wait) {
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

    // Throttle function for scroll events
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Device detection
    const deviceInfo = {
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
        isTablet: /iPad|Android(?=.*\bMobile\b)(?=.*\b(?:Tablet|Tab)\b)/i.test(navigator.userAgent),
        isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent),
        isAndroid: /Android/.test(navigator.userAgent),
        hasTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
        supportsHover: window.matchMedia('(hover: hover)').matches,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
    };

    // Add device classes to body
    function addDeviceClasses() {
        const body = document.body;
        
        if (deviceInfo.isMobile) body.classList.add('is-mobile');
        if (deviceInfo.isTablet) body.classList.add('is-tablet');
        if (deviceInfo.isIOS) body.classList.add('is-ios');
        if (deviceInfo.isAndroid) body.classList.add('is-android');
        if (deviceInfo.hasTouch) body.classList.add('has-touch');
        if (!deviceInfo.supportsHover) body.classList.add('no-hover');
        if (deviceInfo.prefersReducedMotion) body.classList.add('reduced-motion');
    }

    // Responsive breakpoint management
    const breakpoints = {
        xs: 320,
        sm: 576,
        md: 768,
        lg: 992,
        xl: 1200,
        xxl: 1400
    };

    function getCurrentBreakpoint() {
        const width = window.innerWidth;
        if (width >= breakpoints.xxl) return 'xxl';
        if (width >= breakpoints.xl) return 'xl';
        if (width >= breakpoints.lg) return 'lg';
        if (width >= breakpoints.md) return 'md';
        if (width >= breakpoints.sm) return 'sm';
        return 'xs';
    }

    // Update breakpoint class on body
    function updateBreakpointClass() {
        const body = document.body;
        const currentBreakpoint = getCurrentBreakpoint();
        
        // Remove all breakpoint classes
        Object.keys(breakpoints).forEach(bp => {
            body.classList.remove(`bp-${bp}`);
        });
        
        // Add current breakpoint class
        body.classList.add(`bp-${currentBreakpoint}`);
        
        // Trigger custom event
        window.dispatchEvent(new CustomEvent('breakpointChange', {
            detail: { breakpoint: currentBreakpoint }
        }));
    }

    // Optimize animations based on device capabilities
    function optimizeAnimations() {
        const cards = document.querySelectorAll('.service-card, .advantage-item');
        
        if (deviceInfo.prefersReducedMotion || !deviceInfo.supportsHover) {
            cards.forEach(card => {
                card.style.transition = 'none';
                card.style.transform = 'none';
            });
        }
    }

    // Lazy load background images
    function lazyLoadBackgrounds() {
        const elements = document.querySelectorAll('[data-bg]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const element = entry.target;
                        const bgImage = element.dataset.bg;
                        element.style.backgroundImage = `url(${bgImage})`;
                        element.classList.add('bg-loaded');
                        observer.unobserve(element);
                    }
                });
            });

            elements.forEach(element => imageObserver.observe(element));
        } else {
            // Fallback for older browsers
            elements.forEach(element => {
                const bgImage = element.dataset.bg;
                element.style.backgroundImage = `url(${bgImage})`;
                element.classList.add('bg-loaded');
            });
        }
    }

    // Smooth scroll polyfill for older browsers
    function initSmoothScroll() {
        if (!('scrollBehavior' in document.documentElement.style)) {
            const links = document.querySelectorAll('a[href^="#"]');
            
            links.forEach(link => {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    
                    if (target) {
                        const targetPosition = target.offsetTop;
                        const startPosition = window.pageYOffset;
                        const distance = targetPosition - startPosition;
                        const duration = 800;
                        let start = null;

                        function animation(currentTime) {
                            if (start === null) start = currentTime;
                            const timeElapsed = currentTime - start;
                            const run = ease(timeElapsed, startPosition, distance, duration);
                            window.scrollTo(0, run);
                            if (timeElapsed < duration) requestAnimationFrame(animation);
                        }

                        function ease(t, b, c, d) {
                            t /= d / 2;
                            if (t < 1) return c / 2 * t * t + b;
                            t--;
                            return -c / 2 * (t * (t - 2) - 1) + b;
                        }

                        requestAnimationFrame(animation);
                    }
                });
            });
        }
    }

    // Handle orientation changes
    function handleOrientationChange() {
        // Update viewport height after orientation change
        setTimeout(() => {
            setViewportHeight();
            updateBreakpointClass();
        }, 100);
    }

    // Performance monitoring
    function initPerformanceMonitoring() {
        if ('PerformanceObserver' in window) {
            // Monitor layout shifts
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.hadRecentInput) continue;
                    console.log('Layout shift detected:', entry.value);
                }
            });
            
            observer.observe({ entryTypes: ['layout-shift'] });
        }
    }

    // Accessibility enhancements
    function enhanceAccessibility() {
        // Add skip links - DISABLED
        /* DISABLED - Skip to main content link
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        document.body.insertBefore(skipLink, document.body.firstChild);
        */

        // Enhance focus management
        const focusableElements = document.querySelectorAll(
            'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
        );

        focusableElements.forEach(element => {
            element.addEventListener('focus', function() {
                this.classList.add('focused');
            });

            element.addEventListener('blur', function() {
                this.classList.remove('focused');
            });
        });

        // Add ARIA labels where missing
        const cards = document.querySelectorAll('.service-card, .advantage-item');
        cards.forEach((card, index) => {
            if (!card.getAttribute('aria-label')) {
                const title = card.querySelector('h4, .service-title, .advantage-content h4');
                if (title) {
                    card.setAttribute('aria-label', title.textContent);
                }
            }
            
            // Make cards keyboard accessible
            if (!card.getAttribute('tabindex')) {
                card.setAttribute('tabindex', '0');
            }
            
            // Add keyboard event handlers
            card.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.click();
                }
            });
        });
    }

    // Network-aware loading
    function initNetworkAwareLoading() {
        if ('connection' in navigator) {
            const connection = navigator.connection;
            
            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                document.body.classList.add('slow-connection');
                
                // Disable heavy animations
                const style = document.createElement('style');
                style.textContent = `
                    .service-card, .advantage-item {
                        transition: none !important;
                        animation: none !important;
                    }
                    .service-card::before, .advantage-item::before {
                        display: none !important;
                    }
                `;
                document.head.appendChild(style);
            }
        }
    }

    // Touch gesture enhancements
    function initTouchGestures() {
        if (!deviceInfo.hasTouch) return;

        let startY = 0;
        let startX = 0;

        document.addEventListener('touchstart', function(e) {
            startY = e.touches[0].clientY;
            startX = e.touches[0].clientX;
        }, { passive: true });

        document.addEventListener('touchmove', function(e) {
            const currentY = e.touches[0].clientY;
            const currentX = e.touches[0].clientX;
            const diffY = startY - currentY;
            const diffX = startX - currentX;

            // Prevent horizontal scrolling on mobile
            if (Math.abs(diffX) > Math.abs(diffY)) {
                e.preventDefault();
            }
        }, { passive: false });
    }

    // Initialize all enhancements
    function init() {
        // Set initial viewport height
        setViewportHeight();
        
        // Add device classes
        addDeviceClasses();
        
        // Set initial breakpoint
        updateBreakpointClass();
        
        // Optimize animations
        optimizeAnimations();
        
        // Initialize lazy loading
        lazyLoadBackgrounds();
        
        // Initialize smooth scroll
        initSmoothScroll();
        
        // Enhance accessibility
        enhanceAccessibility();
        
        // Initialize network-aware loading
        initNetworkAwareLoading();
        
        // Initialize touch gestures
        initTouchGestures();
        
        // Initialize performance monitoring
        initPerformanceMonitoring();
        
        // Event listeners
        window.addEventListener('resize', debounce(() => {
            setViewportHeight();
            updateBreakpointClass();
        }, 250));
        
        window.addEventListener('orientationchange', handleOrientationChange);
        
        // Media query listeners
        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotionQuery.addListener(optimizeAnimations);
        
        const hoverQuery = window.matchMedia('(hover: hover)');
        hoverQuery.addListener(() => {
            document.body.classList.toggle('no-hover', !hoverQuery.matches);
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose utilities globally
    window.ResponsiveEnhancements = {
        getCurrentBreakpoint,
        deviceInfo,
        setViewportHeight,
        debounce,
        throttle
    };

})();