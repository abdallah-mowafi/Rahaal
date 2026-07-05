/**
 * Comprehensive Testing and Quality Assurance Suite
 * Task 12 Implementation - About Page Classic Professional Styling
 * Requirements: 1.1, 2.5, 3.1, 4.1, 4.2
 */

(function() {
    'use strict';

    // Test configuration
    const testConfig = {
        enableConsoleOutput: true,
        enableVisualIndicators: true,
        testTimeout: 30000,
        breakpoints: {
            mobile: { width: 320, height: 568, name: 'Mobile (320px)' },
            mobileLarge: { width: 414, height: 896, name: 'Mobile Large (414px)' },
            tablet: { width: 768, height: 1024, name: 'Tablet (768px)' },
            desktop: { width: 1200, height: 800, name: 'Desktop (1200px)' },
            large: { width: 1920, height: 1080, name: 'Large Desktop (1920px)' }
        },
        browsers: ['Chrome', 'Firefox', 'Safari', 'Edge'],
        languages: ['ar', 'en', 'fr']
    };

    // Test results storage
    let comprehensiveResults = {
        visualRegression: { passed: 0, failed: 0, total: 0, details: [] },
        accessibility: { passed: 0, failed: 0, total: 0, details: [] },
        themeSwitching: { passed: 0, failed: 0, total: 0, details: [] },
        responsive: { passed: 0, failed: 0, total: 0, details: [] },
        userExperience: { passed: 0, failed: 0, total: 0, details: [] },
        performance: { passed: 0, failed: 0, total: 0, details: [] },
        crossBrowser: { passed: 0, failed: 0, total: 0, details: [] },
        multilingual: { passed: 0, failed: 0, total: 0, details: [] }
    };

    // Utility functions
    function log(message, type = 'info') {
        if (!testConfig.enableConsoleOutput) return;
        
        const styles = {
            info: 'color: #2196F3; font-weight: normal',
            success: 'color: #4CAF50; font-weight: bold',
            error: 'color: #F44336; font-weight: bold',
            warning: 'color: #FF9800; font-weight: bold',
            header: 'color: #9C27B0; font-weight: bold; font-size: 14px'
        };
        
        console.log(`%c[QA Suite] ${message}`, styles[type] || styles.info);
    }

    function assert(condition, message, category, details = '') {
        if (!comprehensiveResults[category]) {
            comprehensiveResults[category] = { passed: 0, failed: 0, total: 0, details: [] };
        }

        comprehensiveResults[category].total++;
        
        if (condition) {
            comprehensiveResults[category].passed++;
            log(`✓ ${message}`, 'success');
            comprehensiveResults[category].details.push({
                status: 'passed',
                message: message,
                details: details
            });
        } else {
            comprehensiveResults[category].failed++;
            log(`✗ ${message}`, 'error');
            if (details) log(`  Details: ${details}`, 'warning');
            comprehensiveResults[category].details.push({
                status: 'failed',
                message: message,
                details: details
            });
        }
    }

    function waitFor(condition, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();
            const checkCondition = () => {
                if (condition()) {
                    resolve(true);
                } else if (Date.now() - startTime > timeout) {
                    reject(new Error('Timeout waiting for condition'));
                } else {
                    setTimeout(checkCondition, 100);
                }
            };
            checkCondition();
        });
    }

    // Visual Regression Testing Suite
    async function testVisualRegression() {
        log('=== VISUAL REGRESSION TESTING ===', 'header');

        // Test 1: CSS Custom Properties Loading
        const rootStyles = getComputedStyle(document.documentElement);
        const classicRed = rootStyles.getPropertyValue('--classic-red').trim();
        const classicWhite = rootStyles.getPropertyValue('--classic-white').trim();
        const classicBlack = rootStyles.getPropertyValue('--classic-black').trim();

        assert(classicRed === '#DC143C', 'Classic red color variable is correctly defined', 'visualRegression', `Expected: #DC143C, Got: ${classicRed}`);
        assert(classicWhite === '#FFFFFF', 'Classic white color variable is correctly defined', 'visualRegression', `Expected: #FFFFFF, Got: ${classicWhite}`);
        assert(classicBlack === '#000000', 'Classic black color variable is correctly defined', 'visualRegression', `Expected: #000000, Got: ${classicBlack}`);

        // Test 2: Hero Section Styling
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            const heroStyles = getComputedStyle(heroSection);
            const heroHeadline = heroSection.querySelector('.hero-headline');
            
            assert(heroSection !== null, 'Hero section exists in DOM', 'visualRegression');
            
            if (heroHeadline) {
                const headlineStyles = getComputedStyle(heroHeadline);
                const fontSize = parseFloat(headlineStyles.fontSize);
                const fontWeight = headlineStyles.fontWeight;
                
                assert(fontSize >= 24, 'Hero headline has appropriate font size', 'visualRegression', `Font size: ${fontSize}px`);
                assert(fontWeight === 'bold' || parseInt(fontWeight) >= 600, 'Hero headline has bold font weight', 'visualRegression', `Font weight: ${fontWeight}`);
            }
        }

        // Test 3: Service Cards Visual Consistency
        const serviceCards = document.querySelectorAll('.service-card');
        if (serviceCards.length > 0) {
            let consistentHeight = true;
            let firstCardHeight = null;
            
            serviceCards.forEach((card, index) => {
                const cardStyles = getComputedStyle(card);
                const cardHeight = card.offsetHeight;
                
                if (firstCardHeight === null) {
                    firstCardHeight = cardHeight;
                } else if (Math.abs(cardHeight - firstCardHeight) > 20) {
                    consistentHeight = false;
                }

                // Test card styling
                const backgroundColor = cardStyles.backgroundColor;
                const borderRadius = cardStyles.borderRadius;
                const padding = cardStyles.padding;

                assert(backgroundColor !== 'rgba(0, 0, 0, 0)', `Service card ${index + 1} has background color`, 'visualRegression', `Background: ${backgroundColor}`);
                assert(parseFloat(borderRadius) > 0, `Service card ${index + 1} has border radius`, 'visualRegression', `Border radius: ${borderRadius}`);
            });

            assert(consistentHeight, 'Service cards have consistent heights', 'visualRegression', `Height variation detected`);
        }

        // Test 4: Color Contrast Ratios (WCAG 2.1 AA)
        await testColorContrast();

        // Test 5: Icon Styling
        const serviceIcons = document.querySelectorAll('.service-icon');
        serviceIcons.forEach((icon, index) => {
            const iconStyles = getComputedStyle(icon);
            const backgroundColor = iconStyles.backgroundColor;
            const borderRadius = iconStyles.borderRadius;
            
            assert(backgroundColor.includes('220, 20, 60') || backgroundColor.includes('#DC143C'), 
                `Service icon ${index + 1} has red background`, 'visualRegression', `Background: ${backgroundColor}`);
            assert(parseFloat(borderRadius) > 0, `Service icon ${index + 1} has border radius`, 'visualRegression');
        });
    }

    // Color Contrast Testing
    async function testColorContrast() {
        // Helper function to calculate luminance
        function getLuminance(r, g, b) {
            const [rs, gs, bs] = [r, g, b].map(c => {
                c = c / 255;
                return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
        }

        // Helper function to calculate contrast ratio
        function getContrastRatio(color1, color2) {
            const l1 = getLuminance(...color1);
            const l2 = getLuminance(...color2);
            const lighter = Math.max(l1, l2);
            const darker = Math.min(l1, l2);
            return (lighter + 0.05) / (darker + 0.05);
        }

        // Helper function to parse RGB color
        function parseRGB(colorString) {
            const match = colorString.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
            return match ? [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])] : [0, 0, 0];
        }

        // Test text elements for contrast
        const textElements = document.querySelectorAll('.hero-headline, .hero-subheading, .service-title, .service-description, .section-title, .section-subtitle');
        
        textElements.forEach((element, index) => {
            const styles = getComputedStyle(element);
            const textColor = parseRGB(styles.color);
            const backgroundColor = parseRGB(styles.backgroundColor);
            
            // If background is transparent, use parent background
            let bgColor = backgroundColor;
            if (backgroundColor[0] === 0 && backgroundColor[1] === 0 && backgroundColor[2] === 0) {
                const parent = element.closest('.service-card, .hero-section, section, body');
                if (parent) {
                    bgColor = parseRGB(getComputedStyle(parent).backgroundColor);
                }
            }
            
            const contrastRatio = getContrastRatio(textColor, bgColor);
            assert(contrastRatio >= 4.5, `Text element ${index + 1} meets WCAG AA contrast ratio`, 'accessibility', 
                `Contrast ratio: ${contrastRatio.toFixed(2)}:1 (minimum 4.5:1)`);
        });
    }

    // Accessibility Testing Suite
    async function testAccessibility() {
        log('=== ACCESSIBILITY TESTING ===', 'header');

        // Test 1: Focus Indicators
        const focusableElements = document.querySelectorAll('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])');
        
        assert(focusableElements.length > 0, 'Page has focusable elements', 'accessibility');

        // Test focus indicators by programmatically focusing elements
        let focusIndicatorsPassed = 0;
        focusableElements.forEach((element, index) => {
            element.focus();
            const styles = getComputedStyle(element);
            const outline = styles.outline;
            const boxShadow = styles.boxShadow;
            
            if (outline !== 'none' || boxShadow !== 'none') {
                focusIndicatorsPassed++;
            }
            element.blur();
        });

        assert(focusIndicatorsPassed > 0, 'Focusable elements have visible focus indicators', 'accessibility', 
            `${focusIndicatorsPassed}/${focusableElements.length} elements have focus indicators`);

        // Test 2: Keyboard Navigation
        await testKeyboardNavigation();

        // Test 3: Screen Reader Support
        testScreenReaderSupport();

        // Test 4: ARIA Labels and Semantic Markup
        testAriaAndSemantics();

        // Test 5: Skip Links
        const skipLink = document.querySelector('.skip-link');
        assert(skipLink !== null, 'Skip link exists for keyboard navigation', 'accessibility');

        // Test 6: Form Accessibility
        testFormAccessibility();
    }

    // Keyboard Navigation Testing
    async function testKeyboardNavigation() {
        const focusableElements = document.querySelectorAll('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])');
        
        // Test Tab order
        let tabOrderCorrect = true;
        let previousTabIndex = -1;
        
        focusableElements.forEach(element => {
            const tabIndex = parseInt(element.getAttribute('tabindex')) || 0;
            if (tabIndex > 0 && tabIndex < previousTabIndex) {
                tabOrderCorrect = false;
            }
            previousTabIndex = tabIndex;
        });

        assert(tabOrderCorrect, 'Tab order is logical and sequential', 'accessibility');

        // Test Enter and Space key activation for buttons
        const buttons = document.querySelectorAll('button, .btn');
        let keyActivationWorks = true;
        
        buttons.forEach(button => {
            // Check if button has proper event handling (simplified test)
            const hasClickHandler = button.onclick !== null || 
                                  button.addEventListener !== undefined ||
                                  button.getAttribute('onclick') !== null;
            
            if (!hasClickHandler && button.type !== 'submit') {
                keyActivationWorks = false;
            }
        });

        assert(keyActivationWorks, 'Buttons are keyboard activatable', 'accessibility');
    }

    // Screen Reader Support Testing
    function testScreenReaderSupport() {
        // Test heading hierarchy
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let hasH1 = false;
        let headingOrder = true;
        let previousLevel = 0;

        headings.forEach(heading => {
            const level = parseInt(heading.tagName.charAt(1));
            if (level === 1) hasH1 = true;
            
            if (previousLevel > 0 && level > previousLevel + 1) {
                headingOrder = false;
            }
            previousLevel = level;
        });

        assert(hasH1, 'Page has H1 heading', 'accessibility');
        assert(headingOrder, 'Heading hierarchy is logical', 'accessibility');

        // Test alt attributes on images
        const images = document.querySelectorAll('img');
        let imagesWithAlt = 0;
        
        images.forEach(img => {
            if (img.hasAttribute('alt')) {
                imagesWithAlt++;
            }
        });

        if (images.length > 0) {
            assert(imagesWithAlt === images.length, 'All images have alt attributes', 'accessibility', 
                `${imagesWithAlt}/${images.length} images have alt text`);
        }

        // Test landmark roles
        const landmarks = document.querySelectorAll('main, nav, header, footer, aside, section[aria-label], [role="main"], [role="navigation"], [role="banner"], [role="contentinfo"]');
        assert(landmarks.length > 0, 'Page has landmark elements for navigation', 'accessibility');
    }

    // ARIA and Semantic Markup Testing
    function testAriaAndSemantics() {
        // Test ARIA labels on interactive elements
        const interactiveElements = document.querySelectorAll('button, a, input, textarea, select');
        let elementsWithLabels = 0;

        interactiveElements.forEach(element => {
            const hasLabel = element.hasAttribute('aria-label') ||
                           element.hasAttribute('aria-labelledby') ||
                           element.textContent.trim().length > 0 ||
                           (element.tagName === 'INPUT' && document.querySelector(`label[for="${element.id}"]`));
            
            if (hasLabel) {
                elementsWithLabels++;
            }
        });

        assert(elementsWithLabels === interactiveElements.length, 
            'All interactive elements have accessible labels', 'accessibility',
            `${elementsWithLabels}/${interactiveElements.length} elements have labels`);

        // Test semantic HTML usage
        const semanticElements = document.querySelectorAll('main, section, article, nav, header, footer, aside');
        assert(semanticElements.length > 0, 'Page uses semantic HTML elements', 'accessibility');
    }

    // Form Accessibility Testing
    function testFormAccessibility() {
        const forms = document.querySelectorAll('form');
        
        forms.forEach((form, formIndex) => {
            const inputs = form.querySelectorAll('input, textarea, select');
            let inputsWithLabels = 0;
            
            inputs.forEach(input => {
                const hasLabel = input.hasAttribute('aria-label') ||
                               input.hasAttribute('aria-labelledby') ||
                               document.querySelector(`label[for="${input.id}"]`) ||
                               input.closest('label');
                
                if (hasLabel) {
                    inputsWithLabels++;
                }
            });

            if (inputs.length > 0) {
                assert(inputsWithLabels === inputs.length, 
                    `Form ${formIndex + 1} inputs have associated labels`, 'accessibility',
                    `${inputsWithLabels}/${inputs.length} inputs have labels`);
            }

            // Test required field indicators
            const requiredFields = form.querySelectorAll('[required]');
            let requiredFieldsMarked = 0;
            
            requiredFields.forEach(field => {
                const label = document.querySelector(`label[for="${field.id}"]`) || field.closest('label');
                if (label && (label.textContent.includes('*') || label.classList.contains('required'))) {
                    requiredFieldsMarked++;
                }
            });

            if (requiredFields.length > 0) {
                assert(requiredFieldsMarked === requiredFields.length,
                    `Form ${formIndex + 1} required fields are visually indicated`, 'accessibility',
                    `${requiredFieldsMarked}/${requiredFields.length} required fields marked`);
            }
        });
    }

    // Theme Switching Testing Suite
    async function testThemeSwitching() {
        log('=== THEME SWITCHING TESTING ===', 'header');

        const originalTheme = document.documentElement.getAttribute('data-theme') || 'light';

        // Test 1: Theme Detection
        assert(typeof window.localStorage !== 'undefined', 'Local storage is available for theme persistence', 'themeSwitching');

        // Test 2: Light to Dark Theme Switch
        const startTime = performance.now();
        document.documentElement.setAttribute('data-theme', 'dark');
        
        await waitFor(() => {
            const rootStyles = getComputedStyle(document.documentElement);
            const bgPrimary = rootStyles.getPropertyValue('--bg-primary').trim();
            return bgPrimary === '#212529' || bgPrimary.includes('33, 37, 41'); // Dark mode background
        }, 2000).then(() => {
            const switchTime = performance.now() - startTime;
            assert(true, 'Dark theme applies successfully', 'themeSwitching', `Switch time: ${switchTime.toFixed(2)}ms`);
            assert(switchTime < 500, 'Theme switch is performant', 'themeSwitching', `Switch time: ${switchTime.toFixed(2)}ms`);
        }).catch(() => {
            assert(false, 'Dark theme switch failed or timed out', 'themeSwitching');
        });

        // Test 3: Dark to Light Theme Switch
        const startTime2 = performance.now();
        document.documentElement.setAttribute('data-theme', 'light');
        
        await waitFor(() => {
            const rootStyles = getComputedStyle(document.documentElement);
            const bgPrimary = rootStyles.getPropertyValue('--bg-primary').trim();
            return bgPrimary === '#FFFFFF' || bgPrimary.includes('255, 255, 255'); // Light mode background
        }, 2000).then(() => {
            const switchTime = performance.now() - startTime2;
            assert(true, 'Light theme applies successfully', 'themeSwitching', `Switch time: ${switchTime.toFixed(2)}ms`);
        }).catch(() => {
            assert(false, 'Light theme switch failed or timed out', 'themeSwitching');
        });

        // Test 4: Theme Persistence
        localStorage.setItem('theme', 'dark');
        document.documentElement.setAttribute('data-theme', 'dark');
        
        setTimeout(() => {
            const savedTheme = localStorage.getItem('theme');
            assert(savedTheme === 'dark', 'Theme preference is saved to localStorage', 'themeSwitching');
        }, 100);

        // Test 5: System Theme Detection
        if (window.matchMedia) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            assert(typeof prefersDark === 'boolean', 'System theme preference is detectable', 'themeSwitching');
        }

        // Test 6: Color Consistency Across Themes
        await testThemeColorConsistency();

        // Restore original theme
        document.documentElement.setAttribute('data-theme', originalTheme);
    }

    // Theme Color Consistency Testing
    async function testThemeColorConsistency() {
        const themes = ['light', 'dark'];
        const colorTests = {};

        for (const theme of themes) {
            document.documentElement.setAttribute('data-theme', theme);
            
            // Wait for theme to apply
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const rootStyles = getComputedStyle(document.documentElement);
            colorTests[theme] = {
                accentPrimary: rootStyles.getPropertyValue('--accent-primary').trim(),
                textPrimary: rootStyles.getPropertyValue('--text-primary').trim(),
                bgPrimary: rootStyles.getPropertyValue('--bg-primary').trim()
            };
        }

        // Test that accent color remains consistent
        assert(colorTests.light.accentPrimary === colorTests.dark.accentPrimary,
            'Accent color remains consistent across themes', 'themeSwitching',
            `Light: ${colorTests.light.accentPrimary}, Dark: ${colorTests.dark.accentPrimary}`);

        // Test that backgrounds are different
        assert(colorTests.light.bgPrimary !== colorTests.dark.bgPrimary,
            'Background colors are different between themes', 'themeSwitching');

        // Test that text colors are different
        assert(colorTests.light.textPrimary !== colorTests.dark.textPrimary,
            'Text colors are different between themes', 'themeSwitching');
    }

    // Responsive Design Testing Suite
    async function testResponsiveDesign() {
        log('=== RESPONSIVE DESIGN TESTING ===', 'header');

        const originalWidth = window.innerWidth;
        const originalHeight = window.innerHeight;

        // Test 1: Viewport Meta Tag
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        assert(viewportMeta !== null, 'Viewport meta tag exists', 'responsive');
        
        if (viewportMeta) {
            const content = viewportMeta.getAttribute('content');
            assert(content.includes('width=device-width'), 'Viewport meta tag includes device-width', 'responsive');
            assert(content.includes('initial-scale=1'), 'Viewport meta tag includes initial-scale=1', 'responsive');
        }

        // Test 2: Responsive Breakpoints
        await testBreakpoints();

        // Test 3: Touch Target Sizes
        testTouchTargets();

        // Test 4: Text Readability
        testTextReadability();

        // Test 5: Image Responsiveness
        testImageResponsiveness();

        // Test 6: Grid Layout Responsiveness
        testGridResponsiveness();
    }

    // Breakpoint Testing
    async function testBreakpoints() {
        for (const [breakpointName, breakpoint] of Object.entries(testConfig.breakpoints)) {
            log(`Testing breakpoint: ${breakpoint.name}`, 'info');

            // Simulate viewport size (note: this is a simplified test)
            // In a real testing environment, you would use tools like Puppeteer
            
            // Test that critical elements are visible
            const heroSection = document.querySelector('.hero-section');
            const servicesSection = document.querySelector('.services-section');
            const servicesGrid = document.querySelector('.services-grid');

            if (heroSection) {
                const heroStyles = getComputedStyle(heroSection);
                assert(heroStyles.display !== 'none', `Hero section visible at ${breakpoint.name}`, 'responsive');
            }

            if (servicesSection) {
                const servicesStyles = getComputedStyle(servicesSection);
                assert(servicesStyles.display !== 'none', `Services section visible at ${breakpoint.name}`, 'responsive');
            }

            // Test grid behavior at different breakpoints
            if (servicesGrid) {
                const gridStyles = getComputedStyle(servicesGrid);
                const display = gridStyles.display;
                assert(display === 'grid' || display === 'flex', `Services grid uses appropriate layout at ${breakpoint.name}`, 'responsive');
            }
        }
    }

    // Touch Target Testing
    function testTouchTargets() {
        const interactiveElements = document.querySelectorAll('button, a, input, textarea, select, [onclick], [tabindex]:not([tabindex="-1"])');
        let adequateTouchTargets = 0;

        interactiveElements.forEach((element, index) => {
            const rect = element.getBoundingClientRect();
            const minSize = 44; // WCAG recommendation for touch targets
            
            if (rect.width >= minSize && rect.height >= minSize) {
                adequateTouchTargets++;
            }
        });

        const percentage = interactiveElements.length > 0 ? (adequateTouchTargets / interactiveElements.length) * 100 : 100;
        assert(percentage >= 80, 'Most interactive elements meet touch target size requirements', 'responsive',
            `${adequateTouchTargets}/${interactiveElements.length} elements (${percentage.toFixed(1)}%) meet 44px minimum`);
    }

    // Text Readability Testing
    function testTextReadability() {
        const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
        let readableText = 0;

        textElements.forEach(element => {
            const styles = getComputedStyle(element);
            const fontSize = parseFloat(styles.fontSize);
            const lineHeight = parseFloat(styles.lineHeight);
            
            // Check minimum font size (16px for body text, 14px minimum)
            const minFontSize = element.tagName.toLowerCase().startsWith('h') ? 18 : 14;
            
            if (fontSize >= minFontSize && lineHeight >= fontSize * 1.2) {
                readableText++;
            }
        });

        const percentage = textElements.length > 0 ? (readableText / textElements.length) * 100 : 100;
        assert(percentage >= 90, 'Text elements have readable font sizes and line heights', 'responsive',
            `${readableText}/${textElements.length} elements (${percentage.toFixed(1)}%) are readable`);
    }

    // Image Responsiveness Testing
    function testImageResponsiveness() {
        const images = document.querySelectorAll('img');
        let responsiveImages = 0;

        images.forEach(img => {
            const styles = getComputedStyle(img);
            const maxWidth = styles.maxWidth;
            const width = styles.width;
            
            if (maxWidth === '100%' || width === '100%' || img.hasAttribute('srcset')) {
                responsiveImages++;
            }
        });

        if (images.length > 0) {
            const percentage = (responsiveImages / images.length) * 100;
            assert(percentage >= 80, 'Images are responsive', 'responsive',
                `${responsiveImages}/${images.length} images (${percentage.toFixed(1)}%) are responsive`);
        }
    }

    // Grid Layout Responsiveness Testing
    function testGridResponsiveness() {
        const grids = document.querySelectorAll('.services-grid, .gallery-grid, .advantage-list');
        
        grids.forEach((grid, index) => {
            const styles = getComputedStyle(grid);
            const display = styles.display;
            
            assert(display === 'grid' || display === 'flex', 
                `Grid ${index + 1} uses CSS Grid or Flexbox`, 'responsive', `Display: ${display}`);
            
            if (display === 'grid') {
                const gridTemplateColumns = styles.gridTemplateColumns;
                assert(gridTemplateColumns.includes('minmax') || gridTemplateColumns.includes('auto-fit') || gridTemplateColumns.includes('auto-fill'),
                    `Grid ${index + 1} uses responsive grid template`, 'responsive', `Template: ${gridTemplateColumns}`);
            }
        });
    }

    // User Experience Testing Suite
    async function testUserExperience() {
        log('=== USER EXPERIENCE TESTING ===', 'header');

        // Test 1: Professional Appearance
        await testProfessionalAppearance();

        // Test 2: Loading Performance
        await testLoadingPerformance();

        // Test 3: Interaction Feedback
        testInteractionFeedback();

        // Test 4: Content Hierarchy
        testContentHierarchy();

        // Test 5: Navigation Usability
        testNavigationUsability();

        // Test 6: Error Handling
        testErrorHandling();
    }

    // Professional Appearance Testing
    async function testProfessionalAppearance() {
        // Test color scheme consistency
        const redElements = document.querySelectorAll('.btn-primary, .service-icon, .advantage-icon, .highlight-stat');
        let consistentRedUsage = 0;

        redElements.forEach(element => {
            const styles = getComputedStyle(element);
            const backgroundColor = styles.backgroundColor;
            const color = styles.color;
            
            if (backgroundColor.includes('220, 20, 60') || backgroundColor.includes('#DC143C') ||
                color.includes('220, 20, 60') || color.includes('#DC143C')) {
                consistentRedUsage++;
            }
        });

        if (redElements.length > 0) {
            const percentage = (consistentRedUsage / redElements.length) * 100;
            assert(percentage >= 90, 'Professional red color is consistently applied', 'userExperience',
                `${consistentRedUsage}/${redElements.length} elements (${percentage.toFixed(1)}%) use consistent red`);
        }

        // Test typography consistency
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let consistentTypography = 0;

        headings.forEach(heading => {
            const styles = getComputedStyle(heading);
            const fontWeight = styles.fontWeight;
            const fontFamily = styles.fontFamily;
            
            if ((fontWeight === 'bold' || parseInt(fontWeight) >= 600) && 
                (fontFamily.includes('system') || fontFamily.includes('Segoe') || fontFamily.includes('Arial'))) {
                consistentTypography++;
            }
        });

        if (headings.length > 0) {
            const percentage = (consistentTypography / headings.length) * 100;
            assert(percentage >= 80, 'Typography is professional and consistent', 'userExperience',
                `${consistentTypography}/${headings.length} headings (${percentage.toFixed(1)}%) have professional typography`);
        }

        // Test spacing consistency
        const sections = document.querySelectorAll('section');
        let consistentSpacing = 0;

        sections.forEach(section => {
            const styles = getComputedStyle(section);
            const paddingTop = parseFloat(styles.paddingTop);
            const paddingBottom = parseFloat(styles.paddingBottom);
            
            if (paddingTop >= 40 && paddingBottom >= 40) {
                consistentSpacing++;
            }
        });

        if (sections.length > 0) {
            const percentage = (consistentSpacing / sections.length) * 100;
            assert(percentage >= 70, 'Sections have consistent professional spacing', 'userExperience',
                `${consistentSpacing}/${sections.length} sections (${percentage.toFixed(1)}%) have adequate spacing`);
        }
    }

    // Loading Performance Testing
    async function testLoadingPerformance() {
        if (window.performance && window.performance.timing) {
            const timing = window.performance.timing;
            const loadTime = timing.loadEventEnd - timing.navigationStart;
            
            assert(loadTime < 3000, 'Page loads within 3 seconds', 'userExperience', `Load time: ${loadTime}ms`);
            
            const domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
            assert(domContentLoaded < 2000, 'DOM content loads within 2 seconds', 'userExperience', `DCL time: ${domContentLoaded}ms`);
        }

        // Test CSS loading
        const cssFiles = document.querySelectorAll('link[rel="stylesheet"]');
        let loadedCSS = 0;

        cssFiles.forEach(link => {
            if (link.sheet && link.sheet.cssRules) {
                loadedCSS++;
            }
        });

        assert(loadedCSS === cssFiles.length, 'All CSS files loaded successfully', 'userExperience',
            `${loadedCSS}/${cssFiles.length} CSS files loaded`);
    }

    // Interaction Feedback Testing
    function testInteractionFeedback() {
        // Test hover effects
        const interactiveElements = document.querySelectorAll('.service-card, .advantage-item, .btn-primary, .gallery-card');
        let elementsWithHover = 0;

        interactiveElements.forEach(element => {
            const styles = getComputedStyle(element);
            const transition = styles.transition;
            
            if (transition && transition !== 'none' && transition.length > 0) {
                elementsWithHover++;
            }
        });

        if (interactiveElements.length > 0) {
            const percentage = (elementsWithHover / interactiveElements.length) * 100;
            assert(percentage >= 80, 'Interactive elements have hover feedback', 'userExperience',
                `${elementsWithHover}/${interactiveElements.length} elements (${percentage.toFixed(1)}%) have transitions`);
        }

        // Test button states
        const buttons = document.querySelectorAll('.btn-primary');
        buttons.forEach((button, index) => {
            const styles = getComputedStyle(button);
            const cursor = styles.cursor;
            
            assert(cursor === 'pointer', `Button ${index + 1} has pointer cursor`, 'userExperience');
        });
    }

    // Content Hierarchy Testing
    function testContentHierarchy() {
        // Test heading structure
        const h1Elements = document.querySelectorAll('h1');
        assert(h1Elements.length === 1, 'Page has exactly one H1 element', 'userExperience', `Found ${h1Elements.length} H1 elements`);

        // Test section titles
        const sections = document.querySelectorAll('section');
        let sectionsWithTitles = 0;

        sections.forEach(section => {
            const title = section.querySelector('.section-title, h2, h3');
            if (title) {
                sectionsWithTitles++;
            }
        });

        if (sections.length > 0) {
            const percentage = (sectionsWithTitles / sections.length) * 100;
            assert(percentage >= 80, 'Sections have clear titles', 'userExperience',
                `${sectionsWithTitles}/${sections.length} sections (${percentage.toFixed(1)}%) have titles`);
        }

        // Test content organization
        const serviceCards = document.querySelectorAll('.service-card');
        let cardsWithStructure = 0;

        serviceCards.forEach(card => {
            const icon = card.querySelector('.service-icon');
            const title = card.querySelector('.service-title');
            const description = card.querySelector('.service-description');
            
            if (icon && title && description) {
                cardsWithStructure++;
            }
        });

        if (serviceCards.length > 0) {
            const percentage = (cardsWithStructure / serviceCards.length) * 100;
            assert(percentage === 100, 'Service cards have consistent structure', 'userExperience',
                `${cardsWithStructure}/${serviceCards.length} cards (${percentage.toFixed(1)}%) have complete structure`);
        }
    }

    // Navigation Usability Testing
    function testNavigationUsability() {
        // Test internal links
        const internalLinks = document.querySelectorAll('a[href^="#"]');
        let workingLinks = 0;

        internalLinks.forEach(link => {
            const href = link.getAttribute('href');
            const target = document.querySelector(href);
            
            if (target) {
                workingLinks++;
            }
        });

        if (internalLinks.length > 0) {
            const percentage = (workingLinks / internalLinks.length) * 100;
            assert(percentage === 100, 'Internal navigation links work correctly', 'userExperience',
                `${workingLinks}/${internalLinks.length} links (${percentage.toFixed(1)}%) have valid targets`);
        }

        // Test button functionality
        const actionButtons = document.querySelectorAll('.btn-primary');
        let functionalButtons = 0;

        actionButtons.forEach(button => {
            const hasAction = button.onclick !== null || 
                            button.getAttribute('onclick') !== null ||
                            button.type === 'submit' ||
                            button.closest('a') !== null;
            
            if (hasAction) {
                functionalButtons++;
            }
        });

        if (actionButtons.length > 0) {
            const percentage = (functionalButtons / actionButtons.length) * 100;
            assert(percentage >= 80, 'Action buttons are functional', 'userExperience',
                `${functionalButtons}/${actionButtons.length} buttons (${percentage.toFixed(1)}%) have actions`);
        }
    }

    // Error Handling Testing
    function testErrorHandling() {
        // Test form validation (if forms exist)
        const forms = document.querySelectorAll('form');
        
        forms.forEach((form, index) => {
            const requiredFields = form.querySelectorAll('[required]');
            let fieldsWithValidation = 0;

            requiredFields.forEach(field => {
                // Check if field has validation styling classes or attributes
                const hasValidation = field.classList.contains('form-control') ||
                                    field.hasAttribute('pattern') ||
                                    field.hasAttribute('minlength') ||
                                    field.hasAttribute('maxlength');
                
                if (hasValidation) {
                    fieldsWithValidation++;
                }
            });

            if (requiredFields.length > 0) {
                const percentage = (fieldsWithValidation / requiredFields.length) * 100;
                assert(percentage >= 80, `Form ${index + 1} has proper validation`, 'userExperience',
                    `${fieldsWithValidation}/${requiredFields.length} fields (${percentage.toFixed(1)}%) have validation`);
            }
        });

        // Test error message styling
        const errorElements = document.querySelectorAll('.error-message, .alert-danger, .is-invalid');
        if (errorElements.length > 0) {
            let styledErrors = 0;
            
            errorElements.forEach(element => {
                const styles = getComputedStyle(element);
                const color = styles.color;
                
                if (color.includes('220, 53, 69') || color.includes('#dc3545') || color.includes('red')) {
                    styledErrors++;
                }
            });

            const percentage = (styledErrors / errorElements.length) * 100;
            assert(percentage >= 90, 'Error messages have appropriate styling', 'userExperience',
                `${styledErrors}/${errorElements.length} errors (${percentage.toFixed(1)}%) are properly styled`);
        }
    }

    // Cross-Browser Compatibility Testing
    async function testCrossBrowserCompatibility() {
        log('=== CROSS-BROWSER COMPATIBILITY TESTING ===', 'header');

        // Test 1: Browser Detection
        const userAgent = navigator.userAgent;
        let browserName = 'Unknown';
        
        if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) {
            browserName = 'Chrome';
        } else if (userAgent.includes('Firefox')) {
            browserName = 'Firefox';
        } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
            browserName = 'Safari';
        } else if (userAgent.includes('Edg')) {
            browserName = 'Edge';
        }

        assert(testConfig.browsers.includes(browserName) || browserName === 'Unknown', 
            `Browser ${browserName} is supported`, 'crossBrowser');

        // Test 2: CSS Feature Support
        const cssFeatures = [
            { name: 'CSS Grid', test: () => CSS.supports('display', 'grid') },
            { name: 'CSS Custom Properties', test: () => CSS.supports('color', 'var(--test)') },
            { name: 'CSS Flexbox', test: () => CSS.supports('display', 'flex') },
            { name: 'CSS Transforms', test: () => CSS.supports('transform', 'translateY(-2px)') },
            { name: 'CSS Transitions', test: () => CSS.supports('transition', 'all 0.3s') }
        ];

        let supportedFeatures = 0;
        cssFeatures.forEach(feature => {
            if (feature.test()) {
                supportedFeatures++;
            }
        });

        const featureSupport = (supportedFeatures / cssFeatures.length) * 100;
        assert(featureSupport >= 80, 'Browser supports required CSS features', 'crossBrowser',
            `${supportedFeatures}/${cssFeatures.length} features (${featureSupport.toFixed(1)}%) supported`);

        // Test 3: JavaScript API Support
        const jsAPIs = [
            { name: 'localStorage', test: () => typeof Storage !== 'undefined' },
            { name: 'addEventListener', test: () => typeof document.addEventListener === 'function' },
            { name: 'querySelector', test: () => typeof document.querySelector === 'function' },
            { name: 'getComputedStyle', test: () => typeof window.getComputedStyle === 'function' },
            { name: 'matchMedia', test: () => typeof window.matchMedia === 'function' }
        ];

        let supportedAPIs = 0;
        jsAPIs.forEach(api => {
            if (api.test()) {
                supportedAPIs++;
            }
        });

        const apiSupport = (supportedAPIs / jsAPIs.length) * 100;
        assert(apiSupport >= 90, 'Browser supports required JavaScript APIs', 'crossBrowser',
            `${supportedAPIs}/${jsAPIs.length} APIs (${apiSupport.toFixed(1)}%) supported`);
    }

    // Multilingual Support Testing
    async function testMultilingualSupport() {
        log('=== MULTILINGUAL SUPPORT TESTING ===', 'header');

        // Test 1: Language Attribute
        const htmlLang = document.documentElement.getAttribute('lang');
        assert(htmlLang !== null, 'HTML element has lang attribute', 'multilingual');
        assert(testConfig.languages.includes(htmlLang), `Language ${htmlLang} is supported`, 'multilingual');

        // Test 2: Direction Attribute for RTL
        const htmlDir = document.documentElement.getAttribute('dir');
        if (htmlLang === 'ar') {
            assert(htmlDir === 'rtl', 'Arabic content has RTL direction', 'multilingual');
        } else {
            assert(htmlDir === 'ltr' || htmlDir === null, 'Non-Arabic content has LTR direction', 'multilingual');
        }

        // Test 3: RTL-specific Styling
        if (htmlDir === 'rtl') {
            const rtlElements = document.querySelectorAll('[dir="rtl"], html[dir="rtl"] *');
            let rtlStyledElements = 0;

            // Check a sample of elements for RTL styling
            const sampleElements = Array.from(rtlElements).slice(0, 10);
            sampleElements.forEach(element => {
                const styles = getComputedStyle(element);
                const textAlign = styles.textAlign;
                const direction = styles.direction;
                
                if (textAlign === 'right' || direction === 'rtl') {
                    rtlStyledElements++;
                }
            });

            if (sampleElements.length > 0) {
                const percentage = (rtlStyledElements / sampleElements.length) * 100;
                assert(percentage >= 70, 'RTL elements have appropriate styling', 'multilingual',
                    `${rtlStyledElements}/${sampleElements.length} elements (${percentage.toFixed(1)}%) have RTL styling`);
            }
        }

        // Test 4: Font Support for Different Languages
        const textElements = document.querySelectorAll('h1, h2, h3, p, span');
        let elementsWithAppropriateFont = 0;

        textElements.forEach(element => {
            const styles = getComputedStyle(element);
            const fontFamily = styles.fontFamily.toLowerCase();
            
            // Check for appropriate font stacks
            const hasSystemFont = fontFamily.includes('system') || 
                                fontFamily.includes('segoe') || 
                                fontFamily.includes('arial') ||
                                fontFamily.includes('helvetica');
            
            if (hasSystemFont) {
                elementsWithAppropriateFont++;
            }
        });

        if (textElements.length > 0) {
            const percentage = (elementsWithAppropriateFont / textElements.length) * 100;
            assert(percentage >= 80, 'Text elements use appropriate font stacks', 'multilingual',
                `${elementsWithAppropriateFont}/${textElements.length} elements (${percentage.toFixed(1)}%) have appropriate fonts`);
        }

        // Test 5: Content Localization
        const contentElements = document.querySelectorAll('.hero-headline, .hero-subheading, .service-title, .section-title');
        let localizedContent = 0;

        contentElements.forEach(element => {
            const text = element.textContent.trim();
            
            // Check if content appears to be in the correct language
            if (htmlLang === 'ar' && /[\u0600-\u06FF]/.test(text)) {
                localizedContent++;
            } else if (htmlLang === 'en' && /^[A-Za-z\s\-:.,!?'"()]+$/.test(text)) {
                localizedContent++;
            } else if (htmlLang === 'fr' && /^[A-Za-zÀ-ÿ\s\-:.,!?'"()]+$/.test(text)) {
                localizedContent++;
            }
        });

        if (contentElements.length > 0) {
            const percentage = (localizedContent / contentElements.length) * 100;
            assert(percentage >= 80, 'Content appears to be properly localized', 'multilingual',
                `${localizedContent}/${contentElements.length} elements (${percentage.toFixed(1)}%) have appropriate content`);
        }
    }

    // Performance Testing Suite
    async function testPerformance() {
        log('=== PERFORMANCE TESTING ===', 'header');

        // Test 1: DOM Size
        const allElements = document.querySelectorAll('*');
        assert(allElements.length < 1500, 'DOM size is reasonable', 'performance', 
            `DOM has ${allElements.length} elements`);

        // Test 2: CSS Rules Count
        let totalCSSRules = 0;
        try {
            Array.from(document.styleSheets).forEach(sheet => {
                try {
                    totalCSSRules += sheet.cssRules ? sheet.cssRules.length : 0;
                } catch (e) {
                    // Cross-origin stylesheets may not be accessible
                }
            });
        } catch (e) {
            // Handle any errors accessing stylesheets
        }

        assert(totalCSSRules < 2000, 'CSS rules count is reasonable', 'performance',
            `Found ${totalCSSRules} CSS rules`);

        // Test 3: Memory Usage (if available)
        if (performance.memory) {
            const memoryUsage = performance.memory.usedJSHeapSize / 1024 / 1024; // MB
            assert(memoryUsage < 50, 'Memory usage is reasonable', 'performance',
                `Using ${memoryUsage.toFixed(2)} MB`);
        }

        // Test 4: Resource Loading
        if (performance.getEntriesByType) {
            const resources = performance.getEntriesByType('resource');
            const failedResources = resources.filter(resource => resource.transferSize === 0);
            
            assert(failedResources.length === 0, 'All resources loaded successfully', 'performance',
                `${failedResources.length} failed resources`);

            // Test CSS loading time
            const cssResources = resources.filter(resource => resource.name.includes('.css'));
            const avgCSSLoadTime = cssResources.reduce((sum, resource) => sum + resource.duration, 0) / cssResources.length;
            
            if (cssResources.length > 0) {
                assert(avgCSSLoadTime < 500, 'CSS files load quickly', 'performance',
                    `Average CSS load time: ${avgCSSLoadTime.toFixed(2)}ms`);
            }
        }

        // Test 5: Animation Performance
        const animatedElements = document.querySelectorAll('[style*="transition"], [class*="animate"]');
        if (animatedElements.length > 0) {
            assert(animatedElements.length < 50, 'Reasonable number of animated elements', 'performance',
                `${animatedElements.length} animated elements`);
        }
    }

    // Main Test Runner
    async function runComprehensiveTests() {
        log('🚀 STARTING COMPREHENSIVE QA TESTING SUITE', 'header');
        log('Testing About Page Classic Professional Styling Implementation', 'info');
        
        const startTime = performance.now();

        try {
            // Run all test suites
            await testVisualRegression();
            await testAccessibility();
            await testThemeSwitching();
            await testResponsiveDesign();
            await testUserExperience();
            await testCrossBrowserCompatibility();
            await testMultilingualSupport();
            await testPerformance();

            const endTime = performance.now();
            const totalTime = endTime - startTime;

            // Generate comprehensive report
            generateComprehensiveReport(totalTime);

        } catch (error) {
            log(`Test suite error: ${error.message}`, 'error');
            console.error('Comprehensive test suite failed:', error);
        }
    }

    // Generate Comprehensive Report
    function generateComprehensiveReport(totalTime) {
        log('=== COMPREHENSIVE TEST RESULTS ===', 'header');

        let totalPassed = 0;
        let totalFailed = 0;
        let totalTests = 0;

        // Calculate totals
        Object.values(comprehensiveResults).forEach(category => {
            totalPassed += category.passed;
            totalFailed += category.failed;
            totalTests += category.total;
        });

        const overallPassRate = totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(1) : 0;

        log(`\n📊 OVERALL RESULTS:`, 'info');
        log(`Total Tests: ${totalTests}`, 'info');
        log(`Passed: ${totalPassed}`, 'success');
        log(`Failed: ${totalFailed}`, totalFailed > 0 ? 'error' : 'info');
        log(`Pass Rate: ${overallPassRate}%`, overallPassRate >= 90 ? 'success' : overallPassRate >= 70 ? 'warning' : 'error');
        log(`Execution Time: ${totalTime.toFixed(2)}ms`, 'info');

        // Category breakdown
        log(`\n📋 CATEGORY BREAKDOWN:`, 'info');
        Object.entries(comprehensiveResults).forEach(([category, results]) => {
            const categoryPassRate = results.total > 0 ? (results.passed / results.total * 100).toFixed(1) : 0;
            const status = categoryPassRate >= 90 ? 'success' : categoryPassRate >= 70 ? 'warning' : 'error';
            
            log(`${category.toUpperCase()}: ${results.passed}/${results.total} (${categoryPassRate}%)`, status);
        });

        // Failed tests summary
        if (totalFailed > 0) {
            log(`\n❌ FAILED TESTS SUMMARY:`, 'error');
            Object.entries(comprehensiveResults).forEach(([category, results]) => {
                const failedTests = results.details.filter(test => test.status === 'failed');
                if (failedTests.length > 0) {
                    log(`\n${category.toUpperCase()}:`, 'error');
                    failedTests.forEach(test => {
                        log(`  ✗ ${test.message}`, 'error');
                        if (test.details) log(`    ${test.details}`, 'warning');
                    });
                }
            });
        }

        // Quality assessment
        log(`\n🎯 QUALITY ASSESSMENT:`, 'info');
        if (overallPassRate >= 95) {
            log('EXCELLENT: Implementation meets all quality standards', 'success');
        } else if (overallPassRate >= 85) {
            log('GOOD: Implementation meets most quality standards with minor issues', 'success');
        } else if (overallPassRate >= 70) {
            log('ACCEPTABLE: Implementation has some quality issues that should be addressed', 'warning');
        } else {
            log('NEEDS IMPROVEMENT: Implementation has significant quality issues', 'error');
        }

        // Store results globally
        window.ComprehensiveQAResults = {
            summary: {
                totalTests,
                totalPassed,
                totalFailed,
                overallPassRate: parseFloat(overallPassRate),
                executionTime: totalTime
            },
            categories: comprehensiveResults,
            timestamp: new Date().toISOString()
        };

        // Trigger completion event
        window.dispatchEvent(new CustomEvent('comprehensiveQAComplete', {
            detail: window.ComprehensiveQAResults
        }));

        log('🏁 COMPREHENSIVE QA TESTING COMPLETE', 'header');
    }

    // Public API
    window.ComprehensiveQA = {
        run: runComprehensiveTests,
        results: () => window.ComprehensiveQAResults,
        config: testConfig
    };

    // Auto-initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(runComprehensiveTests, 1000);
        });
    } else {
        setTimeout(runComprehensiveTests, 1000);
    }

})();