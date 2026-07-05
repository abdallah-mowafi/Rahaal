/**
 * Mobile Browser Optimizer
 * Specialized optimizations for mobile browsers and touch devices
 * Handles iOS Safari, Chrome Mobile, Samsung Internet, and other mobile browsers
 */

class MobileBrowserOptimizer {
    constructor() {
        this.deviceInfo = this.detectDeviceInfo();
        this.touchCapabilities = this.detectTouchCapabilities();
        this.batteryInfo = null;
        this.orientationInfo = this.getOrientationInfo();
        this.performanceProfile = this.createPerformanceProfile();
        
        this.init();
    }

    init() {
        console.log('Mobile Browser Optimizer initialized');
        console.log('Device info:', this.deviceInfo);
        console.log('Touch capabilities:', this.touchCapabilities);
        
        this.applyMobileOptimizations();
        this.setupOrientationHandling();
        this.setupBatteryMonitoring();
        this.setupTouchOptimizations();
        this.setupViewportOptimizations();
        this.monitorPerformance();
    }

    /**
     * Detect detailed device information
     */
    detectDeviceInfo() {
        const userAgent = navigator.userAgent;
        const platform = navigator.platform;
        
        const deviceInfo = {
            // Basic device type
            isMobile: /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
            isTablet: /iPad|Android(?!.*Mobile)/i.test(userAgent),
            
            // Operating systems
            isIOS: /iPad|iPhone|iPod/.test(userAgent),
            isAndroid: /Android/.test(userAgent),
            
            // Specific browsers
            isSafariMobile: /Safari/.test(userAgent) && /Mobile/.test(userAgent) && !/Chrome/.test(userAgent),
            isChromeMobile: /Chrome/.test(userAgent) && /Mobile/.test(userAgent),
            isSamsungInternet: /SamsungBrowser/.test(userAgent),
            isFirefoxMobile: /Firefox/.test(userAgent) && /Mobile/.test(userAgent),
            
            // Device characteristics
            screenSize: {
                width: screen.width,
                height: screen.height,
                availWidth: screen.availWidth,
                availHeight: screen.availHeight
            },
            pixelRatio: window.devicePixelRatio || 1,
            
            // Hardware info
            deviceMemory: navigator.deviceMemory || 2, // Default to 2GB
            hardwareConcurrency: navigator.hardwareConcurrency || 4,
            
            // Network info
            connection: navigator.connection || navigator.mozConnection || navigator.webkitConnection,
            
            // Platform info
            platform: platform,
            
            // Estimated device tier
            deviceTier: this.estimateDeviceTier(userAgent, navigator.deviceMemory, navigator.hardwareConcurrency)
        };

        return deviceInfo;
    }

    /**
     * Estimate device performance tier
     */
    estimateDeviceTier(userAgent, memory, cores) {
        // High-end devices
        if (memory >= 6 && cores >= 8) return 'high';
        if (/iPhone1[2-9]|iPad/.test(userAgent)) return 'high'; // Recent iOS devices
        if (/Pixel [4-9]|Galaxy S[2-9][0-9]|OnePlus/.test(userAgent)) return 'high';
        
        // Mid-range devices
        if (memory >= 3 && cores >= 4) return 'mid';
        if (/iPhone[8-9]|iPhone1[01]/.test(userAgent)) return 'mid';
        
        // Low-end devices
        return 'low';
    }

    /**
     * Detect touch capabilities
     */
    detectTouchCapabilities() {
        return {
            touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
            maxTouchPoints: navigator.maxTouchPoints || 1,
            pointerSupport: 'onpointerdown' in window,
            hoverSupport: window.matchMedia('(hover: hover)').matches,
            finePointer: window.matchMedia('(pointer: fine)').matches
        };
    }

    /**
     * Get orientation information
     */
    getOrientationInfo() {
        return {
            angle: screen.orientation ? screen.orientation.angle : window.orientation || 0,
            type: screen.orientation ? screen.orientation.type : 'unknown',
            isPortrait: window.innerHeight > window.innerWidth,
            isLandscape: window.innerWidth > window.innerHeight
        };
    }

    /**
     * Create performance profile based on device capabilities
     */
    createPerformanceProfile() {
        const { deviceTier, deviceMemory, hardwareConcurrency, pixelRatio } = this.deviceInfo;
        
        let profile = {
            animationComplexity: 'full',
            particleCount: 50,
            enableBackgroundEffects: true,
            enableParallax: true,
            enableGlowEffects: true,
            maxAnimationDuration: 1000,
            enableHardwareAcceleration: true
        };

        // Adjust based on device tier
        switch (deviceTier) {
            case 'low':
                profile = {
                    animationComplexity: 'minimal',
                    particleCount: 10,
                    enableBackgroundEffects: false,
                    enableParallax: false,
                    enableGlowEffects: false,
                    maxAnimationDuration: 300,
                    enableHardwareAcceleration: true
                };
                break;
                
            case 'mid':
                profile = {
                    animationComplexity: 'reduced',
                    particleCount: 25,
                    enableBackgroundEffects: true,
                    enableParallax: false,
                    enableGlowEffects: true,
                    maxAnimationDuration: 600,
                    enableHardwareAcceleration: true
                };
                break;
        }

        // Adjust for high pixel ratio devices
        if (pixelRatio > 2) {
            profile.particleCount = Math.floor(profile.particleCount * 0.7);
        }

        // Adjust for low memory devices
        if (deviceMemory < 3) {
            profile.particleCount = Math.floor(profile.particleCount * 0.5);
            profile.enableBackgroundEffects = false;
        }

        return profile;
    }

    /**
     * Apply mobile-specific optimizations
     */
    applyMobileOptimizations() {
        const { isMobile, isTablet, isSafariMobile, isChromeMobile, deviceTier } = this.deviceInfo;
        
        if (!isMobile && !isTablet) return;

        console.log(`Applying mobile optimizations for ${deviceTier} tier device`);

        // Add mobile optimization class
        document.body.classList.add('mobile-optimized', `device-tier-${deviceTier}`);

        // Apply performance-based CSS
        this.addMobileCSS(this.generateMobileCSS());

        // Browser-specific optimizations
        if (isSafariMobile) {
            this.applySafariMobileOptimizations();
        } else if (isChromeMobile) {
            this.applyChromeMobileOptimizations();
        }

        // Apply touch optimizations
        this.applyTouchOptimizations();
    }

    /**
     * Generate mobile-specific CSS
     */
    generateMobileCSS() {
        const profile = this.performanceProfile;
        
        let css = `
            /* Mobile Base Optimizations */
            .mobile-optimized {
                -webkit-tap-highlight-color: transparent;
                -webkit-touch-callout: none;
                -webkit-user-select: none;
                user-select: none;
            }
            
            .mobile-optimized * {
                -webkit-transform: translateZ(0);
                transform: translateZ(0);
            }
        `;

        // Device tier specific optimizations
        switch (profile.animationComplexity) {
            case 'minimal':
                css += `
                    .device-tier-low .geometric-pattern,
                    .device-tier-low .particle-canvas,
                    .device-tier-low .glow-effect,
                    .device-tier-low .parallax-layer {
                        display: none !important;
                    }
                    
                    .device-tier-low .service-card,
                    .device-tier-low .btn-interactive {
                        transition: transform 0.2s ease !important;
                    }
                    
                    .device-tier-low .hero-section::before,
                    .device-tier-low .hero-section::after {
                        animation: none !important;
                        opacity: 0.05 !important;
                    }
                `;
                break;
                
            case 'reduced':
                css += `
                    .device-tier-mid .geometric-pattern.large,
                    .device-tier-mid .glow-effect.primary {
                        display: none;
                    }
                    
                    .device-tier-mid .particle-canvas {
                        opacity: 0.6;
                    }
                    
                    .device-tier-mid .animated-gradient-bg {
                        animation-duration: 10s;
                    }
                `;
                break;
        }

        // Touch-specific optimizations
        if (this.touchCapabilities.touchSupport) {
            css += `
                .mobile-optimized .btn-interactive,
                .mobile-optimized .service-card {
                    touch-action: manipulation;
                    -webkit-tap-highlight-color: rgba(220, 20, 60, 0.2);
                }
                
                .mobile-optimized .btn-interactive:active {
                    transform: scale(0.95);
                }
                
                .mobile-optimized .service-card:active {
                    transform: scale(0.98);
                }
            `;
        }

        // Disable hover effects on touch devices
        if (!this.touchCapabilities.hoverSupport) {
            css += `
                @media (hover: none) and (pointer: coarse) {
                    .service-card:hover,
                    .btn-interactive:hover {
                        transform: none !important;
                        box-shadow: none !important;
                    }
                }
            `;
        }

        return css;
    }

    /**
     * Apply Safari Mobile specific optimizations
     */
    applySafariMobileOptimizations() {
        console.log('Applying Safari Mobile optimizations');
        
        this.addMobileCSS(`
            /* Safari Mobile Specific */
            .safari-mobile-optimized {
                -webkit-overflow-scrolling: touch;
            }
            
            .safari-mobile-optimized .service-card,
            .safari-mobile-optimized .btn-interactive {
                -webkit-transform: translate3d(0, 0, 0);
                -webkit-backface-visibility: hidden;
            }
            
            /* Fix for Safari Mobile animation glitches */
            .safari-mobile-optimized .hero-section {
                -webkit-transform: translateZ(0);
            }
            
            /* Reduce backdrop-filter usage on older Safari */
            .safari-mobile-optimized .content-section {
                backdrop-filter: none;
                background: rgba(255, 255, 255, 0.95);
            }
        `);
        
        document.body.classList.add('safari-mobile-optimized');
    }

    /**
     * Apply Chrome Mobile specific optimizations
     */
    applyChromeMobileOptimizations() {
        console.log('Applying Chrome Mobile optimizations');
        
        this.addMobileCSS(`
            /* Chrome Mobile Specific */
            .chrome-mobile-optimized {
                contain: layout style paint;
            }
            
            .chrome-mobile-optimized .service-card {
                will-change: transform;
            }
            
            /* Enable hardware acceleration */
            .chrome-mobile-optimized .animate-optimized {
                transform: translateZ(0);
                will-change: transform, opacity;
            }
        `);
        
        document.body.classList.add('chrome-mobile-optimized');
    }

    /**
     * Setup orientation change handling
     */
    setupOrientationHandling() {
        const handleOrientationChange = () => {
            setTimeout(() => {
                this.orientationInfo = this.getOrientationInfo();
                this.handleOrientationChange();
            }, 100); // Small delay to ensure viewport has updated
        };

        // Listen for orientation changes
        if (screen.orientation) {
            screen.orientation.addEventListener('change', handleOrientationChange);
        } else {
            window.addEventListener('orientationchange', handleOrientationChange);
        }

        // Also listen for resize events
        window.addEventListener('resize', this.debounce(handleOrientationChange, 250));
    }

    /**
     * Handle orientation changes
     */
    handleOrientationChange() {
        const { isPortrait, isLandscape } = this.orientationInfo;
        
        console.log(`Orientation changed: ${isPortrait ? 'Portrait' : 'Landscape'}`);
        
        // Update body classes
        document.body.classList.toggle('orientation-portrait', isPortrait);
        document.body.classList.toggle('orientation-landscape', isLandscape);
        
        // Apply orientation-specific optimizations
        if (isLandscape && this.deviceInfo.isMobile) {
            this.applyLandscapeOptimizations();
        } else if (isPortrait && this.deviceInfo.isMobile) {
            this.applyPortraitOptimizations();
        }
        
        // Recalculate particle system if present
        if (window.ParticleSystem) {
            const canvas = document.querySelector('.particle-canvas');
            if (canvas && canvas.particleSystem) {
                canvas.particleSystem.resize();
            }
        }
    }

    /**
     * Apply landscape-specific optimizations
     */
    applyLandscapeOptimizations() {
        this.addMobileCSS(`
            .orientation-landscape .hero-section {
                min-height: 60vh;
            }
            
            .orientation-landscape .services-grid {
                grid-template-columns: repeat(2, 1fr);
            }
            
            .orientation-landscape .hero-floating-elements {
                opacity: 0.7;
            }
        `);
    }

    /**
     * Apply portrait-specific optimizations
     */
    applyPortraitOptimizations() {
        this.addMobileCSS(`
            .orientation-portrait .hero-section {
                min-height: 70vh;
            }
            
            .orientation-portrait .services-grid {
                grid-template-columns: 1fr;
            }
            
            .orientation-portrait .hero-floating-elements {
                opacity: 0.5;
            }
        `);
    }

    /**
     * Setup battery monitoring
     */
    async setupBatteryMonitoring() {
        if ('getBattery' in navigator) {
            try {
                const battery = await navigator.getBattery();
                this.batteryInfo = {
                    level: battery.level,
                    charging: battery.charging,
                    chargingTime: battery.chargingTime,
                    dischargingTime: battery.dischargingTime
                };
                
                console.log('Battery info:', this.batteryInfo);
                
                // Apply battery-based optimizations
                this.applyBatteryOptimizations();
                
                // Listen for battery changes
                battery.addEventListener('levelchange', () => this.handleBatteryChange(battery));
                battery.addEventListener('chargingchange', () => this.handleBatteryChange(battery));
                
            } catch (error) {
                console.warn('Battery API not available:', error);
            }
        }
    }

    /**
     * Handle battery level changes
     */
    handleBatteryChange(battery) {
        this.batteryInfo = {
            level: battery.level,
            charging: battery.charging,
            chargingTime: battery.chargingTime,
            dischargingTime: battery.dischargingTime
        };
        
        console.log('Battery changed:', this.batteryInfo);
        this.applyBatteryOptimizations();
    }

    /**
     * Apply battery-based optimizations
     */
    applyBatteryOptimizations() {
        if (!this.batteryInfo) return;
        
        const { level, charging } = this.batteryInfo;
        
        // Apply power saving mode for low battery
        if (level < 0.2 && !charging) {
            console.log('Low battery detected, enabling power saving mode');
            
            document.body.classList.add('power-saving-mode');
            
            this.addMobileCSS(`
                .power-saving-mode .geometric-pattern,
                .power-saving-mode .particle-canvas,
                .power-saving-mode .glow-effect {
                    display: none !important;
                }
                
                .power-saving-mode .animated-gradient-bg {
                    animation: none !important;
                }
                
                .power-saving-mode .service-card,
                .power-saving-mode .btn-interactive {
                    transition: none !important;
                }
            `);
        } else if (level > 0.3 || charging) {
            // Remove power saving mode
            document.body.classList.remove('power-saving-mode');
        }
    }

    /**
     * Setup touch optimizations
     */
    setupTouchOptimizations() {
        if (!this.touchCapabilities.touchSupport) return;
        
        console.log('Setting up touch optimizations');
        
        // Improve touch responsiveness
        this.addMobileCSS(`
            .mobile-optimized {
                touch-action: manipulation;
            }
            
            .mobile-optimized .btn-interactive,
            .mobile-optimized .service-card {
                cursor: pointer;
                -webkit-tap-highlight-color: rgba(220, 20, 60, 0.2);
            }
        `);
        
        // Add touch feedback
        this.setupTouchFeedback();
    }

    /**
     * Setup touch feedback
     */
    setupTouchFeedback() {
        const touchElements = document.querySelectorAll('.btn-interactive, .service-card');
        
        touchElements.forEach(element => {
            element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
            element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: true });
            element.addEventListener('touchcancel', this.handleTouchEnd.bind(this), { passive: true });
        });
    }

    /**
     * Handle touch start
     */
    handleTouchStart(event) {
        const element = event.currentTarget;
        element.classList.add('touch-active');
        
        // Add haptic feedback if available
        if ('vibrate' in navigator) {
            navigator.vibrate(10); // Very short vibration
        }
    }

    /**
     * Handle touch end
     */
    handleTouchEnd(event) {
        const element = event.currentTarget;
        element.classList.remove('touch-active');
    }

    /**
     * Setup viewport optimizations
     */
    setupViewportOptimizations() {
        // Prevent zoom on input focus (iOS Safari)
        if (this.deviceInfo.isSafariMobile) {
            const inputs = document.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.addEventListener('focus', () => {
                    const viewport = document.querySelector('meta[name="viewport"]');
                    if (viewport) {
                        viewport.setAttribute('content', 
                            'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
                    }
                });
                
                input.addEventListener('blur', () => {
                    const viewport = document.querySelector('meta[name="viewport"]');
                    if (viewport) {
                        viewport.setAttribute('content', 
                            'width=device-width, initial-scale=1.0');
                    }
                });
            });
        }
        
        // Handle safe area insets
        this.handleSafeAreaInsets();
    }

    /**
     * Handle safe area insets for devices with notches
     */
    handleSafeAreaInsets() {
        this.addMobileCSS(`
            @supports (padding: max(0px)) {
                .mobile-optimized {
                    padding-left: max(10px, env(safe-area-inset-left));
                    padding-right: max(10px, env(safe-area-inset-right));
                }
                
                .hero-section {
                    padding-top: max(20px, env(safe-area-inset-top));
                }
            }
        `);
    }

    /**
     * Monitor mobile performance
     */
    monitorPerformance() {
        let frameCount = 0;
        let lastTime = performance.now();
        let lowPerformanceCount = 0;
        
        const monitorFrame = () => {
            const currentTime = performance.now();
            frameCount++;
            
            if (currentTime - lastTime >= 1000) {
                const fps = (frameCount * 1000) / (currentTime - lastTime);
                
                if (fps < 20) {
                    lowPerformanceCount++;
                    console.warn(`Low FPS detected: ${fps.toFixed(1)}`);
                    
                    if (lowPerformanceCount >= 3) {
                        this.applyEmergencyOptimizations();
                        lowPerformanceCount = 0;
                    }
                } else {
                    lowPerformanceCount = Math.max(0, lowPerformanceCount - 1);
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(monitorFrame);
        };
        
        monitorFrame();
    }

    /**
     * Apply emergency optimizations for very poor performance
     */
    applyEmergencyOptimizations() {
        console.warn('Applying emergency performance optimizations');
        
        document.body.classList.add('emergency-optimized');
        
        this.addMobileCSS(`
            .emergency-optimized * {
                animation: none !important;
                transition: none !important;
            }
            
            .emergency-optimized .geometric-pattern,
            .emergency-optimized .particle-canvas,
            .emergency-optimized .glow-effect,
            .emergency-optimized .animated-gradient-bg {
                display: none !important;
            }
            
            .emergency-optimized .service-card {
                opacity: 1 !important;
                transform: none !important;
            }
        `);
    }

    /**
     * Add mobile-specific CSS
     */
    addMobileCSS(css) {
        const style = document.createElement('style');
        style.setAttribute('data-mobile-optimization', 'true');
        style.textContent = css;
        document.head.appendChild(style);
    }

    /**
     * Debounce utility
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
     * Get mobile optimization report
     */
    getMobileOptimizationReport() {
        return {
            deviceInfo: this.deviceInfo,
            touchCapabilities: this.touchCapabilities,
            batteryInfo: this.batteryInfo,
            orientationInfo: this.orientationInfo,
            performanceProfile: this.performanceProfile,
            optimizationsApplied: this.getAppliedOptimizations(),
            recommendations: this.generateMobileRecommendations()
        };
    }

    /**
     * Get list of applied optimizations
     */
    getAppliedOptimizations() {
        const bodyClasses = Array.from(document.body.classList);
        return bodyClasses.filter(className => 
            className.includes('optimized') || 
            className.includes('device-tier') ||
            className.includes('orientation')
        );
    }

    /**
     * Generate mobile-specific recommendations
     */
    generateMobileRecommendations() {
        const recommendations = [];
        
        if (this.deviceInfo.deviceTier === 'low') {
            recommendations.push('Consider implementing more aggressive animation reduction for low-end devices');
        }
        
        if (this.batteryInfo && this.batteryInfo.level < 0.3) {
            recommendations.push('Implement battery-aware optimizations to extend device usage');
        }
        
        if (!this.touchCapabilities.hoverSupport) {
            recommendations.push('Ensure all interactive elements work without hover states');
        }
        
        if (this.deviceInfo.pixelRatio > 2) {
            recommendations.push('Optimize graphics and animations for high-DPI displays');
        }
        
        return recommendations;
    }
}

// Initialize mobile browser optimizer
let mobileBrowserOptimizer;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on mobile devices
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        mobileBrowserOptimizer = new MobileBrowserOptimizer();
        
        // Expose to global scope for debugging
        window.mobileBrowserOptimizer = mobileBrowserOptimizer;
        
        // Expose report function
        window.getMobileOptimizationReport = () => {
            return mobileBrowserOptimizer.getMobileOptimizationReport();
        };
    }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileBrowserOptimizer;
}