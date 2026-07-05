/**
 * Advanced Performance Loader
 * Implements lazy loading, prefetch, preload, and CDN optimization
 * Modern performance techniques for mobile optimization
 */

class AdvancedPerformanceLoader {
    constructor(options = {}) {
        this.options = {
            lazyLoadThreshold: options.lazyLoadThreshold || '50px',
            prefetchDelay: options.prefetchDelay || 500,
            enableWebP: options.enableWebP !== false,
            enablePrefetch: options.enablePrefetch !== false,
            enablePreload: options.enablePreload !== false,
            debug: options.debug || false
        };

        this.supportsWebP = false;
        this.imageObserver = null;
        this.prefetchObserver = null;
        this.loadedResources = new Set();

        this.init();
    }

    /**
     * Initialize performance loader
     */
    async init() {
        this.log('Initializing Advanced Performance Loader...');

        // Check WebP support
        this.supportsWebP = await this.checkWebPSupport();
        this.log('WebP support:', this.supportsWebP);

        // Setup lazy loading
        this.setupLazyLoading();

        // Setup prefetching
        if (this.options.enablePrefetch) {
            this.setupPrefetching();
        }

        // Setup critical resource preloading
        if (this.options.enablePreload) {
            this.preloadCriticalResources();
        }

        // Setup DNS prefetch for external domains
        this.setupDNSPrefetch();

        // Optimize images
        this.optimizeImages();

        // Monitor network conditions
        this.monitorNetworkConditions();
    }

    /**
     * Check WebP support
     */
    checkWebPSupport() {
        return new Promise(resolve => {
            const webP = new Image();
            webP.onload = webP.onerror = () => {
                resolve(webP.height === 2);
            };
            webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
        });
    }

    /**
     * Setup lazy loading for images
     */
    setupLazyLoading() {
        this.log('Setting up lazy loading...');

        // Use native lazy loading if available
        if ('loading' in HTMLImageElement.prototype) {
            this.log('Using native lazy loading');
            const images = document.querySelectorAll('img[data-src]');

            images.forEach(img => {
                img.src = img.dataset.src;
                img.loading = 'lazy';
                img.removeAttribute('data-src');
            });

            return;
        }

        // Fallback to Intersection Observer
        if ('IntersectionObserver' in window) {
            this.log('Using IntersectionObserver for lazy loading');

            this.imageObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            this.loadImage(entry.target);
                        }
                    });
                },
                {
                    rootMargin: this.options.lazyLoadThreshold,
                    threshold: 0.01
                }
            );

            const images = document.querySelectorAll('img[data-src], img[loading="lazy"]');
            images.forEach(img => this.imageObserver.observe(img));
        } else {
            // Fallback: load all images immediately
            this.log('No lazy loading support, loading all images');
            const images = document.querySelectorAll('img[data-src]');
            images.forEach(img => this.loadImage(img));
        }
    }

    /**
     * Load individual image
     */
    loadImage(img) {
        if (!img || !img.dataset.src) return;

        this.log('Loading image:', img.dataset.src);

        // Create new image to preload
        const tempImg = new Image();

        tempImg.onload = () => {
            img.src = tempImg.src;
            img.classList.add('loaded');
            img.removeAttribute('data-src');

            if (this.imageObserver) {
                this.imageObserver.unobserve(img);
            }

            // Dispatch load event
            img.dispatchEvent(new Event('lazyloaded'));
        };

        tempImg.onerror = () => {
            this.log('Error loading image:', img.dataset.src);
            img.classList.add('error');
        };

        // Use WebP if supported and available
        let src = img.dataset.src;
        if (this.supportsWebP && img.dataset.srcWebp) {
            src = img.dataset.srcWebp;
        }

        tempImg.src = src;
    }

    /**
     * Setup prefetching for next sections
     */
    setupPrefetching() {
        this.log('Setting up prefetching...');

        if (!('IntersectionObserver' in window)) {
            this.log('IntersectionObserver not supported, skipping prefetch');
            return;
        }

        this.prefetchObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            this.prefetchSection(entry.target);
                        }, this.options.prefetchDelay);
                    }
                });
            },
            {
                rootMargin: '200px 0px',
                threshold: 0.01
            }
        );

        const sections = document.querySelectorAll('section[data-prefetch]');
        sections.forEach(section => this.prefetchObserver.observe(section));
    }

    /**
     * Prefetch resources for a section
     */
    prefetchSection(section) {
        this.log('Prefetching section:', section);

        // Find images in next section
        const images = section.querySelectorAll('img[data-src]');

        images.forEach(img => {
            if (!this.loadedResources.has(img.dataset.src)) {
                this.prefetchResource(img.dataset.src, 'image');
            }
        });

        // Find scripts
        const scripts = section.querySelectorAll('[data-prefetch-script]');
        scripts.forEach(script => {
            const src = script.dataset.prefetchScript;
            if (src && !this.loadedResources.has(src)) {
                this.prefetchResource(src, 'script');
            }
        });

        // Unobserve after prefetching
        if (this.prefetchObserver) {
            this.prefetchObserver.unobserve(section);
        }
    }

    /**
     * Prefetch individual resource
     */
    prefetchResource(url, type = 'image') {
        if (this.loadedResources.has(url)) return;

        this.log('Prefetching:', url, type);

        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = url;
        link.as = type;

        document.head.appendChild(link);
        this.loadedResources.add(url);
    }

    /**
     * Preload critical resources
     */
    preloadCriticalResources() {
        this.log('Preloading critical resources...');

        // Find resources marked for preload
        const preloadElements = document.querySelectorAll('[data-preload]');

        preloadElements.forEach(element => {
            const url = element.dataset.preload;
            const type = element.dataset.preloadType || this.detectResourceType(url);

            if (url && !this.loadedResources.has(url)) {
                this.preloadResource(url, type);
            }
        });

        // Preload hero images
        const heroImages = document.querySelectorAll('.hero-bg-image, .hero-premium img');
        heroImages.forEach(img => {
            const src = img.src || img.dataset.src;
            if (src && !this.loadedResources.has(src)) {
                this.preloadResource(src, 'image');
            }
        });
    }

    /**
     * Preload individual resource
     */
    preloadResource(url, type = 'image') {
        if (this.loadedResources.has(url)) return;

        this.log('Preloading:', url, type);

        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = url;
        link.as = type;

        if (type === 'font') {
            link.crossOrigin = 'anonymous';
        }

        document.head.appendChild(link);
        this.loadedResources.add(url);
    }

    /**
     * Setup DNS prefetch
     */
    setupDNSPrefetch() {
        this.log('Setting up DNS prefetch...');

        const externalDomains = [
            'fonts.googleapis.com',
            'fonts.gstatic.com',
            'cdn.jsdelivr.net',
            'cdnjs.cloudflare.com'
        ];

        externalDomains.forEach(domain => {
            // Check if already exists
            const existing = document.querySelector(`link[href*="${domain}"]`);
            if (!existing) {
                const link = document.createElement('link');
                link.rel = 'dns-prefetch';
                link.href = `//${domain}`;
                document.head.appendChild(link);

                // Also add preconnect for critical domains
                if (domain.includes('fonts')) {
                    const preconnect = document.createElement('link');
                    preconnect.rel = 'preconnect';
                    preconnect.href = `https://${domain}`;
                    preconnect.crossOrigin = 'anonymous';
                    document.head.appendChild(preconnect);
                }
            }
        });
    }

    /**
     * Optimize images
     */
    optimizeImages() {
        this.log('Optimizing images...');

        const images = document.querySelectorAll('img:not([width]), img:not([height])');

        images.forEach(img => {
            // Add dimensions to prevent layout shift
            if (!img.width && !img.height) {
                const rect = img.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    img.setAttribute('width', Math.round(rect.width));
                    img.setAttribute('height', Math.round(rect.height));
                }
            }

            // Add decoding async for better performance
            if ('decoding' in img) {
                img.decoding = 'async';
            }
        });
    }

    /**
     * Monitor network conditions
     */
    monitorNetworkConditions() {
        if (!('connection' in navigator)) return;

        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

        if (!connection) return;

        this.log('Monitoring network conditions...');
        this.log('Connection type:', connection.effectiveType);
        this.log('Downlink:', connection.downlink, 'Mbps');

        // Adjust quality based on connection
        if (connection.saveData || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            this.log('Save-Data mode or slow connection detected, reducing quality');
            document.body.classList.add('low-bandwidth');

            // Disable some animations
            document.documentElement.style.setProperty('--transition-fast', '0.1s');
            document.documentElement.style.setProperty('--transition-normal', '0.2s');
        }

        // Listen for connection changes
        connection.addEventListener('change', () => {
            this.log('Connection changed:', connection.effectiveType);
        });
    }

    /**
     * Detect resource type from URL
     */
    detectResourceType(url) {
        const ext = url.split('.').pop().toLowerCase().split('?')[0];

        const typeMap = {
            'jpg': 'image',
            'jpeg': 'image',
            'png': 'image',
            'gif': 'image',
            'webp': 'image',
            'svg': 'image',
            'js': 'script',
            'css': 'style',
            'woff': 'font',
            'woff2': 'font',
            'ttf': 'font',
            'eot': 'font'
        };

        return typeMap[ext] || 'fetch';
    }

    /**
     * Log message (debug mode)
     */
    log(...args) {
        if (this.options.debug) {
            console.log('[AdvancedPerformanceLoader]', ...args);
        }
    }

    /**
     * Destroy and cleanup
     */
    destroy() {
        this.log('Destroying Advanced Performance Loader...');

        if (this.imageObserver) {
            this.imageObserver.disconnect();
        }

        if (this.prefetchObserver) {
            this.prefetchObserver.disconnect();
        }

        this.loadedResources.clear();
    }
}

// Auto-initialize on page load
if (typeof window !== 'undefined') {
    window.AdvancedPerformanceLoader = AdvancedPerformanceLoader;

    // Create global instance
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.performanceLoader = new AdvancedPerformanceLoader({
                debug: false,
                enableWebP: true,
                enablePrefetch: true,
                enablePreload: true
            });
        });
    } else {
        window.performanceLoader = new AdvancedPerformanceLoader({
            debug: false,
            enableWebP: true,
            enablePrefetch: true,
            enablePreload: true
        });
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdvancedPerformanceLoader;
}
