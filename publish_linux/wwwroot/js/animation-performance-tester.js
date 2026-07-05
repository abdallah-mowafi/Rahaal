/**
 * Animation Performance Testing System
 * Comprehensive testing for animation performance across different browsers
 * Monitors FPS, memory usage, and provides optimization recommendations
 */

class AnimationPerformanceTester {
    constructor() {
        this.testResults = new Map();
        this.performanceMetrics = {
            fps: [],
            memoryUsage: [],
            cpuUsage: [],
            renderTime: [],
            animationComplexity: 0
        };
        
        this.testConfig = {
            testDuration: 10000, // 10 seconds
            sampleInterval: 100, // 100ms
            fpsThreshold: 30,
            memoryThreshold: 50 * 1024 * 1024, // 50MB
            maxTestIterations: 5
        };
        
        this.isRunning = false;
        this.currentTest = null;
        this.testStartTime = 0;
        
        this.init();
    }

    init() {
        console.log('Animation Performance Tester initialized');
        this.setupPerformanceObservers();
        this.createTestInterface();
    }

    /**
     * Setup performance observers for monitoring
     */
    setupPerformanceObservers() {
        // Frame rate monitoring
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
        this.fpsHistory = [];

        // Long task observer
        if ('PerformanceObserver' in window) {
            try {
                this.longTaskObserver = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        this.recordLongTask(entry);
                    }
                });
                this.longTaskObserver.observe({ entryTypes: ['longtask'] });
            } catch (e) {
                console.warn('Long task observer not supported');
            }

            // Layout shift observer
            try {
                this.layoutShiftObserver = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        this.recordLayoutShift(entry);
                    }
                });
                this.layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });
            } catch (e) {
                console.warn('Layout shift observer not supported');
            }
        }
    }

    /**
     * Create test interface for manual testing
     */
    createTestInterface() {
        // Only create interface in development/testing environment
        if (window.location.hostname === 'localhost' || window.location.search.includes('debug=true')) {
            this.createDebugPanel();
        }
    }

    /**
     * Create debug panel for performance testing
     */
    createDebugPanel() {
        const panel = document.createElement('div');
        panel.id = 'animation-performance-panel';
        panel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 300px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 15px;
            border-radius: 8px;
            font-family: monospace;
            font-size: 12px;
            z-index: 10000;
            display: none;
        `;

        panel.innerHTML = `
            <h3>Animation Performance Tester</h3>
            <div id="performance-metrics">
                <div>FPS: <span id="fps-display">--</span></div>
                <div>Memory: <span id="memory-display">--</span> MB</div>
                <div>CPU: <span id="cpu-display">--</span>%</div>
                <div>Render Time: <span id="render-time-display">--</span>ms</div>
            </div>
            <div style="margin-top: 10px;">
                <button id="start-test-btn">Start Test</button>
                <button id="stop-test-btn">Stop Test</button>
                <button id="export-results-btn">Export Results</button>
            </div>
            <div id="test-status" style="margin-top: 10px; font-size: 10px;"></div>
        `;

        document.body.appendChild(panel);

        // Setup event listeners
        document.getElementById('start-test-btn').addEventListener('click', () => this.startPerformanceTest());
        document.getElementById('stop-test-btn').addEventListener('click', () => this.stopPerformanceTest());
        document.getElementById('export-results-btn').addEventListener('click', () => this.exportResults());

        // Toggle panel with Ctrl+Shift+P
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'P') {
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
        });

        this.debugPanel = panel;
        this.startMetricsDisplay();
    }

    /**
     * Start real-time metrics display
     */
    startMetricsDisplay() {
        const updateMetrics = () => {
            if (this.debugPanel && this.debugPanel.style.display !== 'none') {
                this.updateMetricsDisplay();
            }
            requestAnimationFrame(updateMetrics);
        };
        updateMetrics();
    }

    /**
     * Update metrics display
     */
    updateMetricsDisplay() {
        const fpsDisplay = document.getElementById('fps-display');
        const memoryDisplay = document.getElementById('memory-display');
        const cpuDisplay = document.getElementById('cpu-display');
        const renderTimeDisplay = document.getElementById('render-time-display');

        if (fpsDisplay) {
            const currentFPS = this.getCurrentFPS();
            fpsDisplay.textContent = currentFPS.toFixed(1);
            fpsDisplay.style.color = currentFPS < 30 ? '#ff4444' : currentFPS < 50 ? '#ffaa44' : '#44ff44';
        }

        if (memoryDisplay && performance.memory) {
            const memoryMB = (performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(1);
            memoryDisplay.textContent = memoryMB;
            memoryDisplay.style.color = memoryMB > 50 ? '#ff4444' : memoryMB > 30 ? '#ffaa44' : '#44ff44';
        }

        if (renderTimeDisplay) {
            const renderTime = this.getAverageRenderTime();
            renderTimeDisplay.textContent = renderTime.toFixed(2);
            renderTimeDisplay.style.color = renderTime > 16.67 ? '#ff4444' : '#44ff44';
        }
    }

    /**
     * Start comprehensive performance test
     */
    async startPerformanceTest() {
        if (this.isRunning) {
            console.warn('Performance test already running');
            return;
        }

        console.log('Starting animation performance test...');
        this.isRunning = true;
        this.testStartTime = performance.now();
        this.performanceMetrics = {
            fps: [],
            memoryUsage: [],
            cpuUsage: [],
            renderTime: [],
            animationComplexity: this.calculateAnimationComplexity()
        };

        this.updateTestStatus('Running performance test...');

        // Test different animation scenarios
        const testScenarios = [
            { name: 'baseline', description: 'No animations' },
            { name: 'basic', description: 'Basic CSS animations' },
            { name: 'complex', description: 'Complex animations with particles' },
            { name: 'stress', description: 'Maximum animation complexity' }
        ];

        for (const scenario of testScenarios) {
            await this.runTestScenario(scenario);
        }

        this.isRunning = false;
        this.analyzeResults();
        this.updateTestStatus('Test completed. Check console for results.');
    }

    /**
     * Run individual test scenario
     */
    async runTestScenario(scenario) {
        console.log(`Running test scenario: ${scenario.name}`);
        this.updateTestStatus(`Testing: ${scenario.description}`);

        // Setup scenario
        this.setupTestScenario(scenario.name);

        // Collect metrics for test duration
        const scenarioResults = {
            name: scenario.name,
            fps: [],
            memory: [],
            renderTime: [],
            longTasks: [],
            layoutShifts: []
        };

        const startTime = performance.now();
        const testDuration = this.testConfig.testDuration / testScenarios.length;

        while (performance.now() - startTime < testDuration) {
            // Collect FPS
            scenarioResults.fps.push(this.getCurrentFPS());

            // Collect memory usage
            if (performance.memory) {
                scenarioResults.memory.push(performance.memory.usedJSHeapSize);
            }

            // Collect render time
            scenarioResults.renderTime.push(this.getAverageRenderTime());

            await this.sleep(this.testConfig.sampleInterval);
        }

        this.testResults.set(scenario.name, scenarioResults);

        // Cleanup scenario
        this.cleanupTestScenario(scenario.name);
    }

    /**
     * Setup test scenario
     */
    setupTestScenario(scenarioName) {
        const body = document.body;

        switch (scenarioName) {
            case 'baseline':
                // Disable all animations
                body.classList.add('test-baseline');
                this.addTestCSS(`
                    .test-baseline * {
                        animation: none !important;
                        transition: none !important;
                    }
                `);
                break;

            case 'basic':
                // Enable basic animations only
                body.classList.add('test-basic');
                this.addTestCSS(`
                    .test-basic .geometric-pattern.large,
                    .test-basic .particle-canvas,
                    .test-basic .glow-effect {
                        display: none;
                    }
                `);
                break;

            case 'complex':
                // Enable all animations
                body.classList.add('test-complex');
                break;

            case 'stress':
                // Add extra animations for stress testing
                body.classList.add('test-stress');
                this.createStressTestElements();
                break;
        }
    }

    /**
     * Cleanup test scenario
     */
    cleanupTestScenario(scenarioName) {
        const body = document.body;
        body.classList.remove(`test-${scenarioName}`);

        if (scenarioName === 'stress') {
            this.removeStressTestElements();
        }

        // Remove test CSS
        const testStyles = document.querySelectorAll('style[data-test-css]');
        testStyles.forEach(style => style.remove());
    }

    /**
     * Create stress test elements
     */
    createStressTestElements() {
        const container = document.createElement('div');
        container.id = 'stress-test-container';
        container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
        `;

        // Add many animated elements
        for (let i = 0; i < 50; i++) {
            const element = document.createElement('div');
            element.className = 'stress-test-element';
            element.style.cssText = `
                position: absolute;
                width: 20px;
                height: 20px;
                background: rgba(220, 20, 60, 0.5);
                border-radius: 50%;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                animation: stress-float ${2 + Math.random() * 3}s ease-in-out infinite;
            `;
            container.appendChild(element);
        }

        this.addTestCSS(`
            @keyframes stress-float {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-30px) rotate(180deg); }
            }
        `);

        document.body.appendChild(container);
    }

    /**
     * Remove stress test elements
     */
    removeStressTestElements() {
        const container = document.getElementById('stress-test-container');
        if (container) {
            container.remove();
        }
    }

    /**
     * Stop performance test
     */
    stopPerformanceTest() {
        this.isRunning = false;
        this.updateTestStatus('Test stopped by user');
        console.log('Performance test stopped');
    }

    /**
     * Calculate current FPS
     */
    getCurrentFPS() {
        const now = performance.now();
        this.frameCount++;

        if (now - this.lastFrameTime >= 1000) {
            const fps = (this.frameCount * 1000) / (now - this.lastFrameTime);
            this.fpsHistory.push(fps);
            
            // Keep only last 10 FPS measurements
            if (this.fpsHistory.length > 10) {
                this.fpsHistory.shift();
            }

            this.frameCount = 0;
            this.lastFrameTime = now;
            
            return fps;
        }

        // Return average of recent FPS measurements
        return this.fpsHistory.length > 0 
            ? this.fpsHistory.reduce((a, b) => a + b) / this.fpsHistory.length 
            : 60;
    }

    /**
     * Get average render time
     */
    getAverageRenderTime() {
        const paintEntries = performance.getEntriesByType('paint');
        if (paintEntries.length === 0) return 0;

        const renderTimes = paintEntries.map(entry => entry.duration);
        return renderTimes.reduce((a, b) => a + b) / renderTimes.length;
    }

    /**
     * Calculate animation complexity score
     */
    calculateAnimationComplexity() {
        let complexity = 0;

        // Count animated elements
        const animatedElements = document.querySelectorAll('[class*="animate"], [style*="animation"]');
        complexity += animatedElements.length;

        // Count particles
        const particleCanvases = document.querySelectorAll('.particle-canvas');
        complexity += particleCanvases.length * 10;

        // Count geometric patterns
        const geometricPatterns = document.querySelectorAll('.geometric-pattern');
        complexity += geometricPatterns.length * 2;

        // Count glow effects
        const glowEffects = document.querySelectorAll('.glow-effect');
        complexity += glowEffects.length * 3;

        return complexity;
    }

    /**
     * Record long task
     */
    recordLongTask(entry) {
        console.warn(`Long task detected: ${entry.duration}ms`);
        this.performanceMetrics.longTasks = this.performanceMetrics.longTasks || [];
        this.performanceMetrics.longTasks.push({
            duration: entry.duration,
            startTime: entry.startTime
        });
    }

    /**
     * Record layout shift
     */
    recordLayoutShift(entry) {
        if (entry.value > 0.1) {
            console.warn(`Large layout shift detected: ${entry.value}`);
            this.performanceMetrics.layoutShifts = this.performanceMetrics.layoutShifts || [];
            this.performanceMetrics.layoutShifts.push({
                value: entry.value,
                startTime: entry.startTime
            });
        }
    }

    /**
     * Analyze test results
     */
    analyzeResults() {
        console.log('=== Animation Performance Test Results ===');
        
        const analysis = {
            overall: this.calculateOverallScore(),
            scenarios: {},
            recommendations: []
        };

        // Analyze each scenario
        for (const [scenarioName, results] of this.testResults) {
            const scenarioAnalysis = this.analyzeScenario(results);
            analysis.scenarios[scenarioName] = scenarioAnalysis;
            
            console.log(`\n${scenarioName.toUpperCase()} Scenario:`);
            console.log(`  Average FPS: ${scenarioAnalysis.avgFPS.toFixed(1)}`);
            console.log(`  Min FPS: ${scenarioAnalysis.minFPS.toFixed(1)}`);
            console.log(`  Memory Usage: ${scenarioAnalysis.avgMemory.toFixed(1)} MB`);
            console.log(`  Render Time: ${scenarioAnalysis.avgRenderTime.toFixed(2)} ms`);
        }

        // Generate recommendations
        analysis.recommendations = this.generateRecommendations(analysis);
        
        console.log('\n=== Recommendations ===');
        analysis.recommendations.forEach((rec, index) => {
            console.log(`${index + 1}. ${rec}`);
        });

        this.lastAnalysis = analysis;
        return analysis;
    }

    /**
     * Analyze individual scenario
     */
    analyzeScenario(results) {
        const analysis = {
            avgFPS: results.fps.reduce((a, b) => a + b, 0) / results.fps.length,
            minFPS: Math.min(...results.fps),
            maxFPS: Math.max(...results.fps),
            avgMemory: results.memory.length > 0 
                ? results.memory.reduce((a, b) => a + b, 0) / results.memory.length / 1024 / 1024 
                : 0,
            avgRenderTime: results.renderTime.reduce((a, b) => a + b, 0) / results.renderTime.length,
            fpsStability: this.calculateFPSStability(results.fps)
        };

        return analysis;
    }

    /**
     * Calculate FPS stability (lower is more stable)
     */
    calculateFPSStability(fpsArray) {
        const mean = fpsArray.reduce((a, b) => a + b) / fpsArray.length;
        const variance = fpsArray.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / fpsArray.length;
        return Math.sqrt(variance);
    }

    /**
     * Calculate overall performance score
     */
    calculateOverallScore() {
        if (this.testResults.size === 0) return 0;

        let totalScore = 0;
        let scenarioCount = 0;

        for (const [scenarioName, results] of this.testResults) {
            const analysis = this.analyzeScenario(results);
            
            // Score based on FPS (0-100)
            const fpsScore = Math.min(100, (analysis.avgFPS / 60) * 100);
            
            // Score based on memory usage (0-100, lower is better)
            const memoryScore = Math.max(0, 100 - (analysis.avgMemory / 100) * 100);
            
            // Score based on render time (0-100, lower is better)
            const renderScore = Math.max(0, 100 - (analysis.avgRenderTime / 16.67) * 100);
            
            const scenarioScore = (fpsScore + memoryScore + renderScore) / 3;
            totalScore += scenarioScore;
            scenarioCount++;
        }

        return totalScore / scenarioCount;
    }

    /**
     * Generate performance recommendations
     */
    generateRecommendations(analysis) {
        const recommendations = [];
        
        // Check FPS performance
        const complexScenario = analysis.scenarios.complex;
        if (complexScenario && complexScenario.avgFPS < 30) {
            recommendations.push('Consider reducing animation complexity - FPS drops below 30 in complex scenarios');
        }

        // Check memory usage
        if (complexScenario && complexScenario.avgMemory > 50) {
            recommendations.push('High memory usage detected - consider optimizing particle systems and large animations');
        }

        // Check render time
        if (complexScenario && complexScenario.avgRenderTime > 16.67) {
            recommendations.push('Render time exceeds 60fps target - optimize CSS animations and reduce DOM complexity');
        }

        // Check FPS stability
        if (complexScenario && complexScenario.fpsStability > 10) {
            recommendations.push('FPS is unstable - consider using consistent animation timing and reducing dynamic effects');
        }

        // Browser-specific recommendations
        const browserInfo = window.browserCompatibilityManager?.browserInfo;
        if (browserInfo) {
            if (browserInfo.name === 'firefox' && complexScenario.avgFPS < 45) {
                recommendations.push('Firefox performance issue detected - consider reducing CSS filter effects');
            }
            
            if (browserInfo.mobile && complexScenario.avgFPS < 40) {
                recommendations.push('Mobile performance issue - implement mobile-specific animation optimizations');
            }
        }

        // Overall score recommendations
        if (analysis.overall < 70) {
            recommendations.push('Overall performance score is low - consider implementing performance-based animation scaling');
        }

        return recommendations;
    }

    /**
     * Export test results
     */
    exportResults() {
        const results = {
            timestamp: new Date().toISOString(),
            browser: window.browserCompatibilityManager?.browserInfo || 'unknown',
            testResults: Object.fromEntries(this.testResults),
            analysis: this.lastAnalysis,
            testConfig: this.testConfig
        };

        const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `animation-performance-test-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        console.log('Test results exported');
    }

    /**
     * Add test-specific CSS
     */
    addTestCSS(css) {
        const style = document.createElement('style');
        style.setAttribute('data-test-css', 'true');
        style.textContent = css;
        document.head.appendChild(style);
    }

    /**
     * Update test status display
     */
    updateTestStatus(message) {
        const statusElement = document.getElementById('test-status');
        if (statusElement) {
            statusElement.textContent = message;
        }
    }

    /**
     * Sleep utility for async testing
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Public method to run quick performance check
     */
    async runQuickPerformanceCheck() {
        console.log('Running quick performance check...');
        
        const startTime = performance.now();
        const initialFPS = this.getCurrentFPS();
        
        // Wait for a few seconds to collect data
        await this.sleep(3000);
        
        const endTime = performance.now();
        const finalFPS = this.getCurrentFPS();
        const avgFPS = (initialFPS + finalFPS) / 2;
        
        const result = {
            duration: endTime - startTime,
            averageFPS: avgFPS,
            memoryUsage: performance.memory ? performance.memory.usedJSHeapSize / 1024 / 1024 : 'unknown',
            animationComplexity: this.calculateAnimationComplexity(),
            recommendation: avgFPS < 30 ? 'Consider reducing animation complexity' : 'Performance looks good'
        };
        
        console.log('Quick performance check results:', result);
        return result;
    }
}

// Initialize animation performance tester
let animationPerformanceTester;

document.addEventListener('DOMContentLoaded', () => {
    animationPerformanceTester = new AnimationPerformanceTester();
    
    // Expose to global scope for debugging
    window.animationPerformanceTester = animationPerformanceTester;
    
    // Expose quick test function
    window.runQuickPerformanceCheck = () => {
        return animationPerformanceTester.runQuickPerformanceCheck();
    };
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationPerformanceTester;
}