/**
 * Glass Comprehensive Test Suite
 * Master test coordinator for iOS-style liquid glass About page testing
 * Integrates animation performance, visual regression, and accessibility tests
 * Requirements: 2.5, 3.5, 5.4
 */

(function() {
    'use strict';

    // Master test suite configuration
    const masterConfig = {
        testSuites: {
            performance: {
                enabled: true,
                timeout: 30000,
                priority: 1,
                dependencies: []
            },
            visual: {
                enabled: true,
                timeout: 20000,
                priority: 2,
                dependencies: []
            },
            accessibility: {
                enabled: true,
                timeout: 25000,
                priority: 3,
                dependencies: []
            }
        },
        
        // Overall test configuration
        globalTimeout: 120000, // 2 minutes total
        enableParallelExecution: false, // Run sequentially for stability
        enableDetailedReporting: true,
        enableVisualIndicators: true,
        
        // Quality thresholds
        qualityThresholds: {
            excellent: 95,
            good: 85,
            acceptable: 70,
            poor: 50
        },
        
        // Test result storage
        resultStorageKey: 'glassTestResults',
        enableResultPersistence: true
    };

    // Master test results
    let masterResults = {
        summary: {
            totalTests: 0,
            totalPassed: 0,
            totalFailed: 0,
            overallPassRate: 0,
            executionTime: 0,
            timestamp: null,
            qualityGrade: 'Unknown'
        },
        suites: {
            performance: null,
            visual: null,
            accessibility: null
        },
        errors: [],
        warnings: []
    };

    // Test execution state
    let testState = {
        isRunning: false,
        currentSuite: null,
        startTime: 0,
        completedSuites: 0,
        totalSuites: 0
    };

    // Utility functions
    function log(message, type = 'info') {
        const styles = {
            info: 'color: #2196F3; font-weight: normal',
            success: 'color: #4CAF50; font-weight: bold',
            error: 'color: #F44336; font-weight: bold',
            warning: 'color: #FF9800; font-weight: bold',
            header: 'color: #9C27B0; font-weight: bold; font-size: 16px',
            master: 'color: #E91E63; font-weight: bold; font-size: 18px; text-shadow: 1px 1px 2px rgba(0,0,0,0.3)'
        };
        
        console.log(`%c[Glass Master] ${message}`, styles[type] || styles.info);
    }

    /**
     * Test Suite Coordinator
     */
    class TestSuiteCoordinator {
        constructor() {
            this.suiteResults = new Map();
            this.eventListeners = new Map();
            this.setupEventListeners();
        }

        setupEventListeners() {
            // Listen for individual test suite completion events
            window.addEventListener('glassPerformanceTestsComplete', (event) => {
                this.handleSuiteCompletion('performance', event.detail);
            });

            window.addEventListener('glassVisualTestsComplete', (event) => {
                this.handleSuiteCompletion('visual', event.detail);
            });

            window.addEventListener('glassAccessibilityTestsComplete', (event) => {
                this.handleSuiteCompletion('accessibility', event.detail);
            });
        }

        async runAllTests() {
            if (testState.isRunning) {
                log('Test suite is already running', 'warning');
                return masterResults;
            }

            log('🚀 STARTING COMPREHENSIVE GLASS TEST SUITE', 'master');
            log('Testing iOS-style liquid glass About page implementation', 'info');
            
            testState.isRunning = true;
            testState.startTime = performance.now();
            testState.completedSuites = 0;
            testState.totalSuites = Object.keys(masterConfig.testSuites).filter(suite => masterConfig.testSuites[suite].enabled).length;

            try {
                // Reset results
                this.resetResults();

                // Run test suites
                if (masterConfig.enableParallelExecution) {
                    await this.runTestsInParallel();
                } else {
                    await this.runTestsSequentially();
                }

                // Wait for all suites to complete
                await this.waitForCompletion();

                // Generate final report
                this.generateMasterReport();

            } catch (error) {
                log(`Master test suite error: ${error.message}`, 'error');
                masterResults.errors.push({
                    type: 'Master Suite Error',
                    message: error.message,
                    timestamp: new Date().toISOString()
                });
            } finally {
                testState.isRunning = false;
            }

            return masterResults;
        }

        async runTestsSequentially() {
            const enabledSuites = Object.entries(masterConfig.testSuites)
                .filter(([name, config]) => config.enabled)
                .sort(([, a], [, b]) => a.priority - b.priority);

            for (const [suiteName, suiteConfig] of enabledSuites) {
                testState.currentSuite = suiteName;
                log(`\n🔄 Starting ${suiteName} test suite...`, 'header');

                try {
                    await this.runSuite(suiteName, suiteConfig);
                } catch (error) {
                    log(`Error in ${suiteName} suite: ${error.message}`, 'error');
                    masterResults.errors.push({
                        suite: suiteName,
                        type: 'Suite Execution Error',
                        message: error.message,
                        timestamp: new Date().toISOString()
                    });
                }
            }
        }

        async runTestsInParallel() {
            const enabledSuites = Object.entries(masterConfig.testSuites)
                .filter(([name, config]) => config.enabled);

            const suitePromises = enabledSuites.map(([suiteName, suiteConfig]) => {
                return this.runSuite(suiteName, suiteConfig).catch(error => {
                    log(`Error in ${suiteName} suite: ${error.message}`, 'error');
                    masterResults.errors.push({
                        suite: suiteName,
                        type: 'Suite Execution Error',
                        message: error.message,
                        timestamp: new Date().toISOString()
                    });
                });
            });

            await Promise.all(suitePromises);
        }

        async runSuite(suiteName, suiteConfig) {
            const timeout = suiteConfig.timeout || 30000;
            
            return new Promise((resolve, reject) => {
                const timeoutId = setTimeout(() => {
                    reject(new Error(`${suiteName} suite timed out after ${timeout}ms`));
                }, timeout);

                // Store resolve function for completion handler
                this.eventListeners.set(suiteName, () => {
                    clearTimeout(timeoutId);
                    resolve();
                });

                // Trigger the appropriate test suite
                this.triggerSuite(suiteName);
            });
        }

        triggerSuite(suiteName) {
            switch (suiteName) {
                case 'performance':
                    if (window.GlassPerformanceTests) {
                        window.GlassPerformanceTests.run();
                    } else {
                        log('Performance test suite not available', 'warning');
                        this.handleSuiteCompletion('performance', null);
                    }
                    break;
                    
                case 'visual':
                    if (window.GlassVisualTests) {
                        window.GlassVisualTests.run();
                    } else {
                        log('Visual test suite not available', 'warning');
                        this.handleSuiteCompletion('visual', null);
                    }
                    break;
                    
                case 'accessibility':
                    if (window.GlassAccessibilityTests) {
                        window.GlassAccessibilityTests.run();
                    } else {
                        log('Accessibility test suite not available', 'warning');
                        this.handleSuiteCompletion('accessibility', null);
                    }
                    break;
                    
                default:
                    log(`Unknown test suite: ${suiteName}`, 'error');
                    this.handleSuiteCompletion(suiteName, null);
            }
        }

        handleSuiteCompletion(suiteName, results) {
            log(`✅ ${suiteName} test suite completed`, 'success');
            
            this.suiteResults.set(suiteName, results);
            masterResults.suites[suiteName] = results;
            testState.completedSuites++;

            // Call the stored resolve function
            const resolveFunction = this.eventListeners.get(suiteName);
            if (resolveFunction) {
                resolveFunction();
                this.eventListeners.delete(suiteName);
            }

            // Update progress
            const progress = (testState.completedSuites / testState.totalSuites * 100).toFixed(1);
            log(`Progress: ${testState.completedSuites}/${testState.totalSuites} suites completed (${progress}%)`, 'info');
        }

        async waitForCompletion() {
            const maxWaitTime = masterConfig.globalTimeout;
            const startWait = performance.now();

            while (testState.completedSuites < testState.totalSuites) {
                if (performance.now() - startWait > maxWaitTime) {
                    throw new Error('Global timeout reached waiting for test completion');
                }
                
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }

        resetResults() {
            masterResults = {
                summary: {
                    totalTests: 0,
                    totalPassed: 0,
                    totalFailed: 0,
                    overallPassRate: 0,
                    executionTime: 0,
                    timestamp: new Date().toISOString(),
                    qualityGrade: 'Unknown'
                },
                suites: {
                    performance: null,
                    visual: null,
                    accessibility: null
                },
                errors: [],
                warnings: []
            };

            this.suiteResults.clear();
        }

        generateMasterReport() {
            const endTime = performance.now();
            const totalTime = endTime - testState.startTime;

            log('\n🏁 COMPREHENSIVE GLASS TEST SUITE COMPLETE', 'master');
            log('='.repeat(60), 'header');

            // Aggregate results from all suites
            let totalTests = 0;
            let totalPassed = 0;
            let totalFailed = 0;

            this.suiteResults.forEach((results, suiteName) => {
                if (results && results.summary) {
                    totalTests += results.summary.totalTests || 0;
                    totalPassed += results.summary.totalPassed || 0;
                    totalFailed += results.summary.totalFailed || 0;
                }
            });

            const overallPassRate = totalTests > 0 ? (totalPassed / totalTests * 100) : 0;
            const qualityGrade = this.calculateQualityGrade(overallPassRate);

            // Update master results
            masterResults.summary = {
                totalTests,
                totalPassed,
                totalFailed,
                overallPassRate: parseFloat(overallPassRate.toFixed(1)),
                executionTime: totalTime,
                timestamp: new Date().toISOString(),
                qualityGrade
            };

            // Display comprehensive results
            this.displayMasterResults();

            // Store results if persistence is enabled
            if (masterConfig.enableResultPersistence) {
                this.storeResults();
            }

            // Trigger master completion event
            window.dispatchEvent(new CustomEvent('glassMasterTestsComplete', {
                detail: masterResults
            }));
        }

        displayMasterResults() {
            const { summary, suites } = masterResults;

            log(`\n📊 MASTER TEST RESULTS:`, 'header');
            log(`Total Tests: ${summary.totalTests}`, 'info');
            log(`Passed: ${summary.totalPassed}`, 'success');
            log(`Failed: ${summary.totalFailed}`, summary.totalFailed > 0 ? 'error' : 'info');
            log(`Pass Rate: ${summary.overallPassRate}%`, this.getPassRateStyle(summary.overallPassRate));
            log(`Quality Grade: ${summary.qualityGrade}`, this.getQualityStyle(summary.qualityGrade));
            log(`Total Execution Time: ${(summary.executionTime / 1000).toFixed(2)} seconds`, 'info');

            // Suite breakdown
            log(`\n📋 SUITE BREAKDOWN:`, 'header');
            Object.entries(suites).forEach(([suiteName, results]) => {
                if (results && results.summary) {
                    const suitePassRate = results.summary.overallPassRate || 0;
                    const suiteTime = ((results.summary.executionTime || 0) / 1000).toFixed(2);
                    
                    log(`${suiteName.toUpperCase()}: ${results.summary.totalPassed}/${results.summary.totalTests} ` +
                        `(${suitePassRate}%) - ${suiteTime}s`, this.getPassRateStyle(suitePassRate));
                } else {
                    log(`${suiteName.toUpperCase()}: Not executed or failed`, 'error');
                }
            });

            // Quality assessment
            this.displayQualityAssessment();

            // Error summary
            if (masterResults.errors.length > 0) {
                log(`\n❌ ERRORS ENCOUNTERED:`, 'error');
                masterResults.errors.forEach((error, index) => {
                    log(`${index + 1}. [${error.suite || 'Master'}] ${error.type}: ${error.message}`, 'error');
                });
            }

            // Recommendations
            this.displayRecommendations();
        }

        displayQualityAssessment() {
            const { overallPassRate, qualityGrade } = masterResults.summary;

            log(`\n🎯 QUALITY ASSESSMENT:`, 'header');
            
            if (qualityGrade === 'Excellent') {
                log('🌟 EXCELLENT: iOS-style glass implementation exceeds all quality standards', 'success');
                log('   • Animation performance is optimal', 'success');
                log('   • Visual effects are pixel-perfect', 'success');
                log('   • Accessibility is fully compliant', 'success');
            } else if (qualityGrade === 'Good') {
                log('✅ GOOD: Implementation meets most quality standards', 'success');
                log('   • Minor optimizations may be beneficial', 'info');
                log('   • Overall user experience is solid', 'info');
            } else if (qualityGrade === 'Acceptable') {
                log('⚠️ ACCEPTABLE: Implementation has room for improvement', 'warning');
                log('   • Some performance or visual issues detected', 'warning');
                log('   • Consider addressing failed tests', 'warning');
            } else {
                log('❌ NEEDS IMPROVEMENT: Significant issues require attention', 'error');
                log('   • Performance, visual, or accessibility problems detected', 'error');
                log('   • Review failed tests and implement fixes', 'error');
            }
        }

        displayRecommendations() {
            const { suites, summary } = masterResults;

            log(`\n💡 RECOMMENDATIONS:`, 'header');

            // Performance recommendations
            if (suites.performance && suites.performance.summary.overallPassRate < 85) {
                log('🚀 Performance: Consider optimizing animations and reducing complexity', 'warning');
            }

            // Visual recommendations
            if (suites.visual && suites.visual.summary.overallPassRate < 85) {
                log('🎨 Visual: Review glass effects consistency and color usage', 'warning');
            }

            // Accessibility recommendations
            if (suites.accessibility && suites.accessibility.summary.overallPassRate < 85) {
                log('♿ Accessibility: Improve keyboard navigation and screen reader support', 'warning');
            }

            // General recommendations
            if (summary.overallPassRate >= 95) {
                log('🎉 Excellent work! Consider documenting best practices for future projects', 'success');
            } else if (summary.overallPassRate >= 85) {
                log('👍 Good implementation! Focus on addressing the remaining issues', 'info');
            } else {
                log('🔧 Prioritize fixing critical issues before deployment', 'warning');
            }
        }

        calculateQualityGrade(passRate) {
            if (passRate >= masterConfig.qualityThresholds.excellent) return 'Excellent';
            if (passRate >= masterConfig.qualityThresholds.good) return 'Good';
            if (passRate >= masterConfig.qualityThresholds.acceptable) return 'Acceptable';
            return 'Needs Improvement';
        }

        getPassRateStyle(passRate) {
            if (passRate >= 90) return 'success';
            if (passRate >= 70) return 'warning';
            return 'error';
        }

        getQualityStyle(grade) {
            switch (grade) {
                case 'Excellent': return 'success';
                case 'Good': return 'success';
                case 'Acceptable': return 'warning';
                default: return 'error';
            }
        }

        storeResults() {
            try {
                localStorage.setItem(masterConfig.resultStorageKey, JSON.stringify(masterResults));
                log('Test results stored successfully', 'info');
            } catch (error) {
                log(`Failed to store results: ${error.message}`, 'warning');
            }
        }

        loadStoredResults() {
            try {
                const stored = localStorage.getItem(masterConfig.resultStorageKey);
                return stored ? JSON.parse(stored) : null;
            } catch (error) {
                log(`Failed to load stored results: ${error.message}`, 'warning');
                return null;
            }
        }
    }

    /**
     * Test Results Analyzer
     */
    class TestResultsAnalyzer {
        static analyzeResults(results) {
            const analysis = {
                strengths: [],
                weaknesses: [],
                criticalIssues: [],
                recommendations: []
            };

            // Analyze each suite
            Object.entries(results.suites).forEach(([suiteName, suiteResults]) => {
                if (!suiteResults) return;

                const passRate = suiteResults.summary.overallPassRate || 0;
                
                if (passRate >= 90) {
                    analysis.strengths.push(`${suiteName} implementation is excellent (${passRate}%)`);
                } else if (passRate >= 70) {
                    analysis.weaknesses.push(`${suiteName} has minor issues (${passRate}%)`);
                } else {
                    analysis.criticalIssues.push(`${suiteName} has significant problems (${passRate}%)`);
                }
            });

            // Generate recommendations
            if (analysis.criticalIssues.length > 0) {
                analysis.recommendations.push('Address critical issues before deployment');
            }
            if (analysis.weaknesses.length > 0) {
                analysis.recommendations.push('Consider optimizing areas with minor issues');
            }
            if (analysis.strengths.length === Object.keys(results.suites).length) {
                analysis.recommendations.push('Excellent implementation! Document best practices');
            }

            return analysis;
        }
    }

    // Initialize the master test suite
    const coordinator = new TestSuiteCoordinator();

    // Public API
    window.GlassMasterTestSuite = {
        run: () => coordinator.runAllTests(),
        results: () => masterResults,
        config: masterConfig,
        coordinator: coordinator,
        analyzer: TestResultsAnalyzer,
        
        // Utility methods
        getStoredResults: () => coordinator.loadStoredResults(),
        clearStoredResults: () => {
            localStorage.removeItem(masterConfig.resultStorageKey);
            log('Stored results cleared', 'info');
        },
        
        // Configuration methods
        enableSuite: (suiteName) => {
            if (masterConfig.testSuites[suiteName]) {
                masterConfig.testSuites[suiteName].enabled = true;
                log(`${suiteName} suite enabled`, 'info');
            }
        },
        
        disableSuite: (suiteName) => {
            if (masterConfig.testSuites[suiteName]) {
                masterConfig.testSuites[suiteName].enabled = false;
                log(`${suiteName} suite disabled`, 'info');
            }
        }
    };

    // Auto-initialize if all dependencies are loaded
    function checkDependenciesAndRun() {
        const requiredSuites = ['GlassPerformanceTests', 'GlassVisualTests', 'GlassAccessibilityTests'];
        const availableSuites = requiredSuites.filter(suite => window[suite]);
        
        if (availableSuites.length === requiredSuites.length) {
            log('All test suites loaded, starting comprehensive testing in 5 seconds...', 'info');
            setTimeout(() => {
                coordinator.runAllTests();
            }, 5000);
        } else {
            const missingSuites = requiredSuites.filter(suite => !window[suite]);
            log(`Waiting for test suites to load. Missing: ${missingSuites.join(', ')}`, 'warning');
            setTimeout(checkDependenciesAndRun, 1000);
        }
    }

    // Start dependency check when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkDependenciesAndRun);
    } else {
        checkDependenciesAndRun();
    }

})();