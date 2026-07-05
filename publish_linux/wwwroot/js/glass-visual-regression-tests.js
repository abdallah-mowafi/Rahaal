/**
 * Glass Visual Regression Testing Suite
 * Tests for iOS-style liquid glass visual effects and styling consistency
 * Requirements: 1.1, 1.2, 1.3, 4.1, 4.2
 */

(function() {
    'use strict';

    // Visual regression test configuration
    const visualConfig = {
        // Glass effect properties to test
        glassProperties: {
            backdropFilter: ['blur(8px)', 'blur(16px)', 'blur(20px)', 'blur(24px)'],
            background: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.3)'],
            borderRadius: ['12px', '16px', '20px'],
            boxShadow: true,
            border: true
        },
        
        // Egyptian flag colors
        egyptianColors: {
            red: '#DC143C',
            redRgb: 'rgb(220, 20, 60)',
            redRgba: 'rgba(220, 20, 60',
            white: '#FFFFFF',
            whiteRgb: 'rgb(255, 255, 255)',
            black: '#000000',
            blackRgb: 'rgb(0, 0, 0)'
        },
        
        // Elements to test
        testSelectors: {
            glassElements: ['.glass-morphism', '.service-card-glass', '.advantage-item', '.gallery-card'],
            serviceCards: '.service-card',
            advantageItems: '.advantage-item',
            heroSection: '.hero-section',
            sections: 'section'
        },
        
        // Responsive breakpoints
        breakpoints: {
            mobile: 320,
            tablet: 768,
            desktop: 1200
        }
    };

    // Visual test results
    let visualResults = {
        glassEffects: { passed: 0, failed: 0, total: 0, details: [] },
        colorConsistency: { passed: 0, failed: 0, total: 0, details: [] },
        responsiveDesign: { passed: 0, failed: 0, total: 0, details: [] },
        themeAdaptation: { passed: 0, failed: 0, total: 0, details: [] },
        visualHierarchy: { passed: 0, failed: 0, total: 0, details: [] }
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
        
        console.log(`%c[Glass Visual] ${message}`, styles[type] || styles.info);
    }

    function assert(condition, message, category, details = '') {
        if (!visualResults[category]) {
            visualResults[category] = { passed: 0, failed: 0, total: 0, details: [] };
        }

        visualResults[category].total++;
        
        if (condition) {
            visualResults[category].passed++;
            log(`✓ ${message}`, 'success');
            visualResults[category].details.push({
                status: 'passed',
                message: message,
                details: details
            });
        } else {
            visualResults[category].failed++;
            log(`✗ ${message}`, 'error');
            if (details) log(`  Details: ${details}`, 'warning');
            visualResults[category].details.push({
                status: 'failed',
                message: message,
                details: details
            });
        }
    }

    /**
     * Color utility functions
     */
    const ColorUtils = {
        // Parse RGB/RGBA color strings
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
            
            // Handle hex colors
            const hexMatch = colorString.match(/^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
            if (hexMatch) {
                return {
                    r: parseInt(hexMatch[1], 16),
                    g: parseInt(hexMatch[2], 16),
                    b: parseInt(hexMatch[3], 16),
                    a: 1
                };
            }
            
            return null;
        },

        // Check if color matches Egyptian flag colors
        isEgyptianColor(colorString) {
            const color = this.parseColor(colorString);
            if (!color) return false;

            const egyptianRed = this.parseColor(visualConfig.egyptianColors.redRgb);
            const egyptianWhite = this.parseColor(visualConfig.egyptianColors.whiteRgb);
            const egyptianBlack = this.parseColor(visualConfig.egyptianColors.blackRgb);

            const tolerance = 10; // Allow small variations

            return this.colorsMatch(color, egyptianRed, tolerance) ||
                   this.colorsMatch(color, egyptianWhite, tolerance) ||
                   this.colorsMatch(color, egyptianBlack, tolerance);
        },

        // Check if two colors match within tolerance
        colorsMatch(color1, color2, tolerance = 5) {
            return Math.abs(color1.r - color2.r) <= tolerance &&
                   Math.abs(color1.g - color2.g) <= tolerance &&
                   Math.abs(color1.b - color2.b) <= tolerance;
        },

        // Calculate contrast ratio
        getContrastRatio(color1, color2) {
            const l1 = this.getLuminance(color1);
            const l2 = this.getLuminance(color2);
            const lighter = Math.max(l1, l2);
            const darker = Math.min(l1, l2);
            return (lighter + 0.05) / (darker + 0.05);
        },

        // Calculate luminance
        getLuminance(color) {
            const [r, g, b] = [color.r, color.g, color.b].map(c => {
                c = c / 255;
                return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }
    };

    /**
     * Test glass morphism effects
     */
    async function testGlassMorphismEffects() {
        log('=== GLASS MORPHISM EFFECTS TESTING ===', 'header');

        const glassElements = document.querySelectorAll(visualConfig.testSelectors.glassElements.join(', '));
        
        if (glassElements.length === 0) {
            log('No glass morphism elements found', 'warning');
            return;
        }

        let elementsWithBackdrop = 0;
        let elementsWithTransparency = 0;
        let elementsWithBorderRadius = 0;
        let elementsWithShadow = 0;

        glassElements.forEach((element, index) => {
            const styles = getComputedStyle(element);
            
            // Test backdrop-filter
            const backdropFilter = styles.backdropFilter;
            if (backdropFilter && backdropFilter !== 'none' && backdropFilter.includes('blur')) {
                elementsWithBackdrop++;
                
                // Check if blur value is appropriate
                const blurMatch = backdropFilter.match(/blur\((\d+)px\)/);
                if (blurMatch) {
                    const blurValue = parseInt(blurMatch[1]);
                    assert(blurValue >= 6 && blurValue <= 30, 
                        `Glass element ${index + 1} has appropriate blur value`, 'glassEffects',
                        `Blur value: ${blurValue}px`);
                }
            }

            // Test background transparency
            const backgroundColor = styles.backgroundColor;
            if (backgroundColor.includes('rgba') || backgroundColor.includes('hsla')) {
                const color = ColorUtils.parseColor(backgroundColor);
                if (color && color.a < 1) {
                    elementsWithTransparency++;
                    
                    assert(color.a >= 0.1 && color.a <= 0.5, 
                        `Glass element ${index + 1} has appropriate transparency`, 'glassEffects',
                        `Alpha value: ${color.a}`);
                }
            }

            // Test border radius
            const borderRadius = parseFloat(styles.borderRadius);
            if (borderRadius > 0) {
                elementsWithBorderRadius++;
                
                assert(borderRadius >= 8 && borderRadius <= 24, 
                    `Glass element ${index + 1} has appropriate border radius`, 'glassEffects',
                    `Border radius: ${borderRadius}px`);
            }

            // Test box shadow
            const boxShadow = styles.boxShadow;
            if (boxShadow && boxShadow !== 'none') {
                elementsWithShadow++;
            }
        });

        // Overall glass effect assertions
        const backdropPercentage = (elementsWithBackdrop / glassElements.length) * 100;
        assert(backdropPercentage >= 80, 'Most glass elements use backdrop-filter', 'glassEffects',
            `${elementsWithBackdrop}/${glassElements.length} elements (${backdropPercentage.toFixed(1)}%) use backdrop-filter`);

        const transparencyPercentage = (elementsWithTransparency / glassElements.length) * 100;
        assert(transparencyPercentage >= 70, 'Most glass elements use transparency', 'glassEffects',
            `${elementsWithTransparency}/${glassElements.length} elements (${transparencyPercentage.toFixed(1)}%) use transparency`);

        const borderRadiusPercentage = (elementsWithBorderRadius / glassElements.length) * 100;
        assert(borderRadiusPercentage >= 90, 'Glass elements have rounded corners', 'glassEffects',
            `${elementsWithBorderRadius}/${glassElements.length} elements (${borderRadiusPercentage.toFixed(1)}%) have border radius`);

        const shadowPercentage = (elementsWithShadow / glassElements.length) * 100;
        assert(shadowPercentage >= 80, 'Glass elements have shadow effects', 'glassEffects',
            `${elementsWithShadow}/${glassElements.length} elements (${shadowPercentage.toFixed(1)}%) have shadows`);
    }

    /**
     * Test Egyptian flag color consistency
     */
    async function testColorConsistency() {
        log('=== EGYPTIAN FLAG COLOR CONSISTENCY ===', 'header');

        // Test CSS custom properties
        const rootStyles = getComputedStyle(document.documentElement);
        const egyptianRed = rootStyles.getPropertyValue('--egyptian-red').trim();
        const egyptianWhite = rootStyles.getPropertyValue('--egyptian-white').trim();
        const egyptianBlack = rootStyles.getPropertyValue('--egyptian-black').trim();

        assert(egyptianRed === visualConfig.egyptianColors.red, 
            'Egyptian red color variable is correctly defined', 'colorConsistency',
            `Expected: ${visualConfig.egyptianColors.red}, Got: ${egyptianRed}`);

        assert(egyptianWhite === visualConfig.egyptianColors.white, 
            'Egyptian white color variable is correctly defined', 'colorConsistency',
            `Expected: ${visualConfig.egyptianColors.white}, Got: ${egyptianWhite}`);

        assert(egyptianBlack === visualConfig.egyptianColors.black, 
            'Egyptian black color variable is correctly defined', 'colorConsistency',
            `Expected: ${visualConfig.egyptianColors.black}, Got: ${egyptianBlack}`);

        // Test accent color usage
        const accentElements = document.querySelectorAll('.btn-primary, .service-icon, .advantage-icon, .highlight-stat');
        let consistentAccentUsage = 0;

        accentElements.forEach((element, index) => {
            const styles = getComputedStyle(element);
            const backgroundColor = styles.backgroundColor;
            const color = styles.color;
            const borderColor = styles.borderColor;

            const hasEgyptianRed = backgroundColor.includes('220, 20, 60') || 
                                 backgroundColor.includes('#DC143C') ||
                                 color.includes('220, 20, 60') || 
                                 color.includes('#DC143C') ||
                                 borderColor.includes('220, 20, 60') || 
                                 borderColor.includes('#DC143C');

            if (hasEgyptianRed) {
                consistentAccentUsage++;
            }
        });

        if (accentElements.length > 0) {
            const accentPercentage = (consistentAccentUsage / accentElements.length) * 100;
            assert(accentPercentage >= 80, 'Accent elements consistently use Egyptian red', 'colorConsistency',
                `${consistentAccentUsage}/${accentElements.length} elements (${accentPercentage.toFixed(1)}%) use Egyptian red`);
        }

        // Test color contrast ratios
        await testColorContrast();
    }

    /**
     * Test color contrast for accessibility
     */
    async function testColorContrast() {
        const textElements = document.querySelectorAll('.hero-headline, .hero-subheading, .service-title, .service-description, .section-title');
        let contrastPassCount = 0;

        textElements.forEach((element, index) => {
            const styles = getComputedStyle(element);
            const textColor = ColorUtils.parseColor(styles.color);
            let backgroundColor = ColorUtils.parseColor(styles.backgroundColor);

            // If background is transparent, get parent background
            if (!backgroundColor || backgroundColor.a === 0) {
                const parent = element.closest('.service-card, .hero-section, section, body');
                if (parent) {
                    const parentStyles = getComputedStyle(parent);
                    backgroundColor = ColorUtils.parseColor(parentStyles.backgroundColor);
                }
            }

            if (textColor && backgroundColor) {
                const contrastRatio = ColorUtils.getContrastRatio(textColor, backgroundColor);
                if (contrastRatio >= 4.5) {
                    contrastPassCount++;
                }
                
                assert(contrastRatio >= 4.5, 
                    `Text element ${index + 1} meets WCAG AA contrast ratio`, 'colorConsistency',
                    `Contrast ratio: ${contrastRatio.toFixed(2)}:1 (minimum 4.5:1)`);
            }
        });
    }

    /**
     * Test responsive glass effects
     */
    async function testResponsiveGlassEffects() {
        log('=== RESPONSIVE GLASS EFFECTS ===', 'header');

        const glassElements = document.querySelectorAll(visualConfig.testSelectors.glassElements.join(', '));
        
        if (glassElements.length === 0) {
            log('No glass elements found for responsive testing', 'warning');
            return;
        }

        // Test CSS custom properties for responsive scaling
        const rootStyles = getComputedStyle(document.documentElement);
        const mobileBlur = rootStyles.getPropertyValue('--glass-blur-mobile').trim();
        const tabletBlur = rootStyles.getPropertyValue('--glass-blur-tablet').trim();
        const desktopBlur = rootStyles.getPropertyValue('--glass-blur-desktop').trim();

        assert(mobileBlur !== '', 'Mobile glass blur variable is defined', 'responsiveDesign');
        assert(tabletBlur !== '', 'Tablet glass blur variable is defined', 'responsiveDesign');
        assert(desktopBlur !== '', 'Desktop glass blur variable is defined', 'responsiveDesign');

        // Test responsive opacity variables
        const mobileOpacity = rootStyles.getPropertyValue('--glass-opacity-mobile').trim();
        const tabletOpacity = rootStyles.getPropertyValue('--glass-opacity-tablet').trim();
        const desktopOpacity = rootStyles.getPropertyValue('--glass-opacity-desktop').trim();

        assert(mobileOpacity !== '', 'Mobile glass opacity variable is defined', 'responsiveDesign');
        assert(tabletOpacity !== '', 'Tablet glass opacity variable is defined', 'responsiveDesign');
        assert(desktopOpacity !== '', 'Desktop glass opacity variable is defined', 'responsiveDesign');

        // Test responsive border radius
        const mobileBorderRadius = rootStyles.getPropertyValue('--glass-border-radius-mobile').trim();
        const tabletBorderRadius = rootStyles.getPropertyValue('--glass-border-radius-tablet').trim();
        const desktopBorderRadius = rootStyles.getPropertyValue('--glass-border-radius-desktop').trim();

        assert(mobileBorderRadius !== '', 'Mobile border radius variable is defined', 'responsiveDesign');
        assert(tabletBorderRadius !== '', 'Tablet border radius variable is defined', 'responsiveDesign');
        assert(desktopBorderRadius !== '', 'Desktop border radius variable is defined', 'responsiveDesign');

        // Test that glass effects scale appropriately
        let responsiveElements = 0;
        glassElements.forEach(element => {
            const styles = getComputedStyle(element);
            const backdropFilter = styles.backdropFilter;
            
            // Check if element uses CSS custom properties for responsive scaling
            if (backdropFilter && (backdropFilter.includes('var(') || 
                                 styles.borderRadius.includes('var(') ||
                                 styles.background.includes('var('))) {
                responsiveElements++;
            }
        });

        const responsivePercentage = (responsiveElements / glassElements.length) * 100;
        assert(responsivePercentage >= 60, 'Glass elements use responsive scaling', 'responsiveDesign',
            `${responsiveElements}/${glassElements.length} elements (${responsivePercentage.toFixed(1)}%) use responsive properties`);
    }

    /**
     * Test theme adaptation (light/dark mode)
     */
    async function testThemeAdaptation() {
        log('=== THEME ADAPTATION TESTING ===', 'header');

        const originalTheme = document.documentElement.getAttribute('data-theme') || 
                            document.documentElement.getAttribute('data-bs-theme') || 'light';

        // Test light mode glass variables
        document.documentElement.setAttribute('data-theme', 'light');
        document.documentElement.setAttribute('data-bs-theme', 'light');
        
        await new Promise(resolve => setTimeout(resolve, 100)); // Allow theme to apply

        const lightModeStyles = getComputedStyle(document.documentElement);
        const lightGlassBg = lightModeStyles.getPropertyValue('--glass-bg-primary').trim();
        
        assert(lightGlassBg !== '', 'Light mode glass background is defined', 'themeAdaptation');
        assert(lightGlassBg.includes('255, 255, 255') || lightGlassBg.includes('rgba'), 
            'Light mode uses appropriate glass background', 'themeAdaptation',
            `Light mode background: ${lightGlassBg}`);

        // Test dark mode glass variables
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.setAttribute('data-bs-theme', 'dark');
        
        await new Promise(resolve => setTimeout(resolve, 100)); // Allow theme to apply

        const darkModeStyles = getComputedStyle(document.documentElement);
        const darkGlassBg = darkModeStyles.getPropertyValue('--glass-bg-primary').trim();
        
        assert(darkGlassBg !== '', 'Dark mode glass background is defined', 'themeAdaptation');
        assert(darkGlassBg !== lightGlassBg, 'Dark mode glass background differs from light mode', 'themeAdaptation',
            `Light: ${lightGlassBg}, Dark: ${darkGlassBg}`);

        // Test glass elements adapt to theme
        const glassElements = document.querySelectorAll(visualConfig.testSelectors.glassElements.join(', '));
        let adaptiveElements = 0;

        glassElements.forEach(element => {
            const styles = getComputedStyle(element);
            const backgroundColor = styles.backgroundColor;
            
            // Check if element background adapts to dark theme
            if (backgroundColor.includes('45, 55, 72') || backgroundColor.includes('26, 32, 44') ||
                backgroundColor.includes('rgba(45') || backgroundColor.includes('rgba(26')) {
                adaptiveElements++;
            }
        });

        if (glassElements.length > 0) {
            const adaptivePercentage = (adaptiveElements / glassElements.length) * 100;
            assert(adaptivePercentage >= 50, 'Glass elements adapt to dark theme', 'themeAdaptation',
                `${adaptiveElements}/${glassElements.length} elements (${adaptivePercentage.toFixed(1)}%) adapt to dark theme`);
        }

        // Restore original theme
        document.documentElement.setAttribute('data-theme', originalTheme);
        document.documentElement.setAttribute('data-bs-theme', originalTheme);
    }

    /**
     * Test visual hierarchy and consistency
     */
    async function testVisualHierarchy() {
        log('=== VISUAL HIERARCHY TESTING ===', 'header');

        // Test service card consistency
        const serviceCards = document.querySelectorAll('.service-card');
        if (serviceCards.length > 0) {
            let consistentHeight = true;
            let consistentSpacing = true;
            const heights = [];
            const margins = [];

            serviceCards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const styles = getComputedStyle(card);
                
                heights.push(rect.height);
                margins.push(parseFloat(styles.marginBottom));
            });

            // Check height consistency (allow 20px variation)
            const avgHeight = heights.reduce((sum, h) => sum + h, 0) / heights.length;
            consistentHeight = heights.every(h => Math.abs(h - avgHeight) <= 20);

            // Check spacing consistency
            const avgMargin = margins.reduce((sum, m) => sum + m, 0) / margins.length;
            consistentSpacing = margins.every(m => Math.abs(m - avgMargin) <= 5);

            assert(consistentHeight, 'Service cards have consistent heights', 'visualHierarchy',
                `Height variation: ${Math.max(...heights) - Math.min(...heights)}px`);

            assert(consistentSpacing, 'Service cards have consistent spacing', 'visualHierarchy',
                `Margin variation: ${Math.max(...margins) - Math.min(...margins)}px`);
        }

        // Test typography hierarchy
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let properHierarchy = true;
        const fontSizes = [];

        headings.forEach(heading => {
            const styles = getComputedStyle(heading);
            const fontSize = parseFloat(styles.fontSize);
            const level = parseInt(heading.tagName.charAt(1));
            
            fontSizes.push({ level, fontSize, element: heading });
        });

        // Check that higher level headings are generally larger
        for (let i = 1; i <= 5; i++) {
            const currentLevel = fontSizes.filter(h => h.level === i);
            const nextLevel = fontSizes.filter(h => h.level === i + 1);
            
            if (currentLevel.length > 0 && nextLevel.length > 0) {
                const avgCurrent = currentLevel.reduce((sum, h) => sum + h.fontSize, 0) / currentLevel.length;
                const avgNext = nextLevel.reduce((sum, h) => sum + h.fontSize, 0) / nextLevel.length;
                
                if (avgCurrent <= avgNext) {
                    properHierarchy = false;
                }
            }
        }

        assert(properHierarchy, 'Typography follows proper hierarchy', 'visualHierarchy');

        // Test section spacing consistency
        const sections = document.querySelectorAll('section');
        let consistentSectionSpacing = true;
        const sectionPaddings = [];

        sections.forEach(section => {
            const styles = getComputedStyle(section);
            const paddingTop = parseFloat(styles.paddingTop);
            const paddingBottom = parseFloat(styles.paddingBottom);
            
            sectionPaddings.push({ top: paddingTop, bottom: paddingBottom });
        });

        if (sectionPaddings.length > 1) {
            const avgTopPadding = sectionPaddings.reduce((sum, p) => sum + p.top, 0) / sectionPaddings.length;
            const avgBottomPadding = sectionPaddings.reduce((sum, p) => sum + p.bottom, 0) / sectionPaddings.length;
            
            consistentSectionSpacing = sectionPaddings.every(p => 
                Math.abs(p.top - avgTopPadding) <= 20 && Math.abs(p.bottom - avgBottomPadding) <= 20
            );
        }

        assert(consistentSectionSpacing, 'Sections have consistent spacing', 'visualHierarchy');
    }

    /**
     * Main visual regression test runner
     */
    async function runVisualRegressionTests() {
        log('🚀 STARTING GLASS VISUAL REGRESSION TESTS', 'header');
        
        const startTime = performance.now();

        try {
            await testGlassMorphismEffects();
            await testColorConsistency();
            await testResponsiveGlassEffects();
            await testThemeAdaptation();
            await testVisualHierarchy();

            const endTime = performance.now();
            const totalTime = endTime - startTime;

            generateVisualReport(totalTime);

        } catch (error) {
            log(`Visual regression test error: ${error.message}`, 'error');
            console.error('Visual regression test suite failed:', error);
        }
    }

    /**
     * Generate visual regression test report
     */
    function generateVisualReport(totalTime) {
        log('=== VISUAL REGRESSION TEST RESULTS ===', 'header');

        let totalPassed = 0;
        let totalFailed = 0;
        let totalTests = 0;

        Object.values(visualResults).forEach(category => {
            totalPassed += category.passed;
            totalFailed += category.failed;
            totalTests += category.total;
        });

        const overallPassRate = totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(1) : 0;

        log(`\n📊 VISUAL RESULTS:`, 'info');
        log(`Total Tests: ${totalTests}`, 'info');
        log(`Passed: ${totalPassed}`, 'success');
        log(`Failed: ${totalFailed}`, totalFailed > 0 ? 'error' : 'info');
        log(`Pass Rate: ${overallPassRate}%`, overallPassRate >= 90 ? 'success' : overallPassRate >= 70 ? 'warning' : 'error');
        log(`Execution Time: ${totalTime.toFixed(2)}ms`, 'info');

        // Category breakdown
        log(`\n📋 CATEGORY BREAKDOWN:`, 'info');
        Object.entries(visualResults).forEach(([category, results]) => {
            const categoryPassRate = results.total > 0 ? (results.passed / results.total * 100).toFixed(1) : 0;
            const status = categoryPassRate >= 90 ? 'success' : categoryPassRate >= 70 ? 'warning' : 'error';
            
            log(`${category.toUpperCase()}: ${results.passed}/${results.total} (${categoryPassRate}%)`, status);
        });

        // Visual quality assessment
        log(`\n🎯 VISUAL QUALITY ASSESSMENT:`, 'info');
        if (overallPassRate >= 95) {
            log('EXCELLENT: Visual implementation is pixel-perfect', 'success');
        } else if (overallPassRate >= 85) {
            log('GOOD: Visual implementation meets standards with minor issues', 'success');
        } else if (overallPassRate >= 70) {
            log('ACCEPTABLE: Visual implementation has some inconsistencies', 'warning');
        } else {
            log('NEEDS IMPROVEMENT: Visual implementation has significant issues', 'error');
        }

        // Store results globally
        window.GlassVisualResults = {
            summary: {
                totalTests,
                totalPassed,
                totalFailed,
                overallPassRate: parseFloat(overallPassRate),
                executionTime: totalTime
            },
            categories: visualResults,
            timestamp: new Date().toISOString()
        };

        // Trigger completion event
        window.dispatchEvent(new CustomEvent('glassVisualTestsComplete', {
            detail: window.GlassVisualResults
        }));

        log('🏁 GLASS VISUAL REGRESSION TESTS COMPLETE', 'header');
    }

    // Public API
    window.GlassVisualTests = {
        run: runVisualRegressionTests,
        results: () => window.GlassVisualResults,
        config: visualConfig,
        ColorUtils: ColorUtils
    };

    // Auto-initialize if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(runVisualRegressionTests, 1500);
        });
    } else {
        setTimeout(runVisualRegressionTests, 1500);
    }

})();