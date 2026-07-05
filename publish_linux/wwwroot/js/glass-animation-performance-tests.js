/**
 * Glass Animation Performance Testing Suite
 * Tests for iOS-style liquid glass animation performance and optimization
 * Requirements: 2.5, 5.4
 */

(function() {
    'use strict';

    // Performance test configuration
    const performanceConfig = {
        targetFPS: 60,
        maxFrameTime: 16.67, // 1000ms / 60fps
        testDuration: 3000, // 3 seconds
        animationElements: [
            '.glass-morphism',
            '.service-card-glass',
            '.advantage-item',
            '.gallery-card',
            '.animate-on-scroll'
        ],
        performanceThresholds: {
            excellent: 95, // 95% of frames at 60fps
            good: 85,      // 85% of frames at 60fps
            acceptable: 70, // 70% of frames at 60fps
            poor: 50       // Below 50% is poor performance
        }
    };

    // Performance test results
    let performanceResults = {
        animationPerformance: { passed: 0, failed: 0, total: 0, details: [] },
        memoryUsage: { passed: 0, failed: 0, total: 0, details: [] },
        renderingOptimization: { passed: 0, failed: 0, total: 0, details: [] },
        scrollPerformance: { passed: 0, failed: 0, total: 0, details: [] }
    };

    // Utility functions
    function log(message, type = 'info') {
        const styles = {
            info: 'color: #2196F3; font-weight: normal',
            success: 'color: #4CAF50; font-weight: bold',
            error: 'color: #F44336; font-weight: bold',
            warning: 'color: #FF9800; font-weight: bold',
            header: 'color: #9C27B0; font-weight: bold; font-size: 14px'
        };
        
        console.log(`%c[Glass Performance] ${message}`, styles[type] || styles.info);
    }

    function assert(condition, message, category, details = '') {
        if (!performanceResults[category]) {
            performanceResults[category] = { passed: 0, failed: 0, total: 0, details: [] };
        }

        performanceResults[category].total++;
        
        if (condition) {
            performanceResults[category].passed++;
            log(`✓ ${message}`, 'success');
            performanceResults[category].details.push({
                status: 'passed',
                message: message,
                details: details
            });
        } else {
            performanceResults[category].failed++;
            log(`✗ ${message}`, 'error');
            if (details) log(`  Details: ${details}`, 'warning');
            performanceResults[category].details.push({
                status: 'failed',
                message: message,
                details: details
            });
        }
    }

    /**
     * Frame Rate Monitoring System
     */
    class FrameRateMonitor {
        constructor() {
            this.frames = [];
            this.isMonitoring = false;
            this.startTime = 0;
            this.lastFrameTime = 0;
        }

        start() {
            this.frames = [];
            this.isMonitoring = true;
            this.startTime = performance.now();
            this.lastFrameTime = this.startTime;
            this.monitorFrame();
        }

        stop() {
            this.isMonitoring = false;
            return this.calculateResults();
        }

        monitorFrame() {
            if (!this.isMonitoring) return;

            const currentTime = performance.now();
            const frameTime = currentTime - this.lastFrameTime;
            
            this.frames.push({
                time: currentTime,
                frameTime: frameTime,
                fps: frameTime > 0 ? 1000 / frameTime : 0
            });

            this.lastFrameTime = currentTime;
            requestAnimationFrame(() => this.monitorFrame());
        }

        calculateResults() {
            if (this.frames.length === 0) return null;

            const totalFrames = this.frames.length;
            const avgFrameTime = this.frames.reduce((sum, frame) => sum + frame.frameTime, 0) / totalFrames;
            const avgFPS = 1000 / avgFrameTime;
            
            const smoothFrames = this.frames.filter(frame => frame.frameTime <= performanceConfig.maxFrameTime).length;
            const smoothPercentage = (smoothFrames / totalFrames) * 100;

            const minFPS = Math.min(...this.frames.map(f => f.fps));
            const maxFPS = Math.max(...this.frames.map(f => f.fps));

            return {
                totalFrames,
                avgFPS: Math.round(avgFPS * 100) / 100,
                avgFrameTime: Math.round(avgFrameTime * 100) / 100,
                smoothPercentage: Math.round(smoothPercentage * 100) / 100,
                minFPS: Math.round(minFPS * 100) / 100,
                maxFPS: Math.round(maxFPS * 100) / 100,
                droppedFrames: totalFrames - smoothFrames
            };
        }
    }

    /**
     * Test animation performance during scroll
     */
    async function testScrollAnimationPerformance() {
        log('=== SCROLL ANIMATION PERFORMANCE TESTING ===', 'header');

        const monitor = new FrameRateMonitor();
        const scrollContainer = document.documentElement || document.body;
        
        // Start monitoring
        monitor.start();
        
        // Simulate smooth scrolling
        const scrollPromise = new Promise((resolve) => {
            let scrollPosition = 0;
            const maxScroll = scrollContainer.scrollHeight - window.innerHeight;
            const scrollStep = maxScroll / 100; // 100 steps
            
            const scrollInterval = setInterval(() => {
                scrollPosition += scrollStep;
                window.scrollTo(0, scrollPosition);
                
                if (scrollPosition >= maxScroll) {
                    clearInterval(scrollInterval);
                    setTimeout(resolve, 500); // Allow animations to settle
                }
            }, 16); // ~60fps scrolling
        });

        await scrollPromise;
        
        // Stop monitoring and get results
        const results = monitor.stop();
        
        if (results) {
            assert(results.avgFPS >= 50, 'Scroll animation maintains good frame rate', 'scrollPerformance', 
                `Average FPS: ${results.avgFPS}, Smooth frames: ${results.smoothPercentage}%`);
            
            assert(results.smoothPercentage >= performanceConfig.performanceThresholds.acceptable, 
                'Scroll animation has acceptable frame consistency', 'scrollPerformance',
                `${results.smoothPercentage}% of frames were smooth (target: ${performanceConfig.performanceThresholds.acceptable}%)`);
            
            assert(results.droppedFrames < results.totalFrames * 0.3, 
                'Scroll animation has minimal dropped frames', 'scrollPerformance',
                `${results.droppedFrames} dropped frames out of ${results.totalFrames}`);
        }

        // Reset scroll position
        window.scrollTo(0, 0);
    }

    /**
     * Test glass morphism animation performance
     */
    async function testGlassMorphismPerformance() {
        log('=== GLASS MORPHISM ANIMATION PERFORMANCE ===', 'header');

        const glassElements = document.querySelectorAll('.glass-morphism, .service-card-glass');
        
        if (glassElements.length === 0) {
            log('No glass morphism elements found for testing', 'warning');
            return;
        }

        const monitor = new FrameRateMonitor();
        
        // Test hover animations
        monitor.start();
        
        for (const element of glassElements) {
            // Simulate hover
            element.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
            await new Promise(resolve => setTimeout(resolve, 100));
            
            element.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        const hoverResults = monitor.stop();
        
        if (hoverResults) {
            assert(hoverResults.avgFPS >= 45, 'Glass hover animations maintain good frame rate', 'animationPerformance',
                `Average FPS during hover: ${hoverResults.avgFPS}`);
        }

        // Test backdrop-filter performance
        const backdropElements = Array.from(glassElements).filter(el => {
            const styles = getComputedStyle(el);
            return styles.backdropFilter && styles.backdropFilter !== 'none';
        });

        assert(backdropElements.length > 0, 'Glass elements use backdrop-filter', 'renderingOptimization',
            `${backdropElements.length} elements use backdrop-filter`);

        // Test hardware acceleration
        let hardwareAccelerated = 0;
        glassElements.forEach(element => {
            const styles = getComputedStyle(element);
            const transform = styles.transform;
            const willChange = styles.willChange;
            
            if (transform.includes('matrix3d') || willChange.includes('transform') || willChange.includes('opacity')) {
                hardwareAccelerated++;
            }
        });

        const accelerationPercentage = (hardwareAccelerated / glassElements.length) * 100;
        assert(accelerationPercentage >= 80, 'Glass elements use hardware acceleration', 'renderingOptimization',
            `${hardwareAccelerated}/${glassElements.length} elements (${accelerationPercentage.toFixed(1)}%) use hardware acceleration`);
    }

    /**
     * Test intersection observer performance
     */
    async function testIntersectionObserverPerformance() {
        log('=== INTERSECTION OBSERVER PERFORMANCE ===', 'header');

        const animatedElements = document.querySelectorAll('[data-animate], .animate-on-scroll');
        
        if (animatedElements.length === 0) {
            log('No animated elements found for intersection observer testing', 'warning');
            return;
        }

        const monitor = new FrameRateMonitor();
        monitor.start();

        // Simulate rapid scrolling to trigger intersection observer
        let scrollPosition = 0;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const rapidScrollPromise = new Promise((resolve) => {
            const scrollInterval = setInterval(() => {
                scrollPosition += maxScroll / 50; // Rapid scrolling
                window.scrollTo(0, scrollPosition);
                
                if (scrollPosition >= maxScroll) {
                    clearInterval(scrollInterval);
                    // Scroll back up rapidly
                    const scrollUpInterval = setInterval(() => {
                        scrollPosition -= maxScroll / 50;
                        window.scrollTo(0, Math.max(0, scrollPosition));
                        
                        if (scrollPosition <= 0) {
                            clearInterval(scrollUpInterval);
                            resolve();
                        }
                    }, 8);
                }
            }, 8); // Very fast scrolling
        });

        await rapidScrollPromise;
        
        const results = monitor.stop();
        
        if (results) {
            assert(results.avgFPS >= 40, 'Intersection observer maintains acceptable performance during rapid scroll', 'scrollPerformance',
                `Average FPS during rapid scroll: ${results.avgFPS}`);
        }

        // Reset scroll position
        window.scrollTo(0, 0);
    }

    /**
     * Test memory usage during animations
     */
    async function testMemoryUsage() {
        log('=== MEMORY USAGE TESTING ===', 'header');

        if (!performance.memory) {
            log('Performance.memory API not available', 'warning');
            return;
        }

        const initialMemory = performance.memory.usedJSHeapSize;
        
        // Trigger multiple animations
        const animatedElements = document.querySelectorAll('.glass-morphism, .service-card-glass, [data-animate]');
        
        // Simulate intensive animation activity
        for (let i = 0; i < 10; i++) {
            animatedElements.forEach(element => {
                element.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
            });
            
            await new Promise(resolve => setTimeout(resolve, 100));
            
            animatedElements.forEach(element => {
                element.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
            });
            
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        // Force garbage collection if available
        if (window.gc) {
            window.gc();
        }

        await new Promise(resolve => setTimeout(resolve, 1000));

        const finalMemory = performance.memory.usedJSHeapSize;
        const memoryIncrease = finalMemory - initialMemory;
        const memoryIncreaseMB = memoryIncrease / 1024 / 1024;

        assert(memoryIncreaseMB < 5, 'Animation memory usage is reasonable', 'memoryUsage',
            `Memory increase: ${memoryIncreaseMB.toFixed(2)} MB`);

        // Test for memory leaks
        const totalMemoryMB = finalMemory / 1024 / 1024;
        assert(totalMemoryMB < 50, 'Total memory usage is within acceptable limits', 'memoryUsage',
            `Total memory usage: ${totalMemoryMB.toFixed(2)} MB`);
    }

    /**
     * Test CSS animation performance
     */
    async function testCSSAnimationPerformance() {
        log('=== CSS ANIMATION PERFORMANCE ===', 'header');

        // Test CSS custom properties usage
        const rootStyles = getComputedStyle(document.documentElement);
        const glassTimingFast = rootStyles.getPropertyValue('--glass-timing-fast').trim();
        const glassEasingSmooth = rootStyles.getPropertyValue('--glass-easing-smooth').trim();

        assert(glassTimingFast !== '', 'CSS custom properties for timing are defined', 'renderingOptimization');
        assert(glassEasingSmooth !== '', 'CSS custom properties for easing are defined', 'renderingOptimization');

        // Test transform usage over position changes
        const animatedElements = document.querySelectorAll('.glass-morphism, .service-card-glass');
        let transformOptimized = 0;

        animatedElements.forEach(element => {
            const styles = getComputedStyle(element);
            const transition = styles.transition;
            
            // Check if transitions use transform/opacity instead of layout properties
            if (transition.includes('transform') || transition.includes('opacity')) {
                if (!transition.includes('left') && !transition.includes('top') && 
                    !transition.includes('width') && !transition.includes('height')) {
                    transformOptimized++;
                }
            }
        });

        if (animatedElements.length > 0) {
            const optimizationPercentage = (transformOptimized / animatedElements.length) * 100;
            assert(optimizationPercentage >= 70, 'Animations use performance-optimized properties', 'renderingOptimization',
                `${transformOptimized}/${animatedElements.length} elements (${optimizationPercentage.toFixed(1)}%) use optimized transitions`);
        }

        // Test for will-change usage
        let willChangeOptimized = 0;
        animatedElements.forEach(element => {
            const styles = getComputedStyle(element);
            if (styles.willChange && styles.willChange !== 'auto') {
                willChangeOptimized++;
            }
        });

        if (animatedElements.length > 0) {
            const willChangePercentage = (willChangeOptimized / animatedElements.length) * 100;
            assert(willChangePercentage >= 50, 'Elements use will-change for optimization', 'renderingOptimization',
                `${willChangeOptimized}/${animatedElements.length} elements (${willChangePercentage.toFixed(1)}%) use will-change`);
        }
    }

    /**
     * Test reduced motion compliance
     */
    async function testReducedMotionCompliance() {
        log('=== REDUCED MOTION COMPLIANCE ===', 'header');

        // Test for prefers-reduced-motion media query usage
        const stylesheets = Array.from(document.styleSheets);
        let reducedMotionRules = 0;

        stylesheets.forEach(stylesheet => {
            try {
                const rules = Array.from(stylesheet.cssRules || []);
                rules.forEach(rule => {
                    if (rule.media && rule.media.mediaText.includes('prefers-reduced-motion')) {
                        reducedMotionRules++;
                    }
                });
            } catch (e) {
                // Cross-origin stylesheets may not be accessible
            }
        });

        assert(reducedMotionRules > 0, 'CSS includes reduced motion preferences', 'animationPerformance',
            `Found ${reducedMotionRules} reduced motion rules`);

        // Test JavaScript reduced motion detection
        const hasReducedMotionJS = typeof window.ScrollAnimationSystem !== 'undefined' &&
                                 window.ScrollAnimationSystem.prototype &&
                                 window.ScrollAnimationSystem.prototype.checkReducedMotion;

        assert(hasReducedMotionJS, 'JavaScript animation system respects reduced motion', 'animationPerformance');
    }

    /**
     * Main performance test runner
     */
    async function runPerformanceTests() {
        log('🚀 STARTING GLASS ANIMATION PERFORMANCE TESTS', 'header');
        
        const startTime = performance.now();

        try {
            await testScrollAnimationPerformance();
            await testGlassMorphismPerformance();
            await testIntersectionObserverPerformance();
            await testMemoryUsage();
            await testCSSAnimationPerformance();
            await testReducedMotionCompliance();

            const endTime = performance.now();
            const totalTime = endTime - startTime;

            generatePerformanceReport(totalTime);

        } catch (error) {
            log(`Performance test error: ${error.message}`, 'error');
            console.error('Performance test suite failed:', error);
        }
    }

    /**
     * Generate performance test report
     */
    function generatePerformanceReport(totalTime) {
        log('=== PERFORMANCE TEST RESULTS ===', 'header');

        let totalPassed = 0;
        let totalFailed = 0;
        let totalTests = 0;

        Object.values(performanceResults).forEach(category => {
            totalPassed += category.passed;
            totalFailed += category.failed;
            totalTests += category.total;
        });

        const overallPassRate = totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(1) : 0;

        log(`\n📊 PERFORMANCE RESULTS:`, 'info');
        log(`Total Tests: ${totalTests}`, 'info');
        log(`Passed: ${totalPassed}`, 'success');
        log(`Failed: ${totalFailed}`, totalFailed > 0 ? 'error' : 'info');
        log(`Pass Rate: ${overallPassRate}%`, overallPassRate >= 90 ? 'success' : overallPassRate >= 70 ? 'warning' : 'error');
        log(`Execution Time: ${totalTime.toFixed(2)}ms`, 'info');

        // Category breakdown
        log(`\n📋 CATEGORY BREAKDOWN:`, 'info');
        Object.entries(performanceResults).forEach(([category, results]) => {
            const categoryPassRate = results.total > 0 ? (results.passed / results.total * 100).toFixed(1) : 0;
            const status = categoryPassRate >= 90 ? 'success' : categoryPassRate >= 70 ? 'warning' : 'error';
            
            log(`${category.toUpperCase()}: ${results.passed}/${results.total} (${categoryPassRate}%)`, status);
        });

        // Performance assessment
        log(`\n🎯 PERFORMANCE ASSESSMENT:`, 'info');
        if (overallPassRate >= 95) {
            log('EXCELLENT: Animation performance is optimal', 'success');
        } else if (overallPassRate >= 85) {
            log('GOOD: Animation performance is acceptable with minor optimizations needed', 'success');
        } else if (overallPassRate >= 70) {
            log('NEEDS IMPROVEMENT: Animation performance has issues that should be addressed', 'warning');
        } else {
            log('POOR: Animation performance needs significant optimization', 'error');
        }

        // Store results globally
        window.GlassPerformanceResults = {
            summary: {
                totalTests,
                totalPassed,
                totalFailed,
                overallPassRate: parseFloat(overallPassRate),
                executionTime: totalTime
            },
            categories: performanceResults,
            timestamp: new Date().toISOString()
        };

        // Trigger completion event
        window.dispatchEvent(new CustomEvent('glassPerformanceTestsComplete', {
            detail: window.GlassPerformanceResults
        }));

        log('🏁 GLASS ANIMATION PERFORMANCE TESTS COMPLETE', 'header');
    }

    // Public API
    window.GlassPerformanceTests = {
        run: runPerformanceTests,
        results: () => window.GlassPerformanceResults,
        config: performanceConfig,
        FrameRateMonitor: FrameRateMonitor
    };

    // Auto-initialize if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(runPerformanceTests, 2000);
        });
    } else {
        setTimeout(runPerformanceTests, 2000);
    }

})();