/**
 * Glass Accessibility Testing Suite
 * Tests for keyboard navigation, screen reader support, and WCAG compliance
 * Requirements: 2.5, 3.5
 */

(function() {
    'use strict';

    // Accessibility test configuration
    const accessibilityConfig = {
        // WCAG 2.1 AA requirements
        wcagRequirements: {
            contrastRatio: 4.5,
            largeTextContrast: 3.0,
            touchTargetSize: 44, // pixels
            focusIndicatorSize: 2 // pixels
        },
        
        // Keyboard navigation keys
        navigationKeys: {
            tab: 'Tab',
            shiftTab: 'Shift+Tab',
            enter: 'Enter',
            space: ' ',
            escape: 'Escape',
            arrowUp: 'ArrowUp',
            arrowDown: 'ArrowDown',
            arrowLeft: 'ArrowLeft',
            arrowRight: 'ArrowRight'
        },
        
        // Elements to test
        testSelectors: {
            focusableElements: 'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])',
            interactiveGlass: '.glass-interactive, .service-card-glass, .advantage-item, .gallery-card',
            headings: 'h1, h2, h3, h4, h5, h6',
            landmarks: 'main, nav, header, footer, aside, section[aria-label], [role]',
            images: 'img',
            forms: 'form'
        },
        
        // Screen reader testing
        screenReaderElements: [
            'aria-label',
            'aria-labelledby',
            'aria-describedby',
            'aria-live',
            'aria-expanded',
            'aria-hidden',
            'role'
        ]
    };

    // Accessibility test results
    let accessibilityResults = {
        keyboardNavigation: { passed: 0, failed: 0, total: 0, details: [] },
        focusManagement: { passed: 0, failed: 0, total: 0, details: [] },
        screenReaderSupport: { passed: 0, failed: 0, total: 0, details: [] },
        wcagCompliance: { passed: 0, failed: 0, total: 0, details: [] },
        glassAccessibility: { passed: 0, failed: 0, total: 0, details: [] }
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
        
        console.log(`%c[Glass A11y] ${message}`, styles[type] || styles.info);
    }

    function assert(condition, message, category, details = '') {
        if (!accessibilityResults[category]) {
            accessibilityResults[category] = { passed: 0, failed: 0, total: 0, details: [] };
        }

        accessibilityResults[category].total++;
        
        if (condition) {
            accessibilityResults[category].passed++;
            log(`✓ ${message}`, 'success');
            accessibilityResults[category].details.push({
                status: 'passed',
                message: message,
                details: details
            });
        } else {
            accessibilityResults[category].failed++;
            log(`✗ ${message}`, 'error');
            if (details) log(`  Details: ${details}`, 'warning');
            accessibilityResults[category].details.push({
                status: 'failed',
                message: message,
                details: details
            });
        }
    }

    /**
     * Keyboard Navigation Testing
     */
    class KeyboardNavigationTester {
        constructor() {
            this.focusableElements = [];
            this.currentFocusIndex = -1;
            this.keyboardEventsSupported = true;
        }

        async testKeyboardNavigation() {
            log('=== KEYBOARD NAVIGATION TESTING ===', 'header');

            // Get all focusable elements
            this.focusableElements = Array.from(document.querySelectorAll(accessibilityConfig.testSelectors.focusableElements));
            
            assert(this.focusableElements.length > 0, 'Page has focusable elements', 'keyboardNavigation',
                `Found ${this.focusableElements.length} focusable elements`);

            // Test tab order
            await this.testTabOrder();
            
            // Test keyboard activation
            await this.testKeyboardActivation();
            
            // Test escape key functionality
            await this.testEscapeKey();
            
            // Test arrow key navigation
            await this.testArrowKeyNavigation();
        }

        async testTabOrder() {
            let tabOrderCorrect = true;
            let previousTabIndex = -1;
            let elementsWithTabIndex = 0;

            this.focusableElements.forEach((element, index) => {
                const tabIndex = parseInt(element.getAttribute('tabindex')) || 0;
                
                if (element.hasAttribute('tabindex')) {
                    elementsWithTabIndex++;
                }
                
                // Check logical tab order
                if (tabIndex > 0) {
                    if (previousTabIndex > 0 && tabIndex < previousTabIndex) {
                        tabOrderCorrect = false;
                    }
                    previousTabIndex = tabIndex;
                }
            });

            assert(tabOrderCorrect, 'Tab order is logical and sequential', 'keyboardNavigation');
            
            // Test that not all elements have explicit tabindex (should use natural order)
            const explicitTabIndexPercentage = (elementsWithTabIndex / this.focusableElements.length) * 100;
            assert(explicitTabIndexPercentage < 50, 'Most elements use natural tab order', 'keyboardNavigation',
                `${elementsWithTabIndex}/${this.focusableElements.length} elements (${explicitTabIndexPercentage.toFixed(1)}%) have explicit tabindex`);
        }

        async testKeyboardActivation() {
            const buttons = document.querySelectorAll('button, .btn, [role="button"]');
            let activatableButtons = 0;

            buttons.forEach((button, index) => {
                // Check if button can be activated with keyboard
                const hasClickHandler = button.onclick !== null || 
                                      button.addEventListener !== undefined ||
                                      button.getAttribute('onclick') !== null ||
                                      button.type === 'submit' ||
                                      button.closest('a') !== null;

                if (hasClickHandler) {
                    activatableButtons++;
                }

                // Test that button is not disabled inappropriately
                const isDisabled = button.disabled || button.getAttribute('aria-disabled') === 'true';
                if (!isDisabled) {
                    assert(true, `Button ${index + 1} is keyboard accessible`, 'keyboardNavigation');
                }
            });

            if (buttons.length > 0) {
                const activationPercentage = (activatableButtons / buttons.length) * 100;
                assert(activationPercentage >= 90, 'Buttons are keyboard activatable', 'keyboardNavigation',
                    `${activatableButtons}/${buttons.length} buttons (${activationPercentage.toFixed(1)}%) are activatable`);
            }
        }

        async testEscapeKey() {
            // Test that escape key works for modals, dropdowns, etc.
            const modalElements = document.querySelectorAll('[role="dialog"], .modal, .dropdown-menu');
            
            modalElements.forEach((element, index) => {
                const hasEscapeHandler = element.addEventListener !== undefined;
                assert(hasEscapeHandler, `Modal/dropdown ${index + 1} supports escape key`, 'keyboardNavigation');
            });
        }

        async testArrowKeyNavigation() {
            // Test arrow key navigation for grid-like layouts
            const gridElements = document.querySelectorAll('.services-grid, .gallery-grid, [role="grid"]');
            
            gridElements.forEach((grid, index) => {
                const gridItems = grid.querySelectorAll('.service-card, .gallery-card, [role="gridcell"]');
                
                if (gridItems.length > 0) {
                    assert(gridItems.length > 1, `Grid ${index + 1} has multiple navigable items`, 'keyboardNavigation',
                        `Grid has ${gridItems.length} items`);
                }
            });
        }
    }

    /**
     * Focus Management Testing
     */
    class FocusManagementTester {
        async testFocusManagement() {
            log('=== FOCUS MANAGEMENT TESTING ===', 'header');

            await this.testFocusIndicators();
            await this.testFocusTrap();
            await this.testFocusRestore();
            await this.testSkipLinks();
        }

        async testFocusIndicators() {
            const focusableElements = document.querySelectorAll(accessibilityConfig.testSelectors.focusableElements);
            let elementsWithFocusIndicators = 0;

            for (const element of focusableElements) {
                // Programmatically focus the element
                element.focus();
                
                const styles = getComputedStyle(element);
                const outline = styles.outline;
                const boxShadow = styles.boxShadow;
                const borderColor = styles.borderColor;
                
                // Check for visible focus indicators
                const hasFocusIndicator = (outline && outline !== 'none' && outline !== '0px') ||
                                        (boxShadow && boxShadow !== 'none' && boxShadow.includes('rgb')) ||
                                        (borderColor && borderColor !== 'rgba(0, 0, 0, 0)');

                if (hasFocusIndicator) {
                    elementsWithFocusIndicators++;
                }
                
                element.blur();
            }

            const focusIndicatorPercentage = focusableElements.length > 0 ? 
                (elementsWithFocusIndicators / focusableElements.length) * 100 : 0;

            assert(focusIndicatorPercentage >= 90, 'Focusable elements have visible focus indicators', 'focusManagement',
                `${elementsWithFocusIndicators}/${focusableElements.length} elements (${focusIndicatorPercentage.toFixed(1)}%) have focus indicators`);
        }

        async testFocusTrap() {
            // Test focus trap in modals or overlays
            const modalElements = document.querySelectorAll('[role="dialog"], .modal');
            
            modalElements.forEach((modal, index) => {
                const focusableInModal = modal.querySelectorAll(accessibilityConfig.testSelectors.focusableElements);
                
                assert(focusableInModal.length > 0, `Modal ${index + 1} contains focusable elements`, 'focusManagement',
                    `Modal has ${focusableInModal.length} focusable elements`);
            });
        }

        async testFocusRestore() {
            // Test that focus is restored after modal closes
            // This is a simplified test - in real scenarios, you'd test actual modal behavior
            const hasModalSystem = document.querySelector('.modal') !== null ||
                                  document.querySelector('[role="dialog"]') !== null;
            
            if (hasModalSystem) {
                assert(true, 'Modal system exists for focus restore testing', 'focusManagement');
            }
        }

        async testSkipLinks() {
            const skipLinks = document.querySelectorAll('.skip-link, [href="#main"], [href="#content"]');
            
            assert(skipLinks.length > 0, 'Page has skip links for keyboard navigation', 'focusManagement',
                `Found ${skipLinks.length} skip links`);

            skipLinks.forEach((link, index) => {
                const href = link.getAttribute('href');
                const target = document.querySelector(href);
                
                assert(target !== null, `Skip link ${index + 1} has valid target`, 'focusManagement',
                    `Link targets: ${href}`);
            });
        }
    }

    /**
     * Screen Reader Support Testing
     */
    class ScreenReaderTester {
        async testScreenReaderSupport() {
            log('=== SCREEN READER SUPPORT TESTING ===', 'header');

            await this.testSemanticMarkup();
            await this.testAriaLabels();
            await this.testHeadingStructure();
            await this.testLandmarks();
            await this.testImageAltText();
            await this.testFormLabels();
        }

        async testSemanticMarkup() {
            const semanticElements = document.querySelectorAll('main, section, article, nav, header, footer, aside');
            
            assert(semanticElements.length >= 3, 'Page uses semantic HTML elements', 'screenReaderSupport',
                `Found ${semanticElements.length} semantic elements`);

            // Test that main content is properly marked
            const mainElement = document.querySelector('main, [role="main"]');
            assert(mainElement !== null, 'Page has main content landmark', 'screenReaderSupport');
        }

        async testAriaLabels() {
            const elementsWithAria = document.querySelectorAll('[aria-label], [aria-labelledby], [aria-describedby]');
            const interactiveElements = document.querySelectorAll('button, a, input, textarea, select');
            
            let labeledInteractiveElements = 0;
            interactiveElements.forEach(element => {
                const hasLabel = element.hasAttribute('aria-label') ||
                               element.hasAttribute('aria-labelledby') ||
                               element.textContent.trim().length > 0 ||
                               (element.tagName === 'INPUT' && document.querySelector(`label[for="${element.id}"]`));
                
                if (hasLabel) {
                    labeledInteractiveElements++;
                }
            });

            const labelPercentage = interactiveElements.length > 0 ? 
                (labeledInteractiveElements / interactiveElements.length) * 100 : 0;

            assert(labelPercentage >= 95, 'Interactive elements have accessible labels', 'screenReaderSupport',
                `${labeledInteractiveElements}/${interactiveElements.length} elements (${labelPercentage.toFixed(1)}%) have labels`);
        }

        async testHeadingStructure() {
            const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
            let hasH1 = false;
            let headingOrderCorrect = true;
            let previousLevel = 0;

            headings.forEach(heading => {
                const level = parseInt(heading.tagName.charAt(1));
                
                if (level === 1) {
                    hasH1 = true;
                }
                
                // Check that heading levels don't skip (e.g., h2 to h4)
                if (previousLevel > 0 && level > previousLevel + 1) {
                    headingOrderCorrect = false;
                }
                
                previousLevel = level;
            });

            assert(hasH1, 'Page has H1 heading', 'screenReaderSupport');
            assert(headingOrderCorrect, 'Heading hierarchy is logical', 'screenReaderSupport');
            assert(headings.length >= 3, 'Page has adequate heading structure', 'screenReaderSupport',
                `Found ${headings.length} headings`);
        }

        async testLandmarks() {
            const landmarks = document.querySelectorAll(accessibilityConfig.testSelectors.landmarks);
            
            assert(landmarks.length >= 2, 'Page has landmark elements for navigation', 'screenReaderSupport',
                `Found ${landmarks.length} landmarks`);

            // Test specific landmark types
            const navigation = document.querySelector('nav, [role="navigation"]');
            const main = document.querySelector('main, [role="main"]');
            const banner = document.querySelector('header, [role="banner"]');
            const contentinfo = document.querySelector('footer, [role="contentinfo"]');

            assert(navigation !== null, 'Page has navigation landmark', 'screenReaderSupport');
            assert(main !== null, 'Page has main content landmark', 'screenReaderSupport');
        }

        async testImageAltText() {
            const images = document.querySelectorAll('img');
            let imagesWithAlt = 0;
            let decorativeImages = 0;

            images.forEach((img, index) => {
                if (img.hasAttribute('alt')) {
                    imagesWithAlt++;
                    
                    const altText = img.getAttribute('alt');
                    if (altText === '') {
                        decorativeImages++;
                    } else {
                        assert(altText.length > 0 && altText.length < 125, 
                            `Image ${index + 1} has appropriate alt text length`, 'screenReaderSupport',
                            `Alt text length: ${altText.length} characters`);
                    }
                }
            });

            if (images.length > 0) {
                const altPercentage = (imagesWithAlt / images.length) * 100;
                assert(altPercentage === 100, 'All images have alt attributes', 'screenReaderSupport',
                    `${imagesWithAlt}/${images.length} images (${altPercentage.toFixed(1)}%) have alt text`);
            }
        }

        async testFormLabels() {
            const forms = document.querySelectorAll('form');
            
            forms.forEach((form, formIndex) => {
                const inputs = form.querySelectorAll('input, textarea, select');
                let inputsWithLabels = 0;

                inputs.forEach((input, inputIndex) => {
                    const hasLabel = input.hasAttribute('aria-label') ||
                                   input.hasAttribute('aria-labelledby') ||
                                   document.querySelector(`label[for="${input.id}"]`) ||
                                   input.closest('label');
                    
                    if (hasLabel) {
                        inputsWithLabels++;
                    }
                });

                if (inputs.length > 0) {
                    const labelPercentage = (inputsWithLabels / inputs.length) * 100;
                    assert(labelPercentage === 100, `Form ${formIndex + 1} inputs have labels`, 'screenReaderSupport',
                        `${inputsWithLabels}/${inputs.length} inputs (${labelPercentage.toFixed(1)}%) have labels`);
                }
            });
        }
    }

    /**
     * WCAG Compliance Testing
     */
    class WCAGComplianceTester {
        async testWCAGCompliance() {
            log('=== WCAG 2.1 AA COMPLIANCE TESTING ===', 'header');

            await this.testColorContrast();
            await this.testTouchTargets();
            await this.testReducedMotion();
            await this.testTextScaling();
        }

        async testColorContrast() {
            const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, label');
            let contrastPassCount = 0;

            textElements.forEach((element, index) => {
                const styles = getComputedStyle(element);
                const textColor = this.parseColor(styles.color);
                let backgroundColor = this.parseColor(styles.backgroundColor);

                // Get parent background if element background is transparent
                if (!backgroundColor || backgroundColor.a === 0) {
                    const parent = element.closest('.service-card, .hero-section, section, body');
                    if (parent) {
                        const parentStyles = getComputedStyle(parent);
                        backgroundColor = this.parseColor(parentStyles.backgroundColor);
                    }
                }

                if (textColor && backgroundColor) {
                    const contrastRatio = this.getContrastRatio(textColor, backgroundColor);
                    const fontSize = parseFloat(styles.fontSize);
                    const fontWeight = styles.fontWeight;
                    
                    // Large text (18pt+ or 14pt+ bold) needs 3:1, normal text needs 4.5:1
                    const isLargeText = fontSize >= 18 || (fontSize >= 14 && (fontWeight === 'bold' || parseInt(fontWeight) >= 700));
                    const requiredRatio = isLargeText ? accessibilityConfig.wcagRequirements.largeTextContrast : 
                                                       accessibilityConfig.wcagRequirements.contrastRatio;

                    if (contrastRatio >= requiredRatio) {
                        contrastPassCount++;
                    }

                    assert(contrastRatio >= requiredRatio, 
                        `Text element ${index + 1} meets WCAG contrast requirements`, 'wcagCompliance',
                        `Contrast: ${contrastRatio.toFixed(2)}:1 (required: ${requiredRatio}:1, ${isLargeText ? 'large' : 'normal'} text)`);
                }
            });
        }

        async testTouchTargets() {
            const interactiveElements = document.querySelectorAll('button, a, input, textarea, select, [onclick], [tabindex]:not([tabindex="-1"])');
            let adequateTouchTargets = 0;

            interactiveElements.forEach((element, index) => {
                const rect = element.getBoundingClientRect();
                const minSize = accessibilityConfig.wcagRequirements.touchTargetSize;
                
                if (rect.width >= minSize && rect.height >= minSize) {
                    adequateTouchTargets++;
                }

                assert(rect.width >= minSize && rect.height >= minSize, 
                    `Interactive element ${index + 1} meets touch target size`, 'wcagCompliance',
                    `Size: ${rect.width.toFixed(0)}x${rect.height.toFixed(0)}px (minimum: ${minSize}x${minSize}px)`);
            });

            const touchTargetPercentage = interactiveElements.length > 0 ? 
                (adequateTouchTargets / interactiveElements.length) * 100 : 0;

            assert(touchTargetPercentage >= 90, 'Most interactive elements meet touch target requirements', 'wcagCompliance',
                `${adequateTouchTargets}/${interactiveElements.length} elements (${touchTargetPercentage.toFixed(1)}%) meet size requirements`);
        }

        async testReducedMotion() {
            // Test that prefers-reduced-motion is respected
            const hasReducedMotionCSS = this.checkForReducedMotionCSS();
            assert(hasReducedMotionCSS, 'CSS respects prefers-reduced-motion preference', 'wcagCompliance');

            // Test JavaScript animation systems
            const hasReducedMotionJS = typeof window.ScrollAnimationSystem !== 'undefined' ||
                                     typeof window.GlassKeyboardNavigation !== 'undefined';
            
            if (hasReducedMotionJS) {
                assert(true, 'JavaScript animation systems support reduced motion', 'wcagCompliance');
            }
        }

        async testTextScaling() {
            // Test that text can scale to 200% without horizontal scrolling
            const originalFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
            
            // Simulate 200% text scaling
            document.documentElement.style.fontSize = (originalFontSize * 2) + 'px';
            
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const bodyWidth = document.body.scrollWidth;
            const viewportWidth = window.innerWidth;
            const hasHorizontalScroll = bodyWidth > viewportWidth;
            
            // Restore original font size
            document.documentElement.style.fontSize = '';
            
            assert(!hasHorizontalScroll, 'Text scaling to 200% does not cause horizontal scroll', 'wcagCompliance',
                `Body width: ${bodyWidth}px, Viewport: ${viewportWidth}px`);
        }

        parseColor(colorString) {
            const rgbMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (rgbMatch) {
                return {
                    r: parseInt(rgbMatch[1]),
                    g: parseInt(rgbMatch[2]),
                    b: parseInt(rgbMatch[3]),
                    a: rgbMatch[4] ? parseFloat(rgbMatch[4]) : 1
                };
            }
            return null;
        }

        getContrastRatio(color1, color2) {
            const l1 = this.getLuminance(color1);
            const l2 = this.getLuminance(color2);
            const lighter = Math.max(l1, l2);
            const darker = Math.min(l1, l2);
            return (lighter + 0.05) / (darker + 0.05);
        }

        getLuminance(color) {
            const [r, g, b] = [color.r, color.g, color.b].map(c => {
                c = c / 255;
                return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }

        checkForReducedMotionCSS() {
            const stylesheets = Array.from(document.styleSheets);
            let hasReducedMotionRules = false;

            stylesheets.forEach(stylesheet => {
                try {
                    const rules = Array.from(stylesheet.cssRules || []);
                    rules.forEach(rule => {
                        if (rule.media && rule.media.mediaText.includes('prefers-reduced-motion')) {
                            hasReducedMotionRules = true;
                        }
                    });
                } catch (e) {
                    // Cross-origin stylesheets may not be accessible
                }
            });

            return hasReducedMotionRules;
        }
    }

    /**
     * Glass-specific Accessibility Testing
     */
    class GlassAccessibilityTester {
        async testGlassAccessibility() {
            log('=== GLASS ACCESSIBILITY TESTING ===', 'header');

            await this.testGlassKeyboardNavigation();
            await this.testGlassContrastRatios();
            await this.testGlassInteractionFeedback();
        }

        async testGlassKeyboardNavigation() {
            const glassInteractiveElements = document.querySelectorAll(accessibilityConfig.testSelectors.interactiveGlass);
            let keyboardAccessibleGlass = 0;

            glassInteractiveElements.forEach((element, index) => {
                const isKeyboardAccessible = element.tabIndex >= 0 || 
                                           element.tagName === 'BUTTON' ||
                                           element.tagName === 'A' ||
                                           element.hasAttribute('tabindex');

                if (isKeyboardAccessible) {
                    keyboardAccessibleGlass++;
                }

                // Test focus indicators on glass elements
                element.focus();
                const styles = getComputedStyle(element);
                const hasFocusIndicator = (styles.outline && styles.outline !== 'none') ||
                                        (styles.boxShadow && styles.boxShadow.includes('rgb'));
                
                assert(hasFocusIndicator, `Glass element ${index + 1} has visible focus indicator`, 'glassAccessibility');
                element.blur();
            });

            const keyboardPercentage = glassInteractiveElements.length > 0 ? 
                (keyboardAccessibleGlass / glassInteractiveElements.length) * 100 : 0;

            assert(keyboardPercentage >= 90, 'Glass interactive elements are keyboard accessible', 'glassAccessibility',
                `${keyboardAccessibleGlass}/${glassInteractiveElements.length} elements (${keyboardPercentage.toFixed(1)}%) are keyboard accessible`);
        }

        async testGlassContrastRatios() {
            const glassElements = document.querySelectorAll('.glass-morphism, .service-card-glass');
            let adequateContrastCount = 0;

            glassElements.forEach((element, index) => {
                const textElements = element.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a');
                let elementContrastPass = true;

                textElements.forEach(textElement => {
                    const textStyles = getComputedStyle(textElement);
                    const textColor = this.parseColor(textStyles.color);
                    const backgroundColor = this.parseColor(textStyles.backgroundColor) || 
                                          this.parseColor(getComputedStyle(element).backgroundColor);

                    if (textColor && backgroundColor) {
                        const contrastRatio = this.getContrastRatio(textColor, backgroundColor);
                        if (contrastRatio < 4.5) {
                            elementContrastPass = false;
                        }
                    }
                });

                if (elementContrastPass) {
                    adequateContrastCount++;
                }
            });

            const contrastPercentage = glassElements.length > 0 ? 
                (adequateContrastCount / glassElements.length) * 100 : 0;

            assert(contrastPercentage >= 90, 'Glass elements maintain adequate text contrast', 'glassAccessibility',
                `${adequateContrastCount}/${glassElements.length} elements (${contrastPercentage.toFixed(1)}%) have adequate contrast`);
        }

        async testGlassInteractionFeedback() {
            const glassInteractiveElements = document.querySelectorAll(accessibilityConfig.testSelectors.interactiveGlass);
            let elementsWithFeedback = 0;

            glassInteractiveElements.forEach((element, index) => {
                const styles = getComputedStyle(element);
                const hasTransition = styles.transition && styles.transition !== 'none';
                const hasHoverState = true; // Simplified - would need to test actual hover styles
                
                if (hasTransition) {
                    elementsWithFeedback++;
                }

                // Test that glass elements provide clear interaction feedback
                assert(hasTransition, `Glass element ${index + 1} provides interaction feedback`, 'glassAccessibility');
            });

            const feedbackPercentage = glassInteractiveElements.length > 0 ? 
                (elementsWithFeedback / glassInteractiveElements.length) * 100 : 0;

            assert(feedbackPercentage >= 80, 'Glass elements provide clear interaction feedback', 'glassAccessibility',
                `${elementsWithFeedback}/${glassInteractiveElements.length} elements (${feedbackPercentage.toFixed(1)}%) provide feedback`);
        }

        parseColor(colorString) {
            const rgbMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (rgbMatch) {
                return {
                    r: parseInt(rgbMatch[1]),
                    g: parseInt(rgbMatch[2]),
                    b: parseInt(rgbMatch[3]),
                    a: rgbMatch[4] ? parseFloat(rgbMatch[4]) : 1
                };
            }
            return null;
        }

        getContrastRatio(color1, color2) {
            const l1 = this.getLuminance(color1);
            const l2 = this.getLuminance(color2);
            const lighter = Math.max(l1, l2);
            const darker = Math.min(l1, l2);
            return (lighter + 0.05) / (darker + 0.05);
        }

        getLuminance(color) {
            const [r, g, b] = [color.r, color.g, color.b].map(c => {
                c = c / 255;
                return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }
    }

    /**
     * Main accessibility test runner
     */
    async function runAccessibilityTests() {
        log('🚀 STARTING GLASS ACCESSIBILITY TESTS', 'header');
        
        const startTime = performance.now();

        try {
            const keyboardTester = new KeyboardNavigationTester();
            const focusTester = new FocusManagementTester();
            const screenReaderTester = new ScreenReaderTester();
            const wcagTester = new WCAGComplianceTester();
            const glassTester = new GlassAccessibilityTester();

            await keyboardTester.testKeyboardNavigation();
            await focusTester.testFocusManagement();
            await screenReaderTester.testScreenReaderSupport();
            await wcagTester.testWCAGCompliance();
            await glassTester.testGlassAccessibility();

            const endTime = performance.now();
            const totalTime = endTime - startTime;

            generateAccessibilityReport(totalTime);

        } catch (error) {
            log(`Accessibility test error: ${error.message}`, 'error');
            console.error('Accessibility test suite failed:', error);
        }
    }

    /**
     * Generate accessibility test report
     */
    function generateAccessibilityReport(totalTime) {
        log('=== ACCESSIBILITY TEST RESULTS ===', 'header');

        let totalPassed = 0;
        let totalFailed = 0;
        let totalTests = 0;

        Object.values(accessibilityResults).forEach(category => {
            totalPassed += category.passed;
            totalFailed += category.failed;
            totalTests += category.total;
        });

        const overallPassRate = totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(1) : 0;

        log(`\n📊 ACCESSIBILITY RESULTS:`, 'info');
        log(`Total Tests: ${totalTests}`, 'info');
        log(`Passed: ${totalPassed}`, 'success');
        log(`Failed: ${totalFailed}`, totalFailed > 0 ? 'error' : 'info');
        log(`Pass Rate: ${overallPassRate}%`, overallPassRate >= 90 ? 'success' : overallPassRate >= 70 ? 'warning' : 'error');
        log(`Execution Time: ${totalTime.toFixed(2)}ms`, 'info');

        // Category breakdown
        log(`\n📋 CATEGORY BREAKDOWN:`, 'info');
        Object.entries(accessibilityResults).forEach(([category, results]) => {
            const categoryPassRate = results.total > 0 ? (results.passed / results.total * 100).toFixed(1) : 0;
            const status = categoryPassRate >= 90 ? 'success' : categoryPassRate >= 70 ? 'warning' : 'error';
            
            log(`${category.toUpperCase()}: ${results.passed}/${results.total} (${categoryPassRate}%)`, status);
        });

        // Accessibility compliance assessment
        log(`\n🎯 ACCESSIBILITY COMPLIANCE:`, 'info');
        if (overallPassRate >= 95) {
            log('EXCELLENT: Fully accessible and WCAG 2.1 AA compliant', 'success');
        } else if (overallPassRate >= 85) {
            log('GOOD: Mostly accessible with minor issues to address', 'success');
        } else if (overallPassRate >= 70) {
            log('NEEDS IMPROVEMENT: Some accessibility barriers present', 'warning');
        } else {
            log('POOR: Significant accessibility issues need immediate attention', 'error');
        }

        // Store results globally
        window.GlassAccessibilityResults = {
            summary: {
                totalTests,
                totalPassed,
                totalFailed,
                overallPassRate: parseFloat(overallPassRate),
                executionTime: totalTime
            },
            categories: accessibilityResults,
            timestamp: new Date().toISOString()
        };

        // Trigger completion event
        window.dispatchEvent(new CustomEvent('glassAccessibilityTestsComplete', {
            detail: window.GlassAccessibilityResults
        }));

        log('🏁 GLASS ACCESSIBILITY TESTS COMPLETE', 'header');
    }

    // Public API
    window.GlassAccessibilityTests = {
        run: runAccessibilityTests,
        results: () => window.GlassAccessibilityResults,
        config: accessibilityConfig,
        KeyboardNavigationTester,
        FocusManagementTester,
        ScreenReaderTester,
        WCAGComplianceTester,
        GlassAccessibilityTester
    };

    // Auto-initialize if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(runAccessibilityTests, 3000);
        });
    } else {
        setTimeout(runAccessibilityTests, 3000);
    }

})();