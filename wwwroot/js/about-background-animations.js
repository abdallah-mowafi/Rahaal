/**
 * About Page Background Animation System
 * Handles dynamic geometric patterns, parallax effects, and performance optimization
 * Professional red, crimson, black, and white color scheme
 */

class BackgroundAnimationSystem {
    constructor(options = {}) {
        this.options = {
            enableGeometricPatterns: true,
            enableParallaxEffects: true,
            enableGlowEffects: true,
            maxPatterns: 12,
            performanceMode: 'auto', // 'auto', 'high', 'low'
            ...options
        };
        
        this.container = null;
        this.patterns = [];
        this.glowEffects = [];
        this.isInitialized = false;
        this.animationFrame = null;
        this.performanceMonitor = null;
        
        this.init();
    }
    
    init() {
        if (this.isInitialized) return;
        
        // Check for reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            console.log('Background animations disabled due to reduced motion preference');
            return;
        }
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }
    
    setup() {
        this.container = document.querySelector('.animated-background-container');
        if (!this.container) {
            console.warn('Background animation container not found');
            return;
        }
        
        this.createBackgroundLayers();
        this.createGeometricPatterns();
        this.createGlowEffects();
        this.setupParallaxEffects();
        this.startPerformanceMonitoring();
        
        this.isInitialized = true;
        console.log('Background animation system initialized');
    }
    
    createBackgroundLayers() {
        // Create animated gradient background
        const gradientBg = document.createElement('div');
        gradientBg.className = 'animated-gradient-bg';
        this.container.appendChild(gradientBg);
        
        // Create main background layer
        const backgroundLayer = document.createElement('div');
        backgroundLayer.className = 'animated-background-layer';
        this.container.appendChild(backgroundLayer);
        
        this.backgroundLayer = backgroundLayer;
    }
    
    createGeometricPatterns() {
        if (!this.options.enableGeometricPatterns) return;
        
        const patternConfigs = [
            // Circles
            { type: 'circle', size: 'large', position: 'pattern-top-left', delay: 0 },
            { type: 'circle', size: 'small', position: 'pattern-top-right', delay: 0.5 },
            { type: 'circle', size: 'medium', position: 'pattern-middle-left', delay: 1 },
            { type: 'circle', size: 'small', position: 'pattern-bottom-right', delay: 1.5 },
            
            // Squares
            { type: 'square', size: 'large', position: 'pattern-middle-right', delay: 0.3 },
            { type: 'square', size: 'small', position: 'pattern-bottom-left', delay: 0.8 },
            { type: 'square', size: 'medium', position: 'pattern-center-left', delay: 1.3 },
            
            // Triangles
            { type: 'triangle', size: 'large', position: 'pattern-center-right', delay: 0.7 },
            { type: 'triangle', size: 'medium', position: 'pattern-top-right', delay: 1.2 }
        ];
        
        patternConfigs.forEach((config, index) => {
            if (index >= this.options.maxPatterns) return;
            
            const pattern = this.createGeometricPattern(config);
            this.backgroundLayer.appendChild(pattern);
            this.patterns.push(pattern);
        });
    }
    
    createGeometricPattern(config) {
        const pattern = document.createElement('div');
        const sizeClass = config.size !== 'medium' ? config.size : '';
        
        pattern.className = `geometric-pattern ${config.type} ${sizeClass} ${config.position}`.trim();
        
        // Add animation delay
        if (config.delay) {
            pattern.style.animationDelay = `${config.delay}s`;
        }
        
        // Add random positioning variation
        const randomOffset = this.getRandomOffset();
        pattern.style.transform = `translate(${randomOffset.x}px, ${randomOffset.y}px)`;
        
        return pattern;
    }
    
    createGlowEffects() {
        if (!this.options.enableGlowEffects) return;
        
        const glowConfigs = [
            { type: 'primary', position: 'glow-top-left', delay: 0 },
            { type: 'secondary', position: 'glow-top-right', delay: 1 },
            { type: 'accent', position: 'glow-middle-center', delay: 0.5 },
            { type: 'accent', position: 'glow-bottom-left', delay: 1.5 },
            { type: 'secondary', position: 'glow-bottom-right', delay: 2 }
        ];
        
        glowConfigs.forEach(config => {
            const glow = this.createGlowEffect(config);
            this.backgroundLayer.appendChild(glow);
            this.glowEffects.push(glow);
        });
    }
    
    createGlowEffect(config) {
        const glow = document.createElement('div');
        glow.className = `glow-effect ${config.type} ${config.position}`;
        
        if (config.delay) {
            glow.style.animationDelay = `${config.delay}s`;
        }
        
        return glow;
    }
    
    setupParallaxEffects() {
        if (!this.options.enableParallaxEffects) return;
        
        // Create parallax layers with different speeds
        const parallaxConfigs = [
            { speed: 'slow', patterns: 3 },
            { speed: 'medium', patterns: 2 },
            { speed: 'fast', patterns: 2 }
        ];
        
        parallaxConfigs.forEach(config => {
            const layer = document.createElement('div');
            layer.className = `parallax-layer parallax-${config.speed}`;
            
            // Add some geometric patterns to parallax layers
            for (let i = 0; i < config.patterns; i++) {
                const pattern = document.createElement('div');
                pattern.className = 'geometric-pattern circle small';
                pattern.style.position = 'absolute';
                pattern.style.top = `${Math.random() * 80 + 10}%`;
                pattern.style.left = `${Math.random() * 80 + 10}%`;
                pattern.style.opacity = '0.03';
                layer.appendChild(pattern);
            }
            
            this.backgroundLayer.appendChild(layer);
        });
    }
    
    getRandomOffset() {
        return {
            x: (Math.random() - 0.5) * 40, // ±20px variation
            y: (Math.random() - 0.5) * 40
        };
    }
    
    startPerformanceMonitoring() {
        this.performanceMonitor = new PerformanceMonitor({
            onLowPerformance: () => this.reduceAnimationComplexity(),
            onHighPerformance: () => this.increaseAnimationComplexity()
        });
    }
    
    reduceAnimationComplexity() {
        console.log('Reducing animation complexity for better performance');
        
        // Hide some patterns
        this.patterns.forEach((pattern, index) => {
            if (index % 2 === 0) {
                pattern.style.display = 'none';
            }
        });
        
        // Reduce glow effects
        this.glowEffects.forEach((glow, index) => {
            if (index > 2) {
                glow.style.display = 'none';
            }
        });
        
        // Slow down animations
        document.documentElement.style.setProperty('--animation-duration-slow', '2s');
    }
    
    increaseAnimationComplexity() {
        console.log('Increasing animation complexity');
        
        // Show all patterns
        this.patterns.forEach(pattern => {
            pattern.style.display = '';
        });
        
        // Show all glow effects
        this.glowEffects.forEach(glow => {
            glow.style.display = '';
        });
        
        // Reset animation speeds
        document.documentElement.style.setProperty('--animation-duration-slow', '1s');
    }
    
    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        if (this.performanceMonitor) {
            this.performanceMonitor.destroy();
        }
        
        this.patterns = [];
        this.glowEffects = [];
        this.isInitialized = false;
    }
}

/**
 * Performance Monitor for Background Animations
 * Monitors FPS and adjusts animation complexity accordingly
 */
class PerformanceMonitor {
    constructor(options = {}) {
        this.options = {
            targetFPS: 60,
            lowFPSThreshold: 30,
            highFPSThreshold: 55,
            monitoringInterval: 2000, // 2 seconds
            ...options
        };
        
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.currentFPS = 60;
        this.isMonitoring = false;
        this.monitoringTimer = null;
        
        this.start();
    }
    
    start() {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        this.monitor();
        
        // Set up periodic FPS checking
        this.monitoringTimer = setInterval(() => {
            this.checkPerformance();
        }, this.options.monitoringInterval);
    }
    
    monitor() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        this.frameCount++;
        
        if (currentTime - this.lastTime >= 1000) {
            this.currentFPS = this.frameCount;
            this.frameCount = 0;
            this.lastTime = currentTime;
        }
        
        requestAnimationFrame(() => this.monitor());
    }
    
    checkPerformance() {
        if (this.currentFPS < this.options.lowFPSThreshold) {
            if (this.options.onLowPerformance) {
                this.options.onLowPerformance();
            }
        } else if (this.currentFPS > this.options.highFPSThreshold) {
            if (this.options.onHighPerformance) {
                this.options.onHighPerformance();
            }
        }
    }
    
    destroy() {
        this.isMonitoring = false;
        
        if (this.monitoringTimer) {
            clearInterval(this.monitoringTimer);
        }
    }
}

/**
 * Initialize the background animation system when the page loads
 */
document.addEventListener('DOMContentLoaded', () => {
    // Check if we're on the About page
    if (document.querySelector('.animated-background-container')) {
        window.backgroundAnimationSystem = new BackgroundAnimationSystem({
            enableGeometricPatterns: true,
            enableParallaxEffects: true,
            enableGlowEffects: true,
            maxPatterns: 12,
            performanceMode: 'auto'
        });
    }
});

// Handle theme changes
document.addEventListener('themeChanged', (event) => {
    if (window.backgroundAnimationSystem) {
        // Refresh animations for theme change
        console.log(`Background animations adapted for ${event.detail.theme} mode`);
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.backgroundAnimationSystem) {
        // Debounce resize handling
        clearTimeout(window.backgroundAnimationSystem.resizeTimeout);
        window.backgroundAnimationSystem.resizeTimeout = setTimeout(() => {
            console.log('Background animations adapted for new screen size');
        }, 250);
    }
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BackgroundAnimationSystem, PerformanceMonitor };
}