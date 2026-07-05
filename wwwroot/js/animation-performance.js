/**
 * Animation Performance Manager
 * يدير الAnimations حسب نوع الجهاز لتحسين الأداء على الهواتف والتابلت
 */

class AnimationPerformanceManager {
    constructor() {
        this.deviceType = this.detectDevice();
        this.isLowPower = this.checkReducedMotion();
        this.performanceLevel = this.determinePerformanceLevel();

        console.log('[AnimationPerformance] Device:', this.deviceType, 'Performance:', this.performanceLevel);

        this.init();
    }

    /**
     * كشف نوع الجهاز
     */
    detectDevice() {
        const ua = navigator.userAgent.toLowerCase();
        const width = window.innerWidth;

        // Mobile detection
        if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) {
            return 'mobile';
        }

        // Tablet detection
        if (/tablet|ipad|playbook|silk/i.test(ua) || (width >= 768 && width <= 1024)) {
            return 'tablet';
        }

        return 'desktop';
    }

    /**
     * فحص إذا كان المستخدم يفضل تقليل الحركة
     */
    checkReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /**
     * تحديد مستوى الأداء
     */
    determinePerformanceLevel() {
        if (this.isLowPower) return 'minimal';

        switch (this.deviceType) {
            case 'mobile':
                return 'reduced';
            case 'tablet':
                return 'moderate';
            case 'desktop':
                return 'full';
            default:
                return 'moderate';
        }
    }

    /**
     * تهيئة التحسينات
     */
    init() {
        // إضافة class للbody حسب نوع الجهاز
        document.body.classList.add(`device-${this.deviceType}`);
        document.body.classList.add(`performance-${this.performanceLevel}`);

        // تطبيق التحسينات
        this.applyOptimizations();

        // مراقبة تغيير حجم الشاشة
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        });
    }

    /**
     * تطبيق التحسينات حسب مستوى الأداء
     */
    applyOptimizations() {
        const config = this.getAnimationConfig();

        // تطبيق التكوين على الelement
        document.documentElement.style.setProperty('--animation-multiplier', config.durationMultiplier);
        document.documentElement.style.setProperty('--animation-enabled', config.enabled ? '1' : '0');

        // تعطيل particle effects على mobile
        if (this.deviceType === 'mobile' || this.deviceType === 'tablet') {
            this.disableParticleEffects();
        }

        // تقليل shadows
        if (this.performanceLevel === 'reduced' || this.performanceLevel === 'minimal') {
            this.reduceVisualEffects();
        }

        // تحسين الanimations الموجودة
        this.optimizeExistingAnimations();
    }

    /**
     * الحصول على تكوين الanimations حسب مستوى الأداء
     */
    getAnimationConfig() {
        const configs = {
            minimal: {
                enabled: false,
                durationMultiplier: 0,
                useInfiniteAnimations: false,
                useComplexAnimations: false
            },
            reduced: {
                enabled: true,
                durationMultiplier: 0.4, // 60% أسرع
                useInfiniteAnimations: false,
                useComplexAnimations: false
            },
            moderate: {
                enabled: true,
                durationMultiplier: 0.7,
                useInfiniteAnimations: false,
                useComplexAnimations: true
            },
            full: {
                enabled: true,
                durationMultiplier: 1,
                useInfiniteAnimations: true,
                useComplexAnimations: true
            }
        };

        return configs[this.performanceLevel] || configs.moderate;
    }

    /**
     * تعطيل particle effects
     */
    disableParticleEffects() {
        const style = document.createElement('style');
        style.id = 'performance-optimizations';
        style.textContent = `
            .stat-particles,
            .card-glow,
            .icon-glow,
            .stats-animated-bg::before,
            .stats-animated-bg::after {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * تقليل التأثيرات البصرية
     */
    reduceVisualEffects() {
        const style = document.createElement('style');
        style.id = 'reduced-effects';
        style.textContent = `
            .device-mobile *,
            .device-tablet * {
                box-shadow: none !important;
                text-shadow: none !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
            }
            
            .device-mobile .hero-premium-title,
            .device-tablet .hero-premium-title {
                animation-iteration-count: 1 !important;
            }
            
            .device-mobile .neon-card::before,
            .device-tablet .neon-card::before {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * تحسين الanimations الموجودة
     */
    optimizeExistingAnimations() {
        const config = this.getAnimationConfig();

        if (!config.enabled) {
            // تعطيل جميع الanimations
            document.querySelectorAll('[data-animate]').forEach(el => {
                el.style.animation = 'none';
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            return;
        }

        // تعديل مدة الanimations
        if (config.durationMultiplier < 1) {
            const allAnimated = document.querySelectorAll('[data-animate], .hero-premium-title, .hero-premium-subtitle-large');
            allAnimated.forEach(el => {
                const currentDuration = parseFloat(getComputedStyle(el).animationDuration) || 1;
                el.style.animationDuration = `${currentDuration * config.durationMultiplier}s`;
            });
        }

        // تعطيل الanimations اللا نهائية
        if (!config.useInfiniteAnimations) {
            document.querySelectorAll('.hero-premium-title, .icon-pulse').forEach(el => {
                el.style.animationIterationCount = '1';
            });
        }
    }

    /**
     * معالجة تغيير حجم الشاشة
     */
    handleResize() {
        const newDeviceType = this.detectDevice();

        if (newDeviceType !== this.deviceType) {
            console.log('[AnimationPerformance] Device changed:', this.deviceType, '->', newDeviceType);

            // إزالة الclasses القديمة
            document.body.classList.remove(`device-${this.deviceType}`);
            document.body.classList.remove(`performance-${this.performanceLevel}`);

            // تحديث
            this.deviceType = newDeviceType;
            this.performanceLevel = this.determinePerformanceLevel();

            // إضافة classes جديدة
            document.body.classList.add(`device-${this.deviceType}`);
            document.body.classList.add(`performance-${this.performanceLevel}`);

            // إعادة تطبيق التحسينات
            this.applyOptimizations();
        }
    }

    /**
     * الحصول على معلومات الأداء
     */
    getPerformanceInfo() {
        return {
            deviceType: this.deviceType,
            performanceLevel: this.performanceLevel,
            isLowPower: this.isLowPower,
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight
        };
    }
}

// تهيئة تلقائية عند تحميل الصفحة
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.animationPerformance = new AnimationPerformanceManager();
    });
} else {
    window.animationPerformance = new AnimationPerformanceManager();
}

// تصدير للاستخدام في modules أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationPerformanceManager;
}
