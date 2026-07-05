/**
 * Network Condition Optimizer
 * Optimizes animations based on network conditions and loading states
 * Provides fallbacks for slow connections and monitors network changes
 */

class NetworkConditionOptimizer {
    constructor() {
        this.networkInfo = this.getNetworkInfo();
        this.loadingStates = new Map();
        this.optimizationLevel = 0; // 0 = full, 1 = reduced, 2 = minimal
        this.resourceLoadTimes = new Map();
        this.connectionHistory = [];
        
        this.init();
    }

    init() {
        console.log('Network Condition Optimizer initialized');
        console.log('Network info:', this.networkInfo);
        
        this.monitorNetworkChanges();
        this.monitorResourceLoading();
        this.setupConnectionTesting();
        this.applyInitialOptimizations();
    }

    /**
     * Get current network information
     */
    getNetworkInfo() {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        
        if (!connection) {
            return {
                effectiveType: 'unknown',
                downlink: 'unknown',
                rtt: 'unknown',
                saveData: false,
                supported: false
            };
        }

        return {
            effectiveType: connection.effectiveType,
            downlink: connection.downlink,
            rtt: connection.rtt,
            saveData: connection.saveData,
            supported: true
        };
    }

    /**
     * Monitor network changes
     */
    monitorNetworkChanges() {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        
        if (connection) {
            connection.addEventListener('change', () => {
                this.handleNetworkChange();
            });
        }

        // Fallback: Monitor loading performance
        this.monitorLoadingPerformance();
    }

    /**
     * Handle network condition changes
     */
    handleNetworkChange() {
        const oldNetworkInfo = { ...this.networkInfo };
        this.networkInfo = this.getNetworkInfo();
        
        console.log('Network changed:', {
            from: oldNetworkInfo.effectiveType,
            to: this.networkInfo.effectiveType
        });

        // Record connection history
        this.connectionHistory.push({
            timestamp: Date.now(),
            connection: this.networkInfo.effectiveType,
            downlink: this.networkInfo.downlink,
            rtt: this.networkInfo.rtt
        });

        // Keep only last 10 entries
        if (this.connectionHistory.length > 10) {
            this.connectionHistory.shift();
        }

        // Apply optimizations based on new network conditions
        this.applyNetworkOptimizations();
    }

    /**
     * Monitor resource loading performance
     */
    monitorResourceLoading() {
        // Monitor CSS loading
        this.monitorCSSLoading();
        
        // Monitor JavaScript loading
        this.monitorJSLoading();
        
        // Monitor image loading
        this.monitorImageLoading();
        
        // Monitor font loading
        this.monitorFontLoading();
    }

    /**
     * Monitor CSS loading performance
     */
    monitorCSSLoading() {
        const cssEntries = performance.getEntriesByType('resource')
            .filter(entry => entry.name.includes('.css'));
        
        cssEntries.forEach(entry => {
            this.resourceLoadTimes.set(entry.name, {
                type: 'css',
                duration: entry.duration,
                size: entry.transferSize,
                timestamp: entry.startTime
            });
        });

        // Monitor for new CSS loads
        const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                if (entry.name.includes('.css')) {
                    this.resourceLoadTimes.set(entry.name, {
                        type: 'css',
                        duration: entry.duration,
                        size: entry.transferSize,
                        timestamp: entry.startTime
                    });
                    
                    // If CSS takes too long to load, apply optimizations
                    if (entry.duration > 2000) {
                        console.warn('Slow CSS loading detected:', entry.name);
                        this.applySlowLoadingOptimizations();
                    }
                }
            }
        });

        observer.observe({ entryTypes: ['resource'] });
    }

    /**
     * Monitor JavaScript loading performance
     */
    monitorJSLoading() {
        const jsEntries = performance.getEntriesByType('resource')
            .filter(entry => entry.name.includes('.js'));
        
        jsEntries.forEach(entry => {
            this.resourceLoadTimes.set(entry.name, {
                type: 'js',
                duration: entry.duration,
                size: entry.transferSize,
                timestamp: entry.startTime
            });
        });
    }

    /**
     * Monitor image loading performance
     */
    monitorImageLoading() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            if (!img.complete) {
                const startTime = performance.now();
                
                img.addEventListener('load', () => {
                    const loadTime = performance.now() - startTime;
                    this.resourceLoadTimes.set(img.src, {
                        type: 'image',
                        duration: loadTime,
                        size: img.naturalWidth * img.naturalHeight,
                        timestamp: startTime
                    });
                });
                
                img.addEventListener('error', () => {
                    console.warn('Image failed to load:', img.src);
                });
            }
        });
    }

    /**
     * Monitor font loading performance
     */
    monitorFontLoading() {
        if ('fonts' in document) {
            document.fonts.addEventListener('loadingdone', (event) => {
                event.fontfaces.forEach(fontFace => {
                    console.log('Font loaded:', fontFace.family);
                });
            });
            
            document.fonts.addEventListener('loadingerror', (event) => {
                console.warn('Font loading error:', event);
                this.applyFontFallbacks();
            });
        }
    }

    /**
     * Monitor loading performance to detect slow connections
     */
    monitorLoadingPerformance() {
        let slowLoadCount = 0;
        const checkInterval = 5000; // Check every 5 seconds
        
        setInterval(() => {
            const recentEntries = performance.getEntriesByType('resource')
                .filter(entry => entry.startTime > performance.now() - checkInterval);
            
            const slowEntries = recentEntries.filter(entry => entry.duration > 2000);
            
            if (slowEntries.length > 0) {
                slowLoadCount++;
                console.log(`Slow loading detected: ${slowEntries.length} resources took >2s`);
                
                if (slowLoadCount >= 3) {
                    console.log('Persistent slow loading detected, applying optimizations');
                    this.applySlowConnectionOptimizations();
                    slowLoadCount = 0; // Reset counter
                }
            } else {
                slowLoadCount = Math.max(0, slowLoadCount - 1); // Gradually decrease
            }
        }, checkInterval);
    }

    /**
     * Setup connection testing
     */
    setupConnectionTesting() {
        // Test connection speed periodically
        this.testConnectionSpeed();
        
        // Test every 30 seconds
        setInterval(() => {
            this.testConnectionSpeed();
        }, 30000);
    }

    /**
     * Test connection speed using a small resource
     */
    async testConnectionSpeed() {
        try {
            const testUrl = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // 1x1 transparent GIF
            const startTime = performance.now();
            
            await fetch(testUrl, { cache: 'no-cache' });
            
            const endTime = performance.now();
            const latency = endTime - startTime;
            
            // Estimate connection quality based on latency
            let connectionQuality = 'good';
            if (latency > 1000) {
                connectionQuality = 'poor';
            } else if (latency > 500) {
                connectionQuality = 'fair';
            }
            
            console.log(`Connection test: ${latency.toFixed(2)}ms (${connectionQuality})`);
            
            // Apply optimizations based on connection quality
            if (connectionQuality === 'poor') {
                this.applySlowConnectionOptimizations();
            }
            
        } catch (error) {
            console.warn('Connection test failed:', error);
            this.applySlowConnectionOptimizations();
        }
    }

    /**
     * Apply initial optimizations based on current network
     */
    applyInitialOptimizations() {
        const { effectiveType, saveData } = this.networkInfo;
        
        // Apply save-data optimizations
        if (saveData) {
            console.log('Save-data mode detected, applying data-saving optimizations');
            this.applySaveDataOptimizations();
        }
        
        // Apply connection-based optimizations
        switch (effectiveType) {
            case 'slow-2g':
            case '2g':
                this.optimizationLevel = 2; // Minimal animations
                this.applyMinimalAnimations();
                break;
                
            case '3g':
                this.optimizationLevel = 1; // Reduced animations
                this.applyReducedAnimations();
                break;
                
            case '4g':
            default:
                this.optimizationLevel = 0; // Full animations
                break;
        }
    }

    /**
     * Apply network-based optimizations
     */
    applyNetworkOptimizations() {
        const { effectiveType, downlink, rtt } = this.networkInfo;
        
        // Determine optimization level based on network conditions
        let newOptimizationLevel = 0;
        
        if (effectiveType === 'slow-2g' || effectiveType === '2g' || downlink < 0.5 || rtt > 2000) {
            newOptimizationLevel = 2; // Minimal
        } else if (effectiveType === '3g' || downlink < 1.5 || rtt > 1000) {
            newOptimizationLevel = 1; // Reduced
        }
        
        // Only apply changes if optimization level changed
        if (newOptimizationLevel !== this.optimizationLevel) {
            this.optimizationLevel = newOptimizationLevel;
            this.applyOptimizationLevel(newOptimizationLevel);
        }
    }

    /**
     * Apply optimization level
     */
    applyOptimizationLevel(level) {
        console.log(`Applying optimization level: ${level}`);
        
        // Remove existing optimization classes
        document.body.classList.remove('network-optimized-minimal', 'network-optimized-reduced');
        
        switch (level) {
            case 2:
                this.applyMinimalAnimations();
                break;
            case 1:
                this.applyReducedAnimations();
                break;
            case 0:
            default:
                this.applyFullAnimations();
                break;
        }
    }

    /**
     * Apply minimal animations for very slow connections
     */
    applyMinimalAnimations() {
        console.log('Applying minimal animations for slow connection');
        
        document.body.classList.add('network-optimized-minimal');
        
        this.addOptimizationCSS(`
            .network-optimized-minimal .geometric-pattern,
            .network-optimized-minimal .particle-canvas,
            .network-optimized-minimal .glow-effect,
            .network-optimized-minimal .parallax-layer,
            .network-optimized-minimal .animated-gradient-bg {
                display: none !important;
            }
            
            .network-optimized-minimal .service-card,
            .network-optimized-minimal .btn-interactive {
                transition: none !important;
                animation: none !important;
            }
            
            .network-optimized-minimal .hero-section::before,
            .network-optimized-minimal .hero-section::after {
                animation: none !important;
                opacity: 0.1 !important;
            }
            
            .network-optimized-minimal .service-icon {
                animation: none !important;
            }
        `);
    }

    /**
     * Apply reduced animations for moderate connections
     */
    applyReducedAnimations() {
        console.log('Applying reduced animations for moderate connection');
        
        document.body.classList.add('network-optimized-reduced');
        
        this.addOptimizationCSS(`
            .network-optimized-reduced .geometric-pattern.large,
            .network-optimized-reduced .glow-effect.primary,
            .network-optimized-reduced .glow-effect.secondary {
                display: none;
            }
            
            .network-optimized-reduced .particle-canvas {
                opacity: 0.5;
            }
            
            .network-optimized-reduced .animated-gradient-bg {
                animation-duration: 12s;
            }
            
            .network-optimized-reduced .service-card {
                transition-duration: 0.2s;
            }
            
            .network-optimized-reduced .hero-floating-elements {
                opacity: 0.5;
            }
        `);
    }

    /**
     * Apply full animations for good connections
     */
    applyFullAnimations() {
        console.log('Applying full animations for good connection');
        
        // Remove optimization classes to restore full animations
        document.body.classList.remove('network-optimized-minimal', 'network-optimized-reduced');
        
        // Remove optimization styles
        const optimizationStyles = document.querySelectorAll('style[data-network-optimization]');
        optimizationStyles.forEach(style => style.remove());
    }

    /**
     * Apply save-data optimizations
     */
    applySaveDataOptimizations() {
        console.log('Applying save-data optimizations');
        
        this.addOptimizationCSS(`
            /* Disable non-essential animations for save-data */
            .geometric-pattern,
            .particle-canvas,
            .glow-effect {
                display: none !important;
            }
            
            .animated-gradient-bg {
                animation: none !important;
                opacity: 0.02 !important;
            }
            
            /* Reduce image quality */
            img {
                image-rendering: -webkit-optimize-contrast;
                image-rendering: optimize-contrast;
            }
        `);
    }

    /**
     * Apply optimizations for slow loading
     */
    applySlowLoadingOptimizations() {
        console.log('Applying slow loading optimizations');
        
        this.addOptimizationCSS(`
            /* Prioritize content over animations */
            .service-card {
                opacity: 1 !important;
                transform: none !important;
                animation: none !important;
            }
            
            .hero-content {
                animation: none !important;
                opacity: 1 !important;
                transform: none !important;
            }
            
            /* Disable complex background effects */
            .geometric-pattern,
            .particle-canvas {
                display: none !important;
            }
        `);
    }

    /**
     * Apply slow connection optimizations
     */
    applySlowConnectionOptimizations() {
        if (this.optimizationLevel < 2) {
            this.optimizationLevel = 2;
            this.applyMinimalAnimations();
        }
    }

    /**
     * Apply font fallbacks
     */
    applyFontFallbacks() {
        this.addOptimizationCSS(`
            /* Use system fonts as fallback */
            body, .hero-headline, .service-title {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
            }
        `);
    }

    /**
     * Add optimization CSS
     */
    addOptimizationCSS(css) {
        const style = document.createElement('style');
        style.setAttribute('data-network-optimization', 'true');
        style.textContent = css;
        document.head.appendChild(style);
    }

    /**
     * Preload critical resources
     */
    preloadCriticalResources() {
        const criticalResources = [
            '/css/about-animated-professional.css',
            '/js/particle-system.js',
            '/js/service-card-animations.js'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = resource.endsWith('.css') ? 'style' : 'script';
            document.head.appendChild(link);
        });
    }

    /**
     * Lazy load non-critical animations
     */
    lazyLoadAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadAnimationForElement(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '50px' });

        // Observe elements that can be lazy loaded
        const lazyElements = document.querySelectorAll('.geometric-pattern, .glow-effect');
        lazyElements.forEach(element => {
            observer.observe(element);
        });
    }

    /**
     * Load animation for specific element
     */
    loadAnimationForElement(element) {
        if (this.optimizationLevel < 2) {
            element.style.display = '';
            element.classList.add('animation-loaded');
        }
    }

    /**
     * Get network performance report
     */
    getNetworkPerformanceReport() {
        const avgLoadTime = Array.from(this.resourceLoadTimes.values())
            .reduce((sum, resource) => sum + resource.duration, 0) / this.resourceLoadTimes.size;

        return {
            networkInfo: this.networkInfo,
            optimizationLevel: this.optimizationLevel,
            resourceLoadTimes: Object.fromEntries(this.resourceLoadTimes),
            averageLoadTime: avgLoadTime,
            connectionHistory: this.connectionHistory,
            recommendations: this.generateNetworkRecommendations()
        };
    }

    /**
     * Generate network-based recommendations
     */
    generateNetworkRecommendations() {
        const recommendations = [];
        
        if (this.optimizationLevel > 0) {
            recommendations.push('Consider implementing progressive enhancement for better slow connection support');
        }
        
        const avgLoadTime = Array.from(this.resourceLoadTimes.values())
            .reduce((sum, resource) => sum + resource.duration, 0) / this.resourceLoadTimes.size;
        
        if (avgLoadTime > 2000) {
            recommendations.push('Resource loading is slow - consider implementing resource bundling and compression');
        }
        
        if (this.networkInfo.saveData) {
            recommendations.push('User has save-data preference - ensure data-saving optimizations are active');
        }
        
        const slowConnections = this.connectionHistory.filter(conn => 
            conn.connection === 'slow-2g' || conn.connection === '2g'
        ).length;
        
        if (slowConnections > this.connectionHistory.length * 0.3) {
            recommendations.push('User frequently has slow connections - consider more aggressive optimization defaults');
        }
        
        return recommendations;
    }

    /**
     * Test animation loading under simulated network conditions
     */
    async testAnimationLoadingUnderConditions(conditions) {
        console.log(`Testing animation loading under ${conditions} conditions`);
        
        const testResults = {
            condition: conditions,
            startTime: performance.now(),
            loadTimes: {},
            errors: []
        };
        
        try {
            // Simulate network conditions by applying appropriate optimizations
            switch (conditions) {
                case 'slow-2g':
                    this.applyMinimalAnimations();
                    break;
                case '3g':
                    this.applyReducedAnimations();
                    break;
                case '4g':
                    this.applyFullAnimations();
                    break;
            }
            
            // Wait for animations to initialize
            await this.sleep(2000);
            
            // Measure animation performance
            const animationElements = document.querySelectorAll('.service-card, .geometric-pattern, .particle-canvas');
            testResults.animationCount = animationElements.length;
            testResults.visibleAnimations = Array.from(animationElements)
                .filter(el => window.getComputedStyle(el).display !== 'none').length;
            
            testResults.endTime = performance.now();
            testResults.totalTime = testResults.endTime - testResults.startTime;
            
            console.log(`Test completed for ${conditions}:`, testResults);
            return testResults;
            
        } catch (error) {
            testResults.errors.push(error.message);
            console.error(`Test failed for ${conditions}:`, error);
            return testResults;
        }
    }

    /**
     * Sleep utility
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize network condition optimizer
let networkConditionOptimizer;

document.addEventListener('DOMContentLoaded', () => {
    networkConditionOptimizer = new NetworkConditionOptimizer();
    
    // Expose to global scope for debugging
    window.networkConditionOptimizer = networkConditionOptimizer;
    
    // Expose testing functions
    window.testAnimationLoadingUnderConditions = (conditions) => {
        return networkConditionOptimizer.testAnimationLoadingUnderConditions(conditions);
    };
    
    window.getNetworkPerformanceReport = () => {
        return networkConditionOptimizer.getNetworkPerformanceReport();
    };
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NetworkConditionOptimizer;
}