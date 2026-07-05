/**
 * Responsive Utilities for About Page
 * Handles dynamic viewport calculations and cross-browser compatibility
 */

(function() {
    'use strict';

    // Dynamic viewport height calculation for mobile browsers
    function setViewportHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }

    // Debounce function for performance optimization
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

    // Handle orientation change and resize events
    const handleResize = debounce(() => {
        setViewportHeight();
        
        // Trigger custom event for other components
        window.dispatchEvent(new CustomEvent('viewportChanged', {
            detail: {
                width: window.innerWidth,
                height: window.innerHeight,
                orientation: screen.orientation?.angle || 0
            }
        }));
    }, 250);

    // Initialize on DOM content loaded
    document.addEventListener('DOMContentLoaded', function() {
        setViewportHeight();
        
        // Add resize and orientation change listeners
        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleResize);
        
        // Handle safe area insets for devices with notches
        if (CSS.supports('padding: max(0px)')) {
            document.documentElement.classList.add('supports-safe-area');
        }
        
        // Add touch device detection
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            document.documentElement.classList.add('touch-device');
        }
        
        // Add hover capability detection
        if (window.matchMedia('(hover: hover)').matches) {
            document.documentElement.classList.add('hover-capable');
        }
        
        // Handle reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.documentElement.classList.add('reduced-motion');
        }
        
        // Handle high contrast preference
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            document.documentElement.classList.add('high-contrast');
        }
        
        // Handle dark mode preference
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.classList.add('prefers-dark');
        }
        
        // Initialize intersection observer for animations
        initializeAnimations();
        
        // Initialize focus management
        initializeFocusManagement();
        
        // Initialize keyboard navigation
        initializeKeyboardNavigation();
    });

    // Animation initialization with intersection observer
    function initializeAnimations() {
        if ('IntersectionObserver' in window && !document.documentElement.classList.contains('reduced-motion')) {
            const animationObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                        animationObserver.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            // Observe elements with animation classes
            document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right').forEach(el => {
                animationObserver.observe(el);
            });
        }
    }

    // Focus management for accessibility
    function initializeFocusManagement() {
        // Skip link functionality - DISABLED
        /* DISABLED - Skip to main content link
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        skipLink.setAttribute('aria-label', 'Skip to main content');
        document.body.insertBefore(skipLink, document.body.firstChild);
        */

        // Add main content landmark if not exists
        const mainContent = document.querySelector('main') || document.querySelector('.hero-section');
        if (mainContent && !mainContent.id) {
            mainContent.id = 'main-content';
        }

        // Focus trap for modal-like interactions
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Tab') {
                const focusableElements = document.querySelectorAll(
                    'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select, [tabindex]:not([tabindex="-1"])'
                );
                
                const firstFocusable = focusableElements[0];
                const lastFocusable = focusableElements[focusableElements.length - 1];

                if (e.shiftKey && document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        });
    }

    // Keyboard navigation enhancements
    function initializeKeyboardNavigation() {
        // Add keyboard support for service cards and advantage items
        document.querySelectorAll('.service-card, .advantage-item').forEach(card => {
            // Make cards focusable
            if (!card.hasAttribute('tabindex')) {
                card.setAttribute('tabindex', '0');
            }
            
            // Add ARIA labels for better screen reader support
            const title = card.querySelector('.service-title, .advantage-content h4');
            if (title) {
                card.setAttribute('aria-label', title.textContent);
            }
            
            // Handle keyboard activation
            card.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    // Trigger any click handlers or navigation
                    const link = card.querySelector('a');
                    if (link) {
                        link.click();
                    }
                }
            });
        });

        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Set focus to target for accessibility
                    target.setAttribute('tabindex', '-1');
                    target.focus();
                }
            });
        });
    }

    // Performance monitoring
    function initializePerformanceMonitoring() {
        if ('PerformanceObserver' in window) {
            // Monitor layout shifts
            const clsObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        console.log('Layout shift detected:', entry.value);
                    }
                }
            });
            
            try {
                clsObserver.observe({ entryTypes: ['layout-shift'] });
            } catch (e) {
                // Fallback for browsers that don't support layout-shift
                console.log('Layout shift monitoring not supported');
            }

            // Monitor largest contentful paint
            const lcpObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    console.log('LCP:', entry.startTime);
                }
            });
            
            try {
                lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
            } catch (e) {
                console.log('LCP monitoring not supported');
            }
        }
    }

    // Initialize performance monitoring in development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        initializePerformanceMonitoring();
    }

    // Expose utilities globally for other scripts
    window.ResponsiveUtils = {
        setViewportHeight: setViewportHeight,
        debounce: debounce
    };

})();