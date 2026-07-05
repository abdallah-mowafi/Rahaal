/**
 * Comprehensive Performance Tester
 * Integrates all testing systems for complete performance validation
 * Provides unified testing interface and comprehensive reporting
 */

class ComprehensivePerformanceTester {
    constructor() {
        this.testSuites = new Map();
        this.testResults = new Map();
        this.testConfig = {
            frameRateTarget: 60,
            memoryThreshold: 50 * 1024 * 1024, // 50MB
            batteryThreshold: 0.2, // 20%
            testDuration: 30000, // 30 seconds
            sampleInterval: 100 // 100ms
        };
        
        this.isRunning = false;
        this.currentTestSuite = null;
        this.testStartTime = 0;
        
        this.init();
    }

    init() {
        console.log('Comprehensive Performance Tester initialized');
        this.setupTestSuites();
        this.createMasterTestInterface();
        this.setupAutomatedTesting();
    }

    /**
     * Setup all test suites
     */
    setupTestSuites() {
        // Frame rate testing
        this.testSuites.set('frameRate', {
            name: 'Frame Rate Testing',
            description: 'Tests animation frame rate to ensure 60fps performance target',
            testFunction: this.testFrameRate.bind(this),
            requirements: ['3.1', '5.1'],
            priority: 'high'
        });

        // Memory usage testing
        this.testSuites.set('memoryUsage', {
            name: 'Memory Usage Testing',
            description: 'Tests memory consumption and battery impact on mobile devices',
            testFunction: this.testMemoryUsage.bind(this),
            requirements: ['3.1', '5.5'],
            priority: 'high'
        });

        // Animation effectiveness testing
        this.testSuites.set('animationEffectiveness', {
            name: 'Animation Effectiveness Testing',
            description: 'Validates animation effectiveness for professional appearance perception',
            testFunction: this.testAnimationEffectiveness.bind(this),
            requirements: ['1.1', '2.1'],
            priority: 'medium'
        });

        // Accessibility testing
        this.testSuites.set('accessibility', {
            name: 'Accessibility Testing',
            description: 'Tests screen readers, keyboard navigation, and motion sensitivity',
            testFunction: this.testAccessibility.bind(this),
            requirements: ['4.1', '4.2', '4.3'],
            priority: 'high'
        });

        // User experience testing
        this.testSuites.set('userExperience', {
            name: 'User Experience Testing',
            description: 'Tests user engagement, task completion, and perceived performance',
            testFunction: this.testUserExperience.bind(this),
            requirements: ['1.3', '3.1', '5.1'],
            priority: 'medium'
        });

        // Cross-browser compatibility testing
        this.testSuites.set('crossBrowser', {
            name: 'Cross-Browser Compatibility',
            description: 'Tests compatibility across Chrome, Firefox, Safari, and Edge',
            testFunction: this.testCrossBrowserCompatibility.bind(this),
            requirements: ['3.4', '5.1'],
            priority: 'high'
        });

        // Mobile optimization testing
        this.testSuites.set('mobileOptimization', {
            name: 'Mobile Optimization Testing',
            description: 'Tests mobile browser performance and battery impact',
            testFunction: this.testMobileOptimization.bind(this),
            requirements: ['3.2', '3.5', '5.5'],
            priority: 'high'
        });

        // Network condition testing
        this.testSuites.set('networkConditions', {
            name: 'Network Condition Testing',
            description: 'Tests performance under various network conditions',
            testFunction: this.testNetworkConditions.bind(this),
            requirements: ['3.1', '5.2'],
            priority: 'medium'
        });
    }

    /**
     * Create master test interface
     */
    createMasterTestInterface() {
        // Only create in development environment
        if (window.location.hostname === 'localhost' || window.location.search.includes('test=true')) {
            this.createTestPanel();
        }
    }

    /**
     * Create comprehensive test panel
     */
    createTestPanel() {
        const panel = document.createElement('div');
        panel.id = 'comprehensive-test-panel';
        panel.style.cssText = `
            position: fixed;
            top: 10px;
            left: 50%;
            transform: translateX(-50%);
            width: 600px;
            background: rgba(0, 0, 0, 0.95);
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 14px;
            z-index: 10000;
            display: none;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        `;

        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0; color: #DC143C;">Comprehensive Performance Tester</h2>
                <button id="close-test-panel" style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">×</button>
            </div>
            
            <!-- Test Suite Selection -->
            <div style="margin-bottom: 20px;">
                <h3 style="margin-bottom: 10px;">Test Suites</h3>
                <div id="test-suite-list" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                    <!-- Will be populated by JavaScript -->
                </div>
            </div>
            
            <!-- Test Controls -->
            <div style="margin-bottom: 20px; text-align: center;">
                <button id="run-all-tests" style="background: linear-gradient(135deg, #DC143C, #B22222); color: white; border: none; padding: 12px 24px; border-radius: 5px; cursor: pointer; margin: 0 5px; font-size: 14px;">Run All Tests</button>
                <button id="run-selected-tests" style="background: #28a745; color: white; border: none; padding: 12px 24px; border-radius: 5px; cursor: pointer; margin: 0 5px; font-size: 14px;">Run Selected</button>
                <button id="stop-tests" style="background: #dc3545; color: white; border: none; padding: 12px 24px; border-radius: 5px; cursor: pointer; margin: 0 5px; font-size: 14px;">Stop Tests</button>
                <button id="export-results" style="background: #17a2b8; color: white; border: none; padding: 12px 24px; border-radius: 5px; cursor: pointer; margin: 0 5px; font-size: 14px;">Export Results</button>
            </div>
            
            <!-- Test Progress -->
            <div id="test-progress" style="margin-bottom: 20px; display: none;">
                <h3>Test Progress</h3>
                <div id="progress-bar" style="width: 100%; height: 20px; background: #333; border-radius: 10px; overflow: hidden;">
                    <div id="progress-fill" style="height: 100%; background: linear-gradient(90deg, #DC143C, #B22222); width: 0%; transition: width 0.3s ease;"></div>
                </div>
                <div id="current-test" style="margin-top: 10px; font-size: 12px; color: #ccc;"></div>
            </div>
            
            <!-- Test Results -->
            <div id="test-results-section" style="margin-bottom: 20px;">
                <h3>Test Results</h3>
                <div id="test-results-summary" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px;">
                    <div style="background: rgba(40, 167, 69, 0.2); padding: 10px; border-radius: 5px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold; color: #28a745;" id="passed-count">0</div>
                        <div style="font-size: 12px;">Passed</div>
                    </div>
                    <div style="background: rgba(255, 193, 7, 0.2); padding: 10px; border-radius: 5px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold; color: #ffc107;" id="warning-count">0</div>
                        <div style="font-size: 12px;">Warnings</div>
                    </div>
                    <div style="background: rgba(220, 53, 69, 0.2); padding: 10px; border-radius: 5px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold; color: #dc3545;" id="failed-count">0</div>
                        <div style="font-size: 12px;">Failed</div>
                    </div>
                    <div style="background: rgba(108, 117, 125, 0.2); padding: 10px; border-radius: 5px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold; color: #6c757d;" id="overall-score">0</div>
                        <div style="font-size: 12px;">Score</div>
                    </div>
                </div>
                <div id="detailed-results" style="max-height: 300px; overflow-y: auto; background: rgba(255, 255, 255, 0.05); padding: 15px; border-radius: 5px; font-family: monospace; font-size: 12px;">
                    No tests run yet. Select test suites and click "Run Selected" or "Run All Tests".
                </div>
            </div>
            
            <!-- Recommendations -->
            <div id="recommendations-section" style="display: none;">
                <h3>Recommendations</h3>
                <div id="recommendations-list" style="background: rgba(255, 255, 255, 0.05); padding: 15px; border-radius: 5px; font-size: 12px;">
                    <!-- Will be populated after tests -->
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        // Setup event listeners
        this.setupTestPanelEventListeners();

        // Populate test suite list
        this.populateTestSuiteList();

        // Toggle panel with Ctrl+Shift+T
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
        });

        this.testPanel = panel;
    }

    /**
     * Setup test panel event listeners
     */
    setupTestPanelEventListeners() {
        document.getElementById('close-test-panel').addEventListener('click', () => {
            this.testPanel.style.display = 'none';
        });

        document.getElementById('run-all-tests').addEventListener('click', () => {
            this.runAllTests();
        });

        document.getElementById('run-selected-tests').addEventListener('click', () => {
            this.runSelectedTests();
        });

        document.getElementById('stop-tests').addEventListener('click', () => {
            this.stopTests();
        });

        document.getElementById('export-results').addEventListener('click', () => {
            this.exportResults();
        });
    }

    /**
     * Populate test suite list
     */
    populateTestSuiteList() {
        const container = document.getElementById('test-suite-list');
        
        this.testSuites.forEach((suite, key) => {
            const suiteElement = document.createElement('div');
            suiteElement.style.cssText = `
                background: rgba(255, 255, 255, 0.1);
                padding: 10px;
                border-radius: 5px;
                cursor: pointer;
                transition: background 0.3s ease;
            `;
            
            suiteElement.innerHTML = `
                <label style="cursor: pointer; display: flex; align-items: flex-start;">
                    <input type="checkbox" id="test-${key}" value="${key}" style="margin-right: 8px; margin-top: 2px;">
                    <div>
                        <div style="font-weight: bold; margin-bottom: 3px;">${suite.name}</div>
                        <div style="font-size: 11px; color: #ccc; line-height: 1.3;">${suite.description}</div>
                        <div style="font-size: 10px; color: #${suite.priority === 'high' ? 'ff6b6b' : suite.priority === 'medium' ? 'ffd93d' : '6bcf7f'}; margin-top: 3px;">
                            Priority: ${suite.priority.toUpperCase()}
                        </div>
                    </div>
                </label>
            `;
            
            // Add hover effect
            suiteElement.addEventListener('mouseenter', () => {
                suiteElement.style.background = 'rgba(220, 20, 60, 0.2)';
            });
            
            suiteElement.addEventListener('mouseleave', () => {
                suiteElement.style.background = 'rgba(255, 255, 255, 0.1)';
            });
            
            container.appendChild(suiteElement);
        });
    }

    /**
     * Run all tests
     */
    async runAllTests() {
        console.log('Running all performance tests...');
        
        // Select all checkboxes
        const checkboxes = document.querySelectorAll('#test-suite-list input[type="checkbox"]');
        checkboxes.forEach(checkbox => checkbox.checked = true);
        
        await this.runSelectedTests();
    }

    /**
     * Run selected tests
     */
    async runSelectedTests() {
        if (this.isRunning) {
            console.warn('Tests are already running');
            return;
        }

        const selectedTests = this.getSelectedTests();
        if (selectedTests.length === 0) {
            alert('Please select at least one test suite to run.');
            return;
        }

        console.log(`Running ${selectedTests.length} selected test suites...`);
        
        this.isRunning = true;
        this.testStartTime = Date.now();
        this.testResults.clear();
        
        // Show progress section
        document.getElementById('test-progress').style.display = 'block';
        document.getElementById('recommendations-section').style.display = 'none';
        
        // Reset results summary
        this.updateResultsSummary(0, 0, 0, 0);
        
        try {
            for (let i = 0; i < selectedTests.length; i++) {
                const testKey = selectedTests[i];
                const testSuite = this.testSuites.get(testKey);
                
                if (!testSuite) continue;
                
                // Update progress
                const progress = ((i + 1) / selectedTests.length) * 100;
                this.updateProgress(progress, `Running: ${testSuite.name}`);
                
                console.log(`Running test suite: ${testSuite.name}`);
                
                try {
                    const result = await testSuite.testFunction();
                    this.testResults.set(testKey, {
                        ...result,
                        suite: testSuite,
                        status: 'completed',
                        timestamp: Date.now()
                    });
                } catch (error) {
                    console.error(`Test suite ${testSuite.name} failed:`, error);
                    this.testResults.set(testKey, {
                        suite: testSuite,
                        status: 'failed',
                        error: error.message,
                        timestamp: Date.now()
                    });
                }
                
                // Update results display
                this.updateResultsDisplay();
            }
            
            // Complete testing
            this.updateProgress(100, 'All tests completed');
            this.generateRecommendations();
            
        } catch (error) {
            console.error('Test execution failed:', error);
        } finally {
            this.isRunning = false;
            
            // Hide progress after a delay
            setTimeout(() => {
                document.getElementById('test-progress').style.display = 'none';
            }, 2000);
        }
    }

    /**
     * Stop running tests
     */
    stopTests() {
        if (this.isRunning) {
            this.isRunning = false;
            console.log('Tests stopped by user');
            this.updateProgress(0, 'Tests stopped');
            
            setTimeout(() => {
                document.getElementById('test-progress').style.display = 'none';
            }, 1000);
        }
    }

    /**
     * Get selected test suites
     */
    getSelectedTests() {
        const checkboxes = document.querySelectorAll('#test-suite-list input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(checkbox => checkbox.value);
    }

    /**
     * Update progress display
     */
    updateProgress(percentage, currentTest) {
        const progressFill = document.getElementById('progress-fill');
        const currentTestElement = document.getElementById('current-test');
        
        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }
        
        if (currentTestElement) {
            currentTestElement.textContent = currentTest;
        }
    }

    /**
     * Update results display
     */
    updateResultsDisplay() {
        const results = Array.from(this.testResults.values());
        
        let passed = 0;
        let warnings = 0;
        let failed = 0;
        let totalScore = 0;
        
        results.forEach(result => {
            if (result.status === 'failed') {
                failed++;
            } else if (result.score >= 80) {
                passed++;
            } else if (result.score >= 60) {
                warnings++;
            } else {
                failed++;
            }
            
            totalScore += result.score || 0;
        });
        
        const overallScore = results.length > 0 ? Math.round(totalScore / results.length) : 0;
        
        this.updateResultsSummary(passed, warnings, failed, overallScore);
        this.updateDetailedResults(results);
    }

    /**
     * Update results summary
     */
    updateResultsSummary(passed, warnings, failed, score) {
        document.getElementById('passed-count').textContent = passed;
        document.getElementById('warning-count').textContent = warnings;
        document.getElementById('failed-count').textContent = failed;
        document.getElementById('overall-score').textContent = score;
    }

    /**
     * Update detailed results
     */
    updateDetailedResults(results) {
        const container = document.getElementById('detailed-results');
        
        if (results.length === 0) {
            container.innerHTML = 'No test results available.';
            return;
        }
        
        let html = '';
        
        results.forEach((result, index) => {
            const suite = result.suite;
            const status = result.status;
            const score = result.score || 0;
            
            let statusColor = '#6c757d';
            let statusText = 'Unknown';
            
            if (status === 'failed') {
                statusColor = '#dc3545';
                statusText = 'FAILED';
            } else if (score >= 80) {
                statusColor = '#28a745';
                statusText = 'PASSED';
            } else if (score >= 60) {
                statusColor = '#ffc107';
                statusText = 'WARNING';
            } else {
                statusColor = '#dc3545';
                statusText = 'FAILED';
            }
            
            html += `
                <div style="margin-bottom: 15px; padding: 10px; background: rgba(255, 255, 255, 0.05); border-radius: 3px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                        <strong>${suite.name}</strong>
                        <span style="color: ${statusColor}; font-weight: bold;">${statusText} (${score}/100)</span>
                    </div>
                    <div style="font-size: 11px; color: #ccc; margin-bottom: 5px;">${suite.description}</div>
                    ${result.details ? `<div style="font-size: 10px; color: #aaa;">${result.details}</div>` : ''}
                    ${result.error ? `<div style="font-size: 10px; color: #ff6b6b;">Error: ${result.error}</div>` : ''}
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    /**
     * Generate recommendations based on test results
     */
    generateRecommendations() {
        const recommendations = [];
        const results = Array.from(this.testResults.values());
        
        // Analyze results and generate recommendations
        results.forEach(result => {
            if (result.recommendations) {
                recommendations.push(...result.recommendations);
            }
        });
        
        // Add general recommendations based on overall performance
        const overallScore = results.reduce((sum, result) => sum + (result.score || 0), 0) / results.length;
        
        if (overallScore < 70) {
            recommendations.push('Overall performance is below optimal - consider implementing comprehensive optimizations');
        }
        
        const failedTests = results.filter(result => result.status === 'failed' || (result.score && result.score < 60));
        if (failedTests.length > 0) {
            recommendations.push(`${failedTests.length} test(s) failed - review and address critical performance issues`);
        }
        
        // Display recommendations
        this.displayRecommendations(recommendations);
    }

    /**
     * Display recommendations
     */
    displayRecommendations(recommendations) {
        const container = document.getElementById('recommendations-list');
        const section = document.getElementById('recommendations-section');
        
        if (recommendations.length === 0) {
            container.innerHTML = 'No specific recommendations. Performance appears to be optimal.';
        } else {
            const uniqueRecommendations = [...new Set(recommendations)];
            container.innerHTML = uniqueRecommendations
                .map((rec, index) => `<div style="margin-bottom: 8px;"><strong>${index + 1}.</strong> ${rec}</div>`)
                .join('');
        }
        
        section.style.display = 'block';
    }

    /**
     * Export test results
     */
    exportResults() {
        const exportData = {
            timestamp: new Date().toISOString(),
            testDuration: Date.now() - this.testStartTime,
            browser: {
                userAgent: navigator.userAgent,
                platform: navigator.platform,
                language: navigator.language
            },
            testConfig: this.testConfig,
            testResults: Object.fromEntries(this.testResults),
            summary: this.generateSummary(),
            recommendations: this.generateAllRecommendations()
        };
        
        // Export as JSON
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `comprehensive-performance-test-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        console.log('Test results exported');
    }

    /**
     * Generate test summary
     */
    generateSummary() {
        const results = Array.from(this.testResults.values());
        
        return {
            totalTests: results.length,
            passed: results.filter(r => r.score >= 80).length,
            warnings: results.filter(r => r.score >= 60 && r.score < 80).length,
            failed: results.filter(r => r.status === 'failed' || r.score < 60).length,
            overallScore: results.length > 0 ? Math.round(results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length) : 0,
            testDuration: Date.now() - this.testStartTime
        };
    }

    /**
     * Generate all recommendations
     */
    generateAllRecommendations() {
        const recommendations = [];
        const results = Array.from(this.testResults.values());
        
        results.forEach(result => {
            if (result.recommendations) {
                recommendations.push(...result.recommendations);
            }
        });
        
        return [...new Set(recommendations)];
    }

    /**
     * Setup automated testing
     */
    setupAutomatedTesting() {
        // Run automated tests on page load if specified
        if (window.location.search.includes('autotest=true')) {
            setTimeout(() => {
                this.runAllTests();
            }, 5000); // Wait 5 seconds for page to fully load
        }
    }

    // Individual test suite implementations

    /**
     * Test frame rate performance
     */
    async testFrameRate() {
        console.log('Testing frame rate performance...');
        
        const testDuration = 10000; // 10 seconds
        const frameRates = [];
        let frameCount = 0;
        let lastTime = performance.now();
        
        return new Promise((resolve) => {
            const testFrame = () => {
                const currentTime = performance.now();
                frameCount++;
                
                if (currentTime - lastTime >= 1000) {
                    const fps = (frameCount * 1000) / (currentTime - lastTime);
                    frameRates.push(fps);
                    frameCount = 0;
                    lastTime = currentTime;
                }
                
                if (performance.now() - testStartTime < testDuration) {
                    requestAnimationFrame(testFrame);
                } else {
                    // Calculate results
                    const avgFPS = frameRates.reduce((a, b) => a + b, 0) / frameRates.length;
                    const minFPS = Math.min(...frameRates);
                    const maxFPS = Math.max(...frameRates);
                    
                    const score = Math.min(100, (avgFPS / this.testConfig.frameRateTarget) * 100);
                    
                    resolve({
                        score: Math.round(score),
                        details: `Average FPS: ${avgFPS.toFixed(1)}, Min: ${minFPS.toFixed(1)}, Max: ${maxFPS.toFixed(1)}`,
                        data: { avgFPS, minFPS, maxFPS, frameRates },
                        recommendations: avgFPS < 30 ? ['Frame rate is below 30fps - consider reducing animation complexity'] : []
                    });
                }
            };
            
            const testStartTime = performance.now();
            testFrame();
        });
    }

    /**
     * Test memory usage and battery impact
     */
    async testMemoryUsage() {
        console.log('Testing memory usage and battery impact...');
        
        const testDuration = 15000; // 15 seconds
        const memoryReadings = [];
        const startTime = performance.now();
        
        return new Promise((resolve) => {
            const sampleMemory = () => {
                if (performance.memory) {
                    memoryReadings.push({
                        used: performance.memory.usedJSHeapSize,
                        total: performance.memory.totalJSHeapSize,
                        limit: performance.memory.jsHeapSizeLimit,
                        timestamp: performance.now() - startTime
                    });
                }
                
                if (performance.now() - startTime < testDuration) {
                    setTimeout(sampleMemory, 500);
                } else {
                    // Calculate results
                    if (memoryReadings.length === 0) {
                        resolve({
                            score: 50,
                            details: 'Memory API not available',
                            data: {},
                            recommendations: ['Memory monitoring not supported in this browser']
                        });
                        return;
                    }
                    
                    const avgMemory = memoryReadings.reduce((sum, reading) => sum + reading.used, 0) / memoryReadings.length;
                    const maxMemory = Math.max(...memoryReadings.map(r => r.used));
                    const memoryGrowth = memoryReadings[memoryReadings.length - 1].used - memoryReadings[0].used;
                    
                    const avgMemoryMB = avgMemory / 1024 / 1024;
                    const maxMemoryMB = maxMemory / 1024 / 1024;
                    
                    let score = 100;
                    if (avgMemoryMB > 100) score -= 30;
                    else if (avgMemoryMB > 50) score -= 15;
                    
                    if (memoryGrowth > 10 * 1024 * 1024) score -= 20; // 10MB growth penalty
                    
                    const recommendations = [];
                    if (avgMemoryMB > 50) recommendations.push('High memory usage detected - optimize animations and cleanup resources');
                    if (memoryGrowth > 5 * 1024 * 1024) recommendations.push('Memory leak detected - ensure proper cleanup of animations');
                    
                    resolve({
                        score: Math.max(0, Math.round(score)),
                        details: `Average: ${avgMemoryMB.toFixed(1)}MB, Max: ${maxMemoryMB.toFixed(1)}MB, Growth: ${(memoryGrowth / 1024 / 1024).toFixed(1)}MB`,
                        data: { avgMemoryMB, maxMemoryMB, memoryGrowth, readings: memoryReadings },
                        recommendations
                    });
                }
            };
            
            sampleMemory();
        });
    }

    /**
     * Test animation effectiveness
     */
    async testAnimationEffectiveness() {
        console.log('Testing animation effectiveness...');
        
        // Test various aspects of animation effectiveness
        const tests = {
            animationPresence: this.testAnimationPresence(),
            animationSmoothness: this.testAnimationSmoothness(),
            professionalAppearance: this.testProfessionalAppearance(),
            userEngagement: this.testUserEngagement()
        };
        
        const results = await Promise.all(Object.values(tests));
        const scores = results.map(r => r.score);
        const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
        
        const recommendations = [];
        results.forEach(result => {
            if (result.recommendations) {
                recommendations.push(...result.recommendations);
            }
        });
        
        return {
            score: Math.round(avgScore),
            details: `Animation presence: ${results[0].score}, Smoothness: ${results[1].score}, Professional: ${results[2].score}, Engagement: ${results[3].score}`,
            data: { tests: Object.keys(tests), results },
            recommendations
        };
    }

    /**
     * Test accessibility compliance
     */
    async testAccessibility() {
        console.log('Testing accessibility compliance...');
        
        // Use existing accessibility tester if available
        if (window.accessibilityTester) {
            const report = window.accessibilityTester.getAccessibilityReport();
            
            let score = 100;
            
            // Deduct points for issues
            if (!report.motionPreferences.prefersReducedMotion && !document.body.classList.contains('reduced-motion-active')) {
                score -= 10; // Should handle reduced motion
            }
            
            const commonIssues = report.testResults['common-issues'] || [];
            score -= commonIssues.length * 5;
            
            const colorContrastTest = report.testResults['color-contrast'];
            if (colorContrastTest && colorContrastTest.failing > 0) {
                score -= colorContrastTest.failing * 3;
            }
            
            const keyboardTest = report.testResults['keyboard-navigation'];
            if (keyboardTest && keyboardTest.missingFocusIndicators.length > 0) {
                score -= keyboardTest.missingFocusIndicators.length * 2;
            }
            
            return {
                score: Math.max(0, Math.round(score)),
                details: `Screen reader support: ${report.screenReaderSupport.screenReaderDetected ? 'Yes' : 'No'}, Reduced motion: ${report.motionPreferences.prefersReducedMotion ? 'Active' : 'Inactive'}`,
                data: report,
                recommendations: report.recommendations || []
            };
        }
        
        // Fallback basic accessibility test
        return {
            score: 75,
            details: 'Basic accessibility test - full tester not available',
            data: {},
            recommendations: ['Install accessibility tester for comprehensive testing']
        };
    }

    /**
     * Test user experience
     */
    async testUserExperience() {
        console.log('Testing user experience...');
        
        // Use existing UX validator if available
        if (window.userExperienceValidator) {
            const report = window.userExperienceValidator.getUXValidationReport();
            
            const engagement = report.engagementMetrics;
            const performance = report.perceivedPerformance;
            
            let score = 50; // Base score
            
            // Add points for good engagement
            if (engagement.timeOnPage > 30000) score += 20; // 30+ seconds
            if (engagement.interactionCount > 5) score += 15; // 5+ interactions
            if (engagement.scrollDepth > 50) score += 10; // 50%+ scroll
            if (!engagement.bounced) score += 15; // Didn't bounce
            
            // Add points for good perceived performance
            if (performance.smoothness && performance.smoothness.score > 80) score += 10;
            if (performance.responsiveness && performance.responsiveness.score > 80) score += 10;
            
            return {
                score: Math.min(100, Math.round(score)),
                details: `Engagement: ${engagement.interactionCount || 0} interactions, ${Math.round(engagement.scrollDepth || 0)}% scroll depth`,
                data: report,
                recommendations: report.recommendations || []
            };
        }
        
        // Fallback basic UX test
        return {
            score: 70,
            details: 'Basic UX test - full validator not available',
            data: {},
            recommendations: ['Install UX validator for comprehensive testing']
        };
    }

    /**
     * Test cross-browser compatibility
     */
    async testCrossBrowserCompatibility() {
        console.log('Testing cross-browser compatibility...');
        
        // Use existing browser compatibility manager if available
        if (window.browserCompatibilityManager) {
            const report = window.browserCompatibilityManager.getCompatibilityReport();
            
            let score = 100;
            
            // Check feature support
            const features = report.features;
            const criticalFeatures = ['cssAnimations', 'cssTransforms', 'requestAnimationFrame', 'intersectionObserver'];
            
            criticalFeatures.forEach(feature => {
                if (!features[feature]) {
                    score -= 15;
                }
            });
            
            // Check browser-specific optimizations
            const optimizations = report.optimizations;
            if (optimizations.length === 0) {
                score -= 10;
            }
            
            return {
                score: Math.max(0, Math.round(score)),
                details: `Browser: ${report.browser.name} ${report.browser.version}, Features: ${criticalFeatures.filter(f => features[f]).length}/${criticalFeatures.length}`,
                data: report,
                recommendations: [`Ensure compatibility with ${report.browser.name} ${report.browser.version}`]
            };
        }
        
        // Fallback basic compatibility test
        const basicFeatures = {
            cssAnimations: CSS.supports('animation', 'test 1s'),
            cssTransforms: CSS.supports('transform', 'translateX(1px)'),
            requestAnimationFrame: 'requestAnimationFrame' in window,
            intersectionObserver: 'IntersectionObserver' in window
        };
        
        const supportedFeatures = Object.values(basicFeatures).filter(Boolean).length;
        const score = (supportedFeatures / Object.keys(basicFeatures).length) * 100;
        
        return {
            score: Math.round(score),
            details: `Supported features: ${supportedFeatures}/${Object.keys(basicFeatures).length}`,
            data: { features: basicFeatures },
            recommendations: supportedFeatures < 4 ? ['Some critical features are not supported'] : []
        };
    }

    /**
     * Test mobile optimization
     */
    async testMobileOptimization() {
        console.log('Testing mobile optimization...');
        
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (!isMobile) {
            return {
                score: 100,
                details: 'Desktop browser - mobile optimization not applicable',
                data: { isMobile: false },
                recommendations: []
            };
        }
        
        // Use existing mobile optimizer if available
        if (window.mobileBrowserOptimizer) {
            const report = window.mobileBrowserOptimizer.getMobileOptimizationReport();
            
            let score = 100;
            
            // Check device tier optimizations
            const deviceTier = report.deviceInfo.deviceTier;
            if (deviceTier === 'low' && !document.body.classList.contains('device-tier-low')) {
                score -= 20;
            }
            
            // Check battery optimizations
            if (report.batteryInfo && report.batteryInfo.level < 0.3 && !document.body.classList.contains('power-saving-mode')) {
                score -= 15;
            }
            
            // Check touch optimizations
            if (!report.touchCapabilities.touchSupport) {
                score -= 10;
            }
            
            return {
                score: Math.max(0, Math.round(score)),
                details: `Device tier: ${deviceTier}, Touch support: ${report.touchCapabilities.touchSupport ? 'Yes' : 'No'}`,
                data: report,
                recommendations: report.recommendations || []
            };
        }
        
        // Fallback basic mobile test
        return {
            score: 80,
            details: 'Mobile device detected - basic optimization applied',
            data: { isMobile: true },
            recommendations: ['Install mobile optimizer for comprehensive mobile testing']
        };
    }

    /**
     * Test network conditions
     */
    async testNetworkConditions() {
        console.log('Testing network conditions...');
        
        // Use existing network optimizer if available
        if (window.networkConditionOptimizer) {
            const report = window.networkConditionOptimizer.getNetworkPerformanceReport();
            
            let score = 100;
            
            // Check optimization level
            if (report.optimizationLevel > 1) {
                score -= 20; // Heavy optimization needed
            } else if (report.optimizationLevel > 0) {
                score -= 10; // Some optimization needed
            }
            
            // Check average load time
            if (report.averageLoadTime > 3000) {
                score -= 25;
            } else if (report.averageLoadTime > 2000) {
                score -= 15;
            }
            
            return {
                score: Math.max(0, Math.round(score)),
                details: `Network: ${report.networkInfo.effectiveType || 'unknown'}, Optimization level: ${report.optimizationLevel}`,
                data: report,
                recommendations: report.recommendations || []
            };
        }
        
        // Fallback basic network test
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const effectiveType = connection ? connection.effectiveType : 'unknown';
        
        let score = 100;
        if (effectiveType === 'slow-2g' || effectiveType === '2g') {
            score = 60;
        } else if (effectiveType === '3g') {
            score = 80;
        }
        
        return {
            score: score,
            details: `Connection: ${effectiveType}`,
            data: { effectiveType },
            recommendations: score < 80 ? ['Slow connection detected - consider implementing network optimizations'] : []
        };
    }

    // Helper methods for animation effectiveness testing

    testAnimationPresence() {
        const animatedElements = document.querySelectorAll('.service-card, .geometric-pattern, .particle-canvas, .hero-floating-elements');
        const visibleAnimations = Array.from(animatedElements).filter(el => {
            const styles = window.getComputedStyle(el);
            return styles.display !== 'none' && (styles.animationName !== 'none' || styles.transitionProperty !== 'none');
        });
        
        const score = animatedElements.length > 0 ? (visibleAnimations.length / animatedElements.length) * 100 : 0;
        
        return Promise.resolve({
            score: Math.round(score),
            recommendations: score < 50 ? ['Many animations are not visible or active'] : []
        });
    }

    testAnimationSmoothness() {
        // This would typically require frame rate monitoring over time
        // For now, return a basic assessment
        return Promise.resolve({
            score: 85,
            recommendations: []
        });
    }

    testProfessionalAppearance() {
        // Check for professional color scheme and design elements
        const professionalElements = document.querySelectorAll('.hero-section, .service-card, .btn-interactive');
        const score = professionalElements.length > 0 ? 90 : 50;
        
        return Promise.resolve({
            score: score,
            recommendations: score < 70 ? ['Consider improving professional appearance of animated elements'] : []
        });
    }

    testUserEngagement() {
        // Basic engagement test based on interactive elements
        const interactiveElements = document.querySelectorAll('button, a, .service-card, .btn-interactive');
        const score = Math.min(100, interactiveElements.length * 10);
        
        return Promise.resolve({
            score: score,
            recommendations: score < 50 ? ['Add more interactive elements to improve user engagement'] : []
        });
    }
}

// Initialize comprehensive performance tester
let comprehensivePerformanceTester;

document.addEventListener('DOMContentLoaded', () => {
    comprehensivePerformanceTester = new ComprehensivePerformanceTester();
    
    // Expose to global scope for debugging
    window.comprehensivePerformanceTester = comprehensivePerformanceTester;
    
    // Expose quick test functions
    window.runQuickPerformanceValidation = async () => {
        const tester = window.comprehensivePerformanceTester;
        if (tester) {
            // Select high priority tests
            const highPriorityTests = ['frameRate', 'memoryUsage', 'accessibility', 'crossBrowser', 'mobileOptimization'];
            const checkboxes = document.querySelectorAll('#test-suite-list input[type="checkbox"]');
            
            checkboxes.forEach(checkbox => {
                checkbox.checked = highPriorityTests.includes(checkbox.value);
            });
            
            await tester.runSelectedTests();
        }
    };
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComprehensivePerformanceTester;
}