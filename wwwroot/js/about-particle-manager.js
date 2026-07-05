/**
 * AboutParticleManager - Manages particle system for About page
 * Handles initialization, configuration, and integration with page themes
 */
class AboutParticleManager {
    constructor() {
        this.particleSystem = null;
        this.canvas = null;
        this.performanceMonitor = null;
        this.isInitialized = false;
        this.currentTheme = 'light';
        
        // Configuration for different themes
        this.themeConfigs = {
            light: {
                count: 50,
                colors: ['#DC143C', '#B22222'], // Red and Crimson
                size: { min: 1, max: 3 },
                speed: { min: 0.5, max: 2 },
                opacity: { min: 0.2, max: 0.6 },
                connectionDistance: 100,
                showConnections: true
            },
            dark: {
                count: 50,
                colors: ['#DC143C', '#B22222'], // Same red/crimson for consistency
                size: { min: 1, max: 3 },
                speed: { min: 0.5, max: 2 },
                opacity: { min: 0.3, max: 0.8 }, // Higher opacity for dark backgrounds
                connectionDistance: 100,
                showConnections: true
            }
        };
    }
    
    /**
     * Initialize the particle system
     */
    init() {
        if (this.isInitialized) return;
        
        try {
            // Create canvas element
            this.createCanvas();
            
            // Detect current theme
            this.detectTheme();
            
            // Initialize performance monitor
            if (typeof ParticlePerformanceMonitor !== 'undefined') {
                this.performanceMonitor = new ParticlePerformanceMonitor();
            }
            
            // Initialize particle system
            const config = this.themeConfigs[this.currentTheme];
            this.particleSystem = new ParticleSystem(this.canvas, config);
            
            // Set up performance monitoring
            if (this.performanceMonitor) {
                this.performanceMonitor.initializeWithRecommendedSettings();
                this.performanceMonitor.startMonitoring(this.particleSystem);
                
                // Set up performance callbacks
                this.performanceMonitor.onPerformanceChange((data) => {
                    console.log('Particle system performance:', data);
                });
                
                this.performanceMonitor.onOptimizationChange((level, settings) => {
                    console.log(`Particle optimization level changed to ${level}:`, settings);
                });
            }
            
            // Set up theme change listener
            this.setupThemeListener();
            
            // Set up visibility change listener for performance
            this.setupVisibilityListener();
            
            this.isInitialized = true;
            
            console.log('About page particle system initialized successfully');
        } catch (error) {
            console.error('Failed to initialize particle system:', error);
        }
    }
    
    /**
     * Create and position the canvas element
     */
    createCanvas() {
        // Check if canvas already exists
        this.canvas = document.getElementById('particle-canvas');
        
        if (!this.canvas) {
            this.canvas = document.createElement('canvas');
            this.canvas.id = 'particle-canvas';
            this.canvas.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -1;
                pointer-events: none;
                opacity: 0.8;
            `;
            
            // Insert canvas as first child of body
            document.body.insertBefore(this.canvas, document.body.firstChild);
        }
    }
    
    /**
     * Detect current theme from document attributes or CSS
     */
    detectTheme() {
        // Check for data-theme attribute
        const themeAttr = document.documentElement.getAttribute('data-theme');
        if (themeAttr) {
            this.currentTheme = themeAttr;
            return;
        }
        
        // Check for dark mode class
        if (document.body.classList.contains('dark-mode') || 
            document.documentElement.classList.contains('dark-mode')) {
            this.currentTheme = 'dark';
            return;
        }
        
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            this.currentTheme = 'dark';
        } else {
            this.currentTheme = 'light';
        }
    }
    
    /**
     * Set up theme change listener
     */
    setupThemeListener() {
        // Watch for data-theme attribute changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && 
                    (mutation.attributeName === 'data-theme' || mutation.attributeName === 'class')) {
                    this.handleThemeChange();
                }
            });
        });
        
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme', 'class']
        });
        
        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
        
        // Also listen for system theme changes
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
                this.handleThemeChange();
            });
        }
    }
    
    /**
     * Handle theme changes
     */
    handleThemeChange() {
        const oldTheme = this.currentTheme;
        this.detectTheme();
        
        if (oldTheme !== this.currentTheme && this.particleSystem) {
            const newConfig = this.themeConfigs[this.currentTheme];
            this.particleSystem.updateOptions(newConfig);
            console.log(`Particle system theme changed to: ${this.currentTheme}`);
        }
    }
    
    /**
     * Set up visibility change listener for performance optimization
     */
    setupVisibilityListener() {
        document.addEventListener('visibilitychange', () => {
            if (this.particleSystem) {
                if (document.hidden) {
                    this.particleSystem.stop();
                } else {
                    this.particleSystem.start();
                }
            }
        });
    }
    
    /**
     * Update particle system configuration
     */
    updateConfig(config) {
        if (this.particleSystem) {
            this.particleSystem.updateOptions(config);
        }
    }
    
    /**
     * Enable or disable particle system
     */
    setEnabled(enabled) {
        if (this.particleSystem) {
            this.particleSystem.setEnabled(enabled);
        }
    }
    
    /**
     * Get performance metrics
     */
    getPerformanceMetrics() {
        const metrics = {
            theme: this.currentTheme
        };
        
        if (this.particleSystem) {
            metrics.fps = this.particleSystem.getFPS();
            metrics.particleCount = this.particleSystem.getParticleCount();
        }
        
        if (this.performanceMonitor) {
            const perfData = this.performanceMonitor.getPerformanceData();
            metrics.optimizationLevel = this.performanceMonitor.getOptimizationLevel();
            metrics.memoryUsage = perfData.memoryUsage;
            metrics.renderTime = perfData.renderTime;
        }
        
        return metrics;
    }
    
    /**
     * Destroy the particle system and clean up resources
     */
    destroy() {
        if (this.performanceMonitor) {
            this.performanceMonitor.destroy();
            this.performanceMonitor = null;
        }
        
        if (this.particleSystem) {
            this.particleSystem.destroy();
            this.particleSystem = null;
        }
        
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
            this.canvas = null;
        }
        
        this.isInitialized = false;
    }
}

// Initialize particle system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on About page
    if (window.location.pathname.toLowerCase().includes('about') || 
        document.body.classList.contains('about-page')) {
        
        window.aboutParticleManager = new AboutParticleManager();
        window.aboutParticleManager.init();
    }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AboutParticleManager;
}