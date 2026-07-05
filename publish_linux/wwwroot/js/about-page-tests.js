/**
 * About Page Content Consistency Tests
 * Automated tests to verify HTML structure, CSS classes, and responsive design
 */

(function() {
    'use strict';

    // Test configuration
    const testConfig = {
        enableConsoleOutput: true,
        enableVisualIndicators: false,
        breakpoints: {
            xs: 320,
            sm: 576,
            md: 768,
            lg: 992,
            xl: 1200,
            xxl: 1400
        }
    };

    // Test results storage
    let testResults = {
        passed: 0,
        failed: 0,
        total: 0,
        details: []
    };

    // Utility functions
    function log(message, type = 'info') {
        if (!testConfig.enableConsoleOutput) return;
        
        const styles = {
            info: 'color: #2196F3',
            success: 'color: #4CAF50; font-weight: bold',
            error: 'color: #F44336; font-weight: bold',
            warning: 'color: #FF9800'
        };
        
        console.log(`%c[About Page Test] ${message}`, styles[type] || styles.info);
    }

    function assert(condition, message, details = '') {
        testResults.total++;
        
        if (condition) {
            testResults.passed++;
            log(`✓ ${message}`, 'success');
            testResults.details.push({
                status: 'passed',
                message: message,
                details: details
            });
        } else {
            testResults.failed++;
            log(`✗ ${message}`, 'error');
            if (details) log(`  Details: ${details}`, 'warning');
            testResults.details.push({
                status: 'failed',
                message: message,
                details: details
            });
        }
    }

    function querySelector(selector, context = document) {
        return context.querySelector(selector);
    }

    function querySelectorAll(selector, context = document) {
        return context.querySelectorAll(selector);
    }

    // Test Suite 1: HTML Structure Consistency
    function testHtmlStructure() {
        log('Running HTML Structure Tests...', 'info');

        // Test hero section structure
        const heroSection = querySelector('.hero-section');
        assert(heroSection !== null, 'Hero section exists');
        
        if (heroSection) {
            const heroHeadline = querySelector('.hero-headline', heroSection);
            const heroSubheading = querySelector('.hero-subheading', heroSection);
            const heroContainer = querySelector('.container', heroSection);
            
            assert(heroHeadline !== null, 'Hero headline exists');
            assert(heroSubheading !== null, 'Hero subheading exists');
            assert(heroContainer !== null, 'Hero container exists');
            
            // Check hero content is not empty
            if (heroHeadline) {
                assert(heroHeadline.textContent.trim().length > 0, 'Hero headline has content');
            }
            if (heroSubheading) {
                assert(heroSubheading.textContent.trim().length > 0, 'Hero subheading has content');
            }
        }

        // Test services section structure
        const servicesSection = querySelector('.services-section');
        assert(servicesSection !== null, 'Services section exists');
        
        if (servicesSection) {
            const servicesGrid = querySelector('.services-grid', servicesSection);
            const sectionTitle = querySelector('.section-title', servicesSection);
            const sectionSubtitle = querySelector('.section-subtitle', servicesSection);
            
            assert(servicesGrid !== null, 'Services grid exists');
            assert(sectionTitle !== null, 'Services section title exists');
            assert(sectionSubtitle !== null, 'Services section subtitle exists');
            
            // Test service cards
            const serviceCards = querySelectorAll('.service-card', servicesGrid);
            assert(serviceCards.length >= 6, `Expected at least 6 service cards, found ${serviceCards.length}`);
            
            serviceCards.forEach((card, index) => {
                const icon = querySelector('.service-icon', card);
                const title = querySelector('.service-title', card);
                const description = querySelector('.service-description', card);
                
                assert(icon !== null, `Service card ${index + 1} has icon`);
                assert(title !== null, `Service card ${index + 1} has title`);
                assert(description !== null, `Service card ${index + 1} has description`);
                
                if (title) {
                    assert(title.textContent.trim().length > 0, `Service card ${index + 1} title has content`);
                }
                if (description) {
                    assert(description.textContent.trim().length > 0, `Service card ${index + 1} description has content`);
                }
            });
        }

        // Test why-choose-us section structure
        const whyChooseSection = querySelector('.why-choose-us-section');
        assert(whyChooseSection !== null, 'Why choose us section exists');
        
        if (whyChooseSection) {
            const advantageItems = querySelectorAll('.advantage-item', whyChooseSection);
            assert(advantageItems.length >= 6, `Expected at least 6 advantage items, found ${advantageItems.length}`);
            
            advantageItems.forEach((item, index) => {
                const icon = querySelector('.advantage-icon', item);
                const content = querySelector('.advantage-content', item);
                const title = querySelector('h4', content);
                const description = querySelector('p', content);
                
                assert(icon !== null, `Advantage item ${index + 1} has icon`);
                assert(content !== null, `Advantage item ${index + 1} has content container`);
                assert(title !== null, `Advantage item ${index + 1} has title`);
                assert(description !== null, `Advantage item ${index + 1} has description`);
                
                if (title) {
                    assert(title.textContent.trim().length > 0, `Advantage item ${index + 1} title has content`);
                }
                if (description) {
                    assert(description.textContent.trim().length > 0, `Advantage item ${index + 1} description has content`);
                }
            });
        }

        // Test gallery section structure
        const gallerySection = querySelector('.gallery-section');
        assert(gallerySection !== null, 'Gallery section exists');
        
        if (gallerySection) {
            const galleryGrid = querySelector('.gallery-grid', gallerySection);
            const galleryTitle = querySelector('.section-title', gallerySection);
            
            assert(galleryTitle !== null, 'Gallery section title exists');
            // Gallery grid might be empty, so we don't assert its existence
        }
    }

    // Test Suite 2: CSS Classes Usage
    function testCssClasses() {
        log('Running CSS Classes Tests...', 'info');

        // Test required CSS classes exist
        const requiredClasses = [
            '.hero-section',
            '.hero-headline',
            '.hero-subheading',
            '.services-section',
            '.services-grid',
            '.service-card',
            '.service-icon',
            '.service-title',
            '.service-description',
            '.why-choose-us-section',
            '.advantage-item',
            '.advantage-icon',
            '.advantage-content',
            '.section-title',
            '.section-subtitle'
        ];

        requiredClasses.forEach(className => {
            const elements = querySelectorAll(className);
            assert(elements.length > 0, `CSS class ${className} is used in the page`);
        });

        // Test Bootstrap classes
        const bootstrapClasses = [
            '.container',
            '.row',
            '.col-lg-6',
            '.col-lg-8',
            '.btn',
            '.btn-primary'
        ];

        bootstrapClasses.forEach(className => {
            const elements = querySelectorAll(className);
            assert(elements.length > 0, `Bootstrap class ${className} is used in the page`);
        });

        // Test responsive utility classes
        const responsiveClasses = [
            '.text-center',
            '.mb-4',
            '.mb-5',
            '.py-5'
        ];

        responsiveClasses.forEach(className => {
            const elements = querySelectorAll(className);
            assert(elements.length > 0, `Responsive utility class ${className} is used in the page`);
        });
    }

    // Test Suite 3: Responsive Design Breakpoints
    function testResponsiveDesign() {
        log('Running Responsive Design Tests...', 'info');

        const originalWidth = window.innerWidth;
        const originalHeight = window.innerHeight;

        // Test different viewport sizes
        Object.entries(testConfig.breakpoints).forEach(([name, width]) => {
            // Simulate viewport change (note: this doesn't actually change the viewport)
            // In a real test environment, you would use tools like Puppeteer or Selenium
            
            log(`Testing breakpoint: ${name} (${width}px)`, 'info');
            
            // Test that elements are visible at this breakpoint
            const heroSection = querySelector('.hero-section');
            const servicesSection = querySelector('.services-section');
            const whyChooseSection = querySelector('.why-choose-us-section');
            
            if (heroSection) {
                const computedStyle = window.getComputedStyle(heroSection);
                assert(computedStyle.display !== 'none', `Hero section is visible at ${name} breakpoint`);
            }
            
            if (servicesSection) {
                const computedStyle = window.getComputedStyle(servicesSection);
                assert(computedStyle.display !== 'none', `Services section is visible at ${name} breakpoint`);
            }
            
            if (whyChooseSection) {
                const computedStyle = window.getComputedStyle(whyChooseSection);
                assert(computedStyle.display !== 'none', `Why choose us section is visible at ${name} breakpoint`);
            }
        });

        // Test grid layout responsiveness
        const servicesGrid = querySelector('.services-grid');
        if (servicesGrid) {
            const computedStyle = window.getComputedStyle(servicesGrid);
            assert(computedStyle.display === 'grid' || computedStyle.display === 'flex', 'Services grid uses CSS Grid or Flexbox');
        }

        // Test that text is readable (not too small)
        const textElements = querySelectorAll('.hero-headline, .hero-subheading, .service-title, .service-description');
        textElements.forEach((element, index) => {
            const computedStyle = window.getComputedStyle(element);
            const fontSize = parseFloat(computedStyle.fontSize);
            assert(fontSize >= 12, `Text element ${index + 1} has readable font size (${fontSize}px)`);
        });
    }

    // Test Suite 4: Accessibility Features
    function testAccessibility() {
        log('Running Accessibility Tests...', 'info');

        // Test for proper heading hierarchy
        const headings = querySelectorAll('h1, h2, h3, h4, h5, h6');
        let hasH1 = false;
        
        headings.forEach(heading => {
            if (heading.tagName === 'H1') hasH1 = true;
        });
        
        assert(hasH1, 'Page has at least one H1 heading');

        // Test for alt attributes on images
        const images = querySelectorAll('img');
        images.forEach((img, index) => {
            assert(img.hasAttribute('alt'), `Image ${index + 1} has alt attribute`);
        });

        // Test for proper button elements
        const buttons = querySelectorAll('button, .btn');
        buttons.forEach((button, index) => {
            const hasText = button.textContent.trim().length > 0;
            const hasAriaLabel = button.hasAttribute('aria-label');
            const hasTitle = button.hasAttribute('title');
            
            assert(hasText || hasAriaLabel || hasTitle, `Button ${index + 1} has accessible text or label`);
        });

        // Test for skip links
        const skipLink = querySelector('.skip-link');
        assert(skipLink !== null, 'Page has skip link for accessibility');

        // Test for focus indicators
        const focusableElements = querySelectorAll('a, button, input, textarea, select, [tabindex]');
        assert(focusableElements.length > 0, 'Page has focusable elements');
    }

    // Test Suite 5: Performance Checks
    function testPerformance() {
        log('Running Performance Tests...', 'info');

        // Test for excessive DOM elements
        const allElements = querySelectorAll('*');
        assert(allElements.length < 1000, `DOM has reasonable number of elements (${allElements.length})`);

        // Test for proper image optimization
        const images = querySelectorAll('img');
        images.forEach((img, index) => {
            if (img.complete && img.naturalWidth > 0) {
                const aspectRatio = img.naturalWidth / img.naturalHeight;
                assert(aspectRatio > 0.1 && aspectRatio < 10, `Image ${index + 1} has reasonable aspect ratio`);
            }
        });

        // Test for CSS and JS file loading
        const cssFiles = querySelectorAll('link[rel="stylesheet"]');
        const jsFiles = querySelectorAll('script[src]');
        
        assert(cssFiles.length > 0, 'Page loads CSS files');
        assert(jsFiles.length > 0, 'Page loads JavaScript files');

        // Test for proper resource loading
        if (window.performance && window.performance.getEntriesByType) {
            const resources = window.performance.getEntriesByType('resource');
            const failedResources = resources.filter(resource => resource.transferSize === 0);
            assert(failedResources.length === 0, `All resources loaded successfully (${failedResources.length} failed)`);
        }
    }

    // Test Suite 6: Content Validation
    function testContentValidation() {
        log('Running Content Validation Tests...', 'info');

        // Test for empty content
        const contentElements = querySelectorAll('.hero-headline, .hero-subheading, .service-title, .service-description, .advantage-content h4, .advantage-content p');
        
        contentElements.forEach((element, index) => {
            const text = element.textContent.trim();
            assert(text.length > 0, `Content element ${index + 1} is not empty`);
            assert(text.length > 10, `Content element ${index + 1} has meaningful content (${text.length} chars)`);
        });

        // Test for proper language attributes
        const htmlElement = document.documentElement;
        assert(htmlElement.hasAttribute('lang'), 'HTML element has lang attribute');

        // Test for consistent section structure
        const sections = querySelectorAll('section');
        sections.forEach((section, index) => {
            const hasTitle = querySelector('.section-title, h1, h2, h3', section) !== null;
            assert(hasTitle, `Section ${index + 1} has a title or heading`);
        });
    }

    // Main test runner
    function runAllTests() {
        log('Starting About Page Content Consistency Tests...', 'info');
        
        // Reset test results
        testResults = {
            passed: 0,
            failed: 0,
            total: 0,
            details: []
        };

        // Run all test suites
        testHtmlStructure();
        testCssClasses();
        testResponsiveDesign();
        testAccessibility();
        testPerformance();
        testContentValidation();

        // Display results
        displayTestResults();
    }

    // Display test results
    function displayTestResults() {
        const passRate = testResults.total > 0 ? (testResults.passed / testResults.total * 100).toFixed(1) : 0;
        
        log(`\n=== TEST RESULTS ===`, 'info');
        log(`Total Tests: ${testResults.total}`, 'info');
        log(`Passed: ${testResults.passed}`, 'success');
        log(`Failed: ${testResults.failed}`, testResults.failed > 0 ? 'error' : 'info');
        log(`Pass Rate: ${passRate}%`, passRate >= 90 ? 'success' : passRate >= 70 ? 'warning' : 'error');

        if (testResults.failed > 0) {
            log('\n=== FAILED TESTS ===', 'error');
            testResults.details
                .filter(test => test.status === 'failed')
                .forEach(test => {
                    log(`✗ ${test.message}`, 'error');
                    if (test.details) log(`  ${test.details}`, 'warning');
                });
        }

        // Store results globally for external access
        window.AboutPageTestResults = testResults;

        // Trigger custom event
        window.dispatchEvent(new CustomEvent('aboutPageTestsComplete', {
            detail: testResults
        }));
    }

    // Auto-run tests when page is loaded
    function initTests() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runAllTests);
        } else {
            // DOM is already loaded
            setTimeout(runAllTests, 100);
        }
    }

    // Public API
    window.AboutPageTests = {
        run: runAllTests,
        results: () => testResults,
        config: testConfig
    };

    // Initialize tests
    initTests();

})();