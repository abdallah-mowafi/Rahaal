/**
 * Performance Optimizer for About Page
 * Optimizes animations, lazy loading, and resource management
 */

class PerformanceOptimizer {
    constructor() {
        this.isLowEndDevice = this.detectLowEndDevice();
        this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.init();
    }

    init() {
        this.optimizeAnimations();
        this.setupLazyLoading();
        this.optimizeScrollPerformance();
        this.setupResourceHints();
        this.monitorPerformance();
    }

    detectLowEndDevice() {
        // Detect low-end devices based on various factors
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const memory = navigator.deviceMemory;
        const cores = navigator.hardwareConcurrency;

        let score = 0;

        // Check memory (if available)
        if (memory) {
            if (memory <= 2) score += 3;
            else if (memory <= 4) score += 1;
        }

        // Check CPU cores
        if (cores) {
            if (cores <= 2) score += 2;
            else if (cores <= 4) score += 1;
        }

        // Check connection
        if (connection) {
            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                score += 3;
            } else if (connection.effectiveType === '3g') {
                score += 1;
            }
        }

        // Check user agent for older devices
        const userAgent = navigator.userAgent.toLowerCase();
        if (userAgent.includes('android 4') || userAgent.includes('iphone os 9')) {
            score += 2;
        }

        return score >= 3;
    }

    optimizeAnimations() {
        if (this.isLowEndDevice || this.prefersReducedMotion) {
            // Disable complex animations on low-end devices
            document.documentElement.style.setProperty('--transition-fast', '0.1s');
            document.documentElement.style.setProperty('--transition-normal', '0.1s');
            document.documentElement.style.setProperty('--transition-slow', '0.1s');

            // Remove parallax effects
            const style = document.createElement('style');
            style.textContent = `
                .hero-section {
                    transform: none !important;
                }
                .service-card:hover,
                .advantage-item:hover,
                .gallery-card:hover {
                    transform: none !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    setupLazyLoading() {
        // Lazy load images with Intersection Observer
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            imageObserver.unobserve(img);
                        }
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            // Observe all images with data-src
            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    optimizeScrollPerformance() {
        let ticking = false;
        let lastScrollY = 0;

        const optimizedScrollHandler = () => {
            const currentScrollY = window.pageYOffset;
            
            // Only process if scroll position changed significantly
            if (Math.abs(currentScrollY - lastScrollY) > 5) {
                this.handleScroll(currentScrollY);
                lastScrollY = currentScrollY;
            }
            
            ticking = false;
        };

        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(optimizedScrollHandler);
                ticking = true;
            }
        };

        // Use passive event listener for better performance
        window.addEventListener('scroll', requestTick, { passive: true });
    }

    handleScroll(scrollY) {
        // Optimize theme toggle button visibility
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            if (scrollY > 100) {
                themeToggle.style.opacity = '0.8';
            } else {
                themeToggle.style.opacity = '1';
            }
        }

        // Hide/show elements based on scroll direction for mobile
        if (window.innerWidth <= 768) {
            const header = document.querySelector('header, .navbar');
            if (header) {
                if (scrollY > this.lastScrollY && scrollY > 100) {
                    header.style.transform = 'translateY(-100%)';
                } else {
                    header.style.transform = 'translateY(0)';
                }
            }
        }

        this.lastScrollY = scrollY;
    }

    setupResourceHints() {
        // Preload critical resources
        const criticalResources = [
            '/css/about-professional.css',
            '/js/theme-switcher.js'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = resource.endsWith('.css') ? 'style' : 'script';
            document.head.appendChild(link);
        });

        // DNS prefetch for external resources
        const externalDomains = [
            'fonts.googleapis.com',
            'fonts.gstatic.com'
        ];

        externalDomains.forEach(domain => {
            const link = document.createElement('link');
            link.rel = 'dns-prefetch';
            link.href = `//${domain}`;
            document.head.appendChild(link);
        });
    }

    monitorPerformance() {
        // Monitor Core Web Vitals
        if ('PerformanceObserver' in window) {
            // Largest Contentful Paint
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                console.log('LCP:', lastEntry.startTime);
            }).observe({ entryTypes: ['largest-contentful-paint'] });

            // First Input Delay
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                entries.forEach(entry => {
                    console.log('FID:', entry.processingStart - entry.startTime);
                });
            }).observe({ entryTypes: ['first-input'] });

            // Cumulative Layout Shift
            new PerformanceObserver((entryList) => {
                let clsValue = 0;
                const entries = entryList.getEntries();
                entries.forEach(entry => {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                });
                console.log('CLS:', clsValue);
            }).observe({ entryTypes: ['layout-shift'] });
        }
    }

    // Public methods for external optimization
    optimizeForDevice() {
        if (this.isLowEndDevice) {
            // Reduce animation complexity
            document.body.classList.add('low-end-device');
            
            // Disable non-essential features
            const style = document.createElement('style');
            style.textContent = `
                .low-end-device .service-card::before,
                .low-end-device .advantage-item::before,
                .low-end-device .hero-section::after {
                    display: none !important;
                }
                .low-end-device * {
                    will-change: auto !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    preloadNextSection() {
        // Preload resources for the next section when user scrolls
        const sections = document.querySelectorAll('section');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const nextSection = entry.target.nextElementSibling;
                    if (nextSection) {
                        // Preload images in next section
                        const images = nextSection.querySelectorAll('img[data-src]');
                        images.forEach(img => {
                            const link = document.createElement('link');
                            link.rel = 'preload';
                            link.href = img.dataset.src;
                            link.as = 'image';
                            document.head.appendChild(link);
                        });
                    }
                }
            });
        }, { threshold: 0.5 });

        sections.forEach(section => observer.observe(section));
    }

    // Memory management
    cleanup() {
        // Clean up event listeners and observers when page unloads
        window.addEventListener('beforeunload', () => {
            // Cancel any pending animations
            const elements = document.querySelectorAll('[style*="animation"]');
            elements.forEach(el => {
                el.style.animation = 'none';
            });
        });
    }
}

// Initialize performance optimizer
document.addEventListener('DOMContentLoaded', () => {
    window.performanceOptimizer = new PerformanceOptimizer();
    window.performanceOptimizer.optimizeForDevice();
    window.performanceOptimizer.preloadNextSection();
    window.performanceOptimizer.cleanup();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceOptimizer;
}