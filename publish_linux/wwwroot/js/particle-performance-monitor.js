/**
 * ParticlePerformanceMonitor - Monitors and optimizes particle system performance
 * Implements automatic performance adjustments and accessibility controls
 */
class ParticlePerformanceMonitor {
    constructor() {
        this.isMonitoring = false;
        this.performanceData = {
            fps: 60,
            frameTime: 16.67,
            memoryUsage: 0,
            particleCount: 0,
            renderTime: 0
        };
        
        this.thresholds = {
            minFPS: 30,
            maxFrameTime: 33.33, // 30fps
            maxMemoryMB: 50,
            criticalFPS: 20
        };
        
        this.optimizationLevel = 0; // 0 = full quality, 3 = maximum optimization
        this.callbacks = {
            onPerformanceChange: null,
            onOptimizationChange: null
        };
        
        this.lastOptimizationTime = 0;
        this.optimizationCooldown = 2000; // 2 seconds between optimizations
        
        this.init();
    }
    
    /**
     * Initialize performance monitoring
     */
    init() {
        this.setupPerformanceObserver();
        this.setupMemoryMonitoring();
        this.setupReducedMotionListener();
    }
    
    /**
     * Set up Performance Observer for frame timing
     */
    setupPerformanceObserver() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        if (entry.entryType === 'measure' && entry.name === 'particle-render') {
                            this.performanceData.renderTime = entry.duration;
                        }
                    });
                });
                
                observer.observe({ entryTypes: ['measure'] });
            } catch (error) {
                console.warn('Performance Observer not supported:', error);
            }
        }
    }
    
    /**
     * Set up memory monitoring
     */
    setupMemoryMonitoring() {
        if ('memory' in performance) {
            setInterval(() => {
                this.performanceData.memoryUsage = performance.memory.usedJSHeapSize / (1024 * 1024); // MB
                this.checkMemoryThreshold();
            }, 5000); // Check every 5 seconds
        }
    }
    
    /**
     * Set up reduced motion preference listener
     */
    setupReducedMotionListener() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            
            const handleReducedMotion = (e) => {
                if (e.matches) {
                    this.applyReducedMotionOptimizations();
                } else {
                    this.removeReducedMotionOptimizations();
                }
            };
            
            mediaQuery.addEventListener('change', handleReducedMotion);
            handleReducedMotion(mediaQuery); // Check initial state
        }
    }
    
    /**
     * Start monitoring performance
     */
    startMonitoring(particleSystem) {
        if (this.isMonitoring) return;
        
        this.particleSystem = particleSystem;
        this.isMonitoring = true;
        this.monitorLoop();
    }
    
    /**
     * Stop monitoring performance
     */
    stopMonitoring() {
        this.isMonitoring = false;
    }
    
    /**
     * Main monitoring loop
     */
    monitorLoop() {
        if (!this.isMonitoring || !this.particleSystem) return;
        
        // Measure render performance
        performance.mark('particle-render-start');
        
        // Get current FPS from particle system
        this.performanceData.fps = this.particleSystem.getFPS();
        this.performanceData.particleCount = this.particleSystem.getParticleCount();
        this.performanceData.frameTime = 1000 / this.performanceData.fps;
        
        performance.mark('particle-render-end');
        performance.measure('particle-render', 'particle-render-start', 'particle-render-end');
        
        // Check if optimization is needed
        this.checkPerformanceThresholds();
        
        // Notify callbacks
        if (this.callbacks.onPerformanceChange) {
            this.callbacks.onPerformanceChange(this.performanceData);
        }
        
        // Continue monitoring
        requestAnimationFrame(() => this.monitorLoop());
    }
    
    /**
     * Check performance thresholds and apply optimizations
     */
    checkPerformanceThresholds() {
        const now = Date.now();
        
        // Avoid too frequent optimizations
        if (now - this.lastOptimizationTime < this.optimizationCooldown) {
            return;
        }
        
        const { fps, frameTime } = this.performanceData;
        
        // Critical performance - maximum optimization
        if (fps < this.thresholds.criticalFPS) {
            this.applyOptimization(3);
        }
        // Poor performance - high optimization
        else if (fps < this.thresholds.minFPS || frameTime > this.thresholds.maxFrameTime) {
            this.applyOptimization(Math.min(this.optimizationLevel + 1, 3));
        }
        // Good performance - reduce optimization if possible
        else if (fps > 50 && this.optimizationLevel > 0) {
            this.applyOptimization(Math.max(this.optimizationLevel - 1, 0));
        }
    }
    
    /**
     * Check memory usage threshold
     */
    checkMemoryThreshold() {
        if (this.performanceData.memoryUsage > this.thresholds.maxMemoryMB) {
            this.applyOptimization(Math.min(this.optimizationLevel + 1, 3));
        }
    }
    
    /**
     * Apply performance optimization level
     */
    applyOptimization(level) {
        if (level === this.optimizationLevel || !this.particleSystem) return;
        
        const oldLevel = this.optimizationLevel;
        this.optimizationLevel = level;
        this.lastOptimizationTime = Date.now();
        
        const optimizations = this.getOptimizationSettings(level);
        this.particleSystem.updateOptions(optimizations);
        
        console.log(`Particle system optimization changed from level ${oldLevel} to ${level}`);
        
        if (this.callbacks.onOptimizationChange) {
            this.callbacks.onOptimizationChange(level, optimizations);
        }
    }
    
    /**
     * Get optimization settings for a given level
     */
    getOptimizationSettings(level) {
        const baseSettings = {
            count: 50,
            showConnections: true,
            connectionDistance: 100,
            size: { min: 1, max: 3 },
            speed: { min: 0.5, max: 2 }
        };
        
        switch (level) {
            case 0: // Full quality
                return baseSettings;
                
            case 1: // Light optimization
                return {
                    ...baseSettings,
                    count: 40,
                    connectionDistance: 80
                };
                
            case 2: // Medium optimization
                return {
                    ...baseSettings,
                    count: 25,
                    showConnections: false,
                    connectionDistance: 60,
                    size: { min: 1, max: 2 }
                };
                
            case 3: // Maximum optimization
                return {
                    ...baseSettings,
                    count: 15,
                    showConnections: false,
                    connectionDistance: 0,
                    size: { min: 1, max: 2 },
                    speed: { min: 0.3, max: 1 }
                };
                
            default:
                return baseSettings;
        }
    }
    
    /**
     * Apply reduced motion optimizations
     */
    applyReducedMotionOptimizations() {
        if (!this.particleSystem) return;
        
        const reducedMotionSettings = {
            count: 10,
            showConnections: false,
            connectionDistance: 0,
            size: { min: 1, max: 2 },
            speed: { min: 0.1, max: 0.5 },
            reducedMotion: true
        };
        
        this.particleSystem.updateOptions(reducedMotionSettings);
        console.log('Applied reduced motion optimizations to particle system');
    }
    
    /**
     * Remove reduced motion optimizations
     */
    removeReducedMotionOptimizations() {
        if (!this.particleSystem) return;
        
        const normalSettings = this.getOptimizationSettings(this.optimizationLevel);
        normalSettings.reducedMotion = false;
        
        this.particleSystem.updateOptions(normalSettings);
        console.log('Removed reduced motion optimizations from particle system');
    }
    
    /**
     * Set performance change callback
     */
    onPerformanceChange(callback) {
        this.callbacks.onPerformanceChange = callback;
    }
    
    /**
     * Set optimization change callback
     */
    onOptimizationChange(callback) {
        this.callbacks.onOptimizationChange = callback;
    }
    
    /**
     * Get current performance data
     */
    getPerformanceData() {
        return { ...this.performanceData };
    }
    
    /**
     * Get current optimization level
     */
    getOptimizationLevel() {
        return this.optimizationLevel;
    }
    
    /**
     * Force a specific optimization level
     */
    setOptimizationLevel(level) {
        if (level >= 0 && level <= 3) {
            this.applyOptimization(level);
        }
    }
    
    /**
     * Check if device is likely mobile/low-power
     */
    isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               (navigator.maxTouchPoints && navigator.maxTouchPoints > 2);
    }
    
    /**
     * Get recommended initial optimization level based on device
     */
    getRecommendedOptimizationLevel() {
        if (this.isMobileDevice()) {
            return 2; // Medium optimization for mobile
        }
        
        // Check for reduced motion preference
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return 3; // Maximum optimization for reduced motion
        }
        
        // Check available memory
        if ('memory' in performance && performance.memory.jsHeapSizeLimit < 1073741824) { // Less than 1GB
            return 1; // Light optimization for low memory devices
        }
        
        return 0; // Full quality for capable devices
    }
    
    /**
     * Initialize with recommended settings
     */
    initializeWithRecommendedSettings() {
        const recommendedLevel = this.getRecommendedOptimizationLevel();
        this.applyOptimization(recommendedLevel);
        
        console.log(`Initialized particle system with optimization level ${recommendedLevel}`);
    }
    
    /**
     * Cleanup resources
     */
    destroy() {
        this.stopMonitoring();
        this.particleSystem = null;
        this.callbacks = {};
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParticlePerformanceMonitor;
}