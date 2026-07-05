/**
 * Accessibility Testing System
 * Comprehensive testing for screen readers, keyboard navigation, and motion sensitivity
 * Validates WCAG 2.1 AA compliance for animations and interactive elements
 */

class AccessibilityTester {
    constructor() {
        this.testResults = new Map();
        this.screenReaderSupport = this.detectScreenReaderSupport();
        this.keyboardNavigation = this.setupKeyboardTesting();
        this.motionPreferences = this.detectMotionPreferences();
        this.colorContrastResults = new Map();
        this.focusManagement = new Map();
        
        this.init();
    }

    init() {
        console.log('Accessibility Tester initialized');
        this.setupAccessibilityObservers();
        this.createAccessibilityTestInterface();
        this.runInitialAccessibilityChecks();
    }

    /**
     * Detect screen reader support and presence
     */
    detectScreenReaderSupport() {
        const support = {
            speechSynthesis: 'speechSynthesis' in window,
            ariaSupport: this.testAriaSupport(),
            screenReaderDetected: this.detectScreenReader(),
            voiceOverActive: this.detectVoiceOver(),
            nvdaActive: this.detectNVDA(),
            jawsActive: this.detectJAWS()
        };

        return support;
    }

    /**
     * Test ARIA support
     */
    testAriaSupport() {
        const testElement = document.createElement('div');
        testElement.setAttribute('aria-label', 'test');
        testElement.setAttribute('role', 'button');
        
        return testElement.getAttribute('aria-label') === 'test' && 
               testElement.getAttribute('role') === 'button';
    }

    /**
     * Detect screen reader presence
     */
    detectScreenReader() {
        // Check for common screen reader indicators
        const indicators = [
            navigator.userAgent.includes('NVDA'),
            navigator.userAgent.includes('JAWS'),
            window.speechSynthesis && window.speechSynthesis.getVoices().length > 0,
            'ontouchstart' in window && window.navigator.maxTouchPoints === 0 // Possible screen reader
        ];

        return indicators.some(indicator => indicator);
    }

    /**
     * Detect VoiceOver (macOS/iOS)
     */
    detectVoiceOver() {
        return /Mac|iPhone|iPad/.test(navigator.platform) && 
               window.speechSynthesis && 
               window.speechSynthesis.getVoices().some(voice => voice.name.includes('Alex'));
    }

    /**
     * Detect NVDA (Windows)
     */
    detectNVDA() {
        return navigator.userAgent.includes('NVDA') || 
               (window.navigator.platform.includes('Win') && this.screenReaderSupport.screenReaderDetected);
    }

    /**
     * Detect JAWS (Windows)
     */
    detectJAWS() {
        return navigator.userAgent.includes('JAWS');
    }

    /**
     * Detect motion preferences
     */
    detectMotionPreferences() {
        const preferences = {
            prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            prefersReducedTransparency: window.matchMedia('(prefers-reduced-transparency: reduce)').matches,
            prefersHighContrast: window.matchMedia('(prefers-contrast: high)').matches,
            prefersColorScheme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        };

        // Listen for changes
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            preferences.prefersReducedMotion = e.matches;
            this.handleMotionPreferenceChange(e.matches);
        });

        return preferences;
    }

    /**
     * Handle motion preference changes
     */
    handleMotionPreferenceChange(reducedMotion) {
        console.log(`Motion preference changed: ${reducedMotion ? 'reduced' : 'normal'}`);
        
        if (reducedMotion) {
            this.applyReducedMotionMode();
        } else {
            this.removeReducedMotionMode();
        }
    }

    /**
     * Apply reduced motion mode
     */
    applyReducedMotionMode() {
        document.body.classList.add('reduced-motion-active');
        
        this.addAccessibilityCSS(`
            .reduced-motion-active *,
            .reduced-motion-active *::before,
            .reduced-motion-active *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
            }
            
            .reduced-motion-active .particle-canvas,
            .reduced-motion-active .geometric-pattern,
            .reduced-motion-active .glow-effect {
                display: none !important;
            }
            
            .reduced-motion-active .service-card {
                opacity: 1 !important;
                transform: none !important;
            }
            
            .reduced-motion-active .hero-floating-elements {
                display: none !important;
            }
        `);
    }

    /**
     * Remove reduced motion mode
     */
    removeReducedMotionMode() {
        document.body.classList.remove('reduced-motion-active');
        
        // Remove reduced motion styles
        const reducedMotionStyles = document.querySelectorAll('style[data-reduced-motion]');
        reducedMotionStyles.forEach(style => style.remove());
    }

    /**
     * Setup keyboard navigation testing
     */
    setupKeyboardTesting() {
        const keyboardTest = {
            tabOrder: [],
            focusableElements: [],
            trapFocus: false,
            skipLinks: []
        };

        // Find all focusable elements
        keyboardTest.focusableElements = this.getFocusableElements();
        
        // Test tab order
        this.testTabOrder(keyboardTest);
        
        // Setup keyboard event listeners
        this.setupKeyboardEventListeners();

        return keyboardTest;
    }

    /**
     * Get all focusable elements
     */
    getFocusableElements() {
        const focusableSelectors = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])',
            '[contenteditable="true"]'
        ];

        return Array.from(document.querySelectorAll(focusableSelectors.join(', ')))
            .filter(element => {
                return element.offsetWidth > 0 && 
                       element.offsetHeight > 0 && 
                       !element.hidden &&
                       window.getComputedStyle(element).visibility !== 'hidden';
            });
    }

    /**
     * Test tab order
     */
    testTabOrder(keyboardTest) {
        const focusableElements = keyboardTest.focusableElements;
        
        focusableElements.forEach((element, index) => {
            const tabIndex = element.tabIndex;
            const computedTabIndex = tabIndex >= 0 ? tabIndex : 0;
            
            keyboardTest.tabOrder.push({
                element: element,
                tabIndex: computedTabIndex,
                order: index,
                tagName: element.tagName,
                id: element.id,
                className: element.className
            });
        });

        // Sort by tab index
        keyboardTest.tabOrder.sort((a, b) => {
            if (a.tabIndex === b.tabIndex) {
                return a.order - b.order;
            }
            return a.tabIndex - b.tabIndex;
        });
    }

    /**
     * Setup keyboard event listeners
     */
    setupKeyboardEventListeners() {
        document.addEventListener('keydown', (event) => {
            this.handleKeyboardNavigation(event);
        });

        // Track focus changes
        document.addEventListener('focusin', (event) => {
            this.trackFocusChange(event.target);
        });

        document.addEventListener('focusout', (event) => {
            this.trackFocusLoss(event.target);
        });
    }

    /**
     * Handle keyboard navigation
     */
    handleKeyboardNavigation(event) {
        const { key, target, shiftKey, ctrlKey, altKey } = event;
        
        // Track keyboard usage
        this.focusManagement.set('lastKeyPress', {
            key: key,
            target: target.tagName,
            timestamp: Date.now(),
            modifiers: { shift: shiftKey, ctrl: ctrlKey, alt: altKey }
        });

        // Test specific key combinations
        switch (key) {
            case 'Tab':
                this.testTabNavigation(event);
                break;
            case 'Enter':
            case ' ':
                this.testActivation(event);
                break;
            case 'Escape':
                this.testEscapeHandling(event);
                break;
            case 'ArrowUp':
            case 'ArrowDown':
            case 'ArrowLeft':
            case 'ArrowRight':
                this.testArrowNavigation(event);
                break;
        }
    }

    /**
     * Test tab navigation
     */
    testTabNavigation(event) {
        const currentElement = event.target;
        const focusableElements = this.getFocusableElements();
        const currentIndex = focusableElements.indexOf(currentElement);
        
        if (currentIndex === -1) {
            console.warn('Current element not in focusable elements list');
            return;
        }

        // Check if tab navigation is working correctly
        const expectedNext = event.shiftKey ? 
            focusableElements[currentIndex - 1] : 
            focusableElements[currentIndex + 1];

        if (expectedNext) {
            setTimeout(() => {
                if (document.activeElement !== expectedNext) {
                    console.warn('Tab navigation may not be working correctly');
                }
            }, 10);
        }
    }

    /**
     * Test activation (Enter/Space)
     */
    testActivation(event) {
        const element = event.target;
        const role = element.getAttribute('role');
        const tagName = element.tagName.toLowerCase();
        
        // Check if element should be activatable
        const activatableElements = ['button', 'a', 'input'];
        const activatableRoles = ['button', 'link', 'menuitem', 'tab'];
        
        const isActivatable = activatableElements.includes(tagName) || 
                             activatableRoles.includes(role);
        
        if (isActivatable) {
            console.log('Activation test passed for:', element);
        } else {
            console.warn('Non-activatable element received activation key:', element);
        }
    }

    /**
     * Test escape handling
     */
    testEscapeHandling(event) {
        // Check if escape key closes modals, menus, etc.
        const modals = document.querySelectorAll('[role="dialog"], .modal, .popup');
        const menus = document.querySelectorAll('[role="menu"], .dropdown-menu');
        
        if (modals.length > 0 || menus.length > 0) {
            console.log('Escape key pressed with modal/menu present');
        }
    }

    /**
     * Test arrow navigation
     */
    testArrowNavigation(event) {
        const element = event.target;
        const role = element.getAttribute('role');
        
        // Check if element supports arrow navigation
        const arrowNavigableRoles = ['menu', 'menubar', 'tablist', 'listbox', 'grid'];
        
        if (arrowNavigableRoles.includes(role)) {
            console.log('Arrow navigation test for role:', role);
        }
    }

    /**
     * Track focus changes
     */
    trackFocusChange(element) {
        this.focusManagement.set('currentFocus', {
            element: element,
            tagName: element.tagName,
            id: element.id,
            className: element.className,
            ariaLabel: element.getAttribute('aria-label'),
            timestamp: Date.now()
        });
    }

    /**
     * Track focus loss
     */
    trackFocusLoss(element) {
        this.focusManagement.set('lastFocus', {
            element: element,
            tagName: element.tagName,
            id: element.id,
            timestamp: Date.now()
        });
    }

    /**
     * Setup accessibility observers
     */
    setupAccessibilityObservers() {
        // Observe DOM changes for new focusable elements
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    this.updateFocusableElements();
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    /**
     * Update focusable elements list
     */
    updateFocusableElements() {
        this.keyboardNavigation.focusableElements = this.getFocusableElements();
        this.testTabOrder(this.keyboardNavigation);
    }

    /**
     * Test color contrast
     */
    async testColorContrast() {
        const elementsToTest = document.querySelectorAll('button, a, .service-title, .hero-headline, p');
        
        for (const element of elementsToTest) {
            const styles = window.getComputedStyle(element);
            const color = styles.color;
            const backgroundColor = styles.backgroundColor;
            
            const contrast = this.calculateContrastRatio(color, backgroundColor);
            
            this.colorContrastResults.set(element, {
                color: color,
                backgroundColor: backgroundColor,
                contrast: contrast,
                passes: contrast >= 4.5, // WCAG AA standard
                passesAAA: contrast >= 7.0 // WCAG AAA standard
            });
        }
    }

    /**
     * Calculate contrast ratio between two colors
     */
    calculateContrastRatio(color1, color2) {
        const rgb1 = this.parseColor(color1);
        const rgb2 = this.parseColor(color2);
        
        if (!rgb1 || !rgb2) return 1; // Default to failing ratio
        
        const l1 = this.getRelativeLuminance(rgb1);
        const l2 = this.getRelativeLuminance(rgb2);
        
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        
        return (lighter + 0.05) / (darker + 0.05);
    }

    /**
     * Parse color string to RGB values
     */
    parseColor(colorString) {
        const div = document.createElement('div');
        div.style.color = colorString;
        document.body.appendChild(div);
        
        const computedColor = window.getComputedStyle(div).color;
        document.body.removeChild(div);
        
        const match = computedColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (match) {
            return {
                r: parseInt(match[1]),
                g: parseInt(match[2]),
                b: parseInt(match[3])
            };
        }
        
        return null;
    }

    /**
     * Get relative luminance of RGB color
     */
    getRelativeLuminance(rgb) {
        const { r, g, b } = rgb;
        
        const rsRGB = r / 255;
        const gsRGB = g / 255;
        const bsRGB = b / 255;
        
        const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
        const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
        const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);
        
        return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
    }

    /**
     * Test ARIA implementation
     */
    testAriaImplementation() {
        const ariaTests = new Map();
        
        // Test ARIA labels
        const elementsWithAriaLabel = document.querySelectorAll('[aria-label]');
        elementsWithAriaLabel.forEach(element => {
            const label = element.getAttribute('aria-label');
            ariaTests.set(`aria-label-${element.tagName}`, {
                element: element,
                hasLabel: !!label,
                labelLength: label ? label.length : 0,
                passes: !!label && label.length > 0
            });
        });
        
        // Test ARIA roles
        const elementsWithRole = document.querySelectorAll('[role]');
        elementsWithRole.forEach(element => {
            const role = element.getAttribute('role');
            const validRoles = ['button', 'link', 'menu', 'menuitem', 'tab', 'tabpanel', 'dialog', 'alert'];
            
            ariaTests.set(`aria-role-${element.tagName}`, {
                element: element,
                role: role,
                isValidRole: validRoles.includes(role),
                passes: validRoles.includes(role)
            });
        });
        
        // Test ARIA describedby
        const elementsWithDescribedBy = document.querySelectorAll('[aria-describedby]');
        elementsWithDescribedBy.forEach(element => {
            const describedBy = element.getAttribute('aria-describedby');
            const referencedElement = document.getElementById(describedBy);
            
            ariaTests.set(`aria-describedby-${element.tagName}`, {
                element: element,
                describedBy: describedBy,
                referencedElementExists: !!referencedElement,
                passes: !!referencedElement
            });
        });
        
        return ariaTests;
    }

    /**
     * Create accessibility test interface
     */
    createAccessibilityTestInterface() {
        // Only create in development environment
        if (window.location.hostname === 'localhost' || window.location.search.includes('debug=true')) {
            this.createAccessibilityPanel();
        }
    }

    /**
     * Create accessibility test panel
     */
    createAccessibilityPanel() {
        const panel = document.createElement('div');
        panel.id = 'accessibility-test-panel';
        panel.style.cssText = `
            position: fixed;
            top: 50%;
            left: 10px;
            transform: translateY(-50%);
            width: 300px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 15px;
            border-radius: 8px;
            font-family: monospace;
            font-size: 12px;
            z-index: 10000;
            display: none;
            max-height: 80vh;
            overflow-y: auto;
        `;

        panel.innerHTML = `
            <h3>Accessibility Tester</h3>
            <div id="accessibility-status">
                <div>Screen Reader: <span id="screen-reader-status">--</span></div>
                <div>Reduced Motion: <span id="reduced-motion-status">--</span></div>
                <div>Keyboard Nav: <span id="keyboard-nav-status">--</span></div>
            </div>
            <div style="margin-top: 10px;">
                <button id="test-keyboard-nav">Test Keyboard Nav</button>
                <button id="test-color-contrast">Test Color Contrast</button>
                <button id="test-aria">Test ARIA</button>
                <button id="test-screen-reader">Test Screen Reader</button>
            </div>
            <div id="accessibility-results" style="margin-top: 10px; font-size: 10px; max-height: 200px; overflow-y: auto;"></div>
        `;

        document.body.appendChild(panel);

        // Setup event listeners
        document.getElementById('test-keyboard-nav').addEventListener('click', () => this.runKeyboardNavigationTest());
        document.getElementById('test-color-contrast').addEventListener('click', () => this.runColorContrastTest());
        document.getElementById('test-aria').addEventListener('click', () => this.runAriaTest());
        document.getElementById('test-screen-reader').addEventListener('click', () => this.runScreenReaderTest());

        // Toggle panel with Ctrl+Shift+A
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'A') {
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
        });

        this.accessibilityPanel = panel;
        this.updateAccessibilityStatus();
    }

    /**
     * Update accessibility status display
     */
    updateAccessibilityStatus() {
        if (!this.accessibilityPanel) return;

        const screenReaderStatus = document.getElementById('screen-reader-status');
        const reducedMotionStatus = document.getElementById('reduced-motion-status');
        const keyboardNavStatus = document.getElementById('keyboard-nav-status');

        if (screenReaderStatus) {
            screenReaderStatus.textContent = this.screenReaderSupport.screenReaderDetected ? 'Detected' : 'Not Detected';
            screenReaderStatus.style.color = this.screenReaderSupport.screenReaderDetected ? '#44ff44' : '#ffaa44';
        }

        if (reducedMotionStatus) {
            reducedMotionStatus.textContent = this.motionPreferences.prefersReducedMotion ? 'Active' : 'Inactive';
            reducedMotionStatus.style.color = this.motionPreferences.prefersReducedMotion ? '#44ff44' : '#ffaa44';
        }

        if (keyboardNavStatus) {
            const focusableCount = this.keyboardNavigation.focusableElements.length;
            keyboardNavStatus.textContent = `${focusableCount} elements`;
            keyboardNavStatus.style.color = focusableCount > 0 ? '#44ff44' : '#ff4444';
        }
    }

    /**
     * Run initial accessibility checks
     */
    runInitialAccessibilityChecks() {
        // Check for common accessibility issues
        this.checkForAccessibilityIssues();
        
        // Test color contrast
        this.testColorContrast();
        
        // Test ARIA implementation
        this.testAriaImplementation();
    }

    /**
     * Check for common accessibility issues
     */
    checkForAccessibilityIssues() {
        const issues = [];
        
        // Check for images without alt text
        const imagesWithoutAlt = document.querySelectorAll('img:not([alt])');
        if (imagesWithoutAlt.length > 0) {
            issues.push(`${imagesWithoutAlt.length} images without alt text`);
        }
        
        // Check for buttons without accessible names
        const buttonsWithoutNames = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
        const buttonsWithoutText = Array.from(buttonsWithoutNames).filter(btn => !btn.textContent.trim());
        if (buttonsWithoutText.length > 0) {
            issues.push(`${buttonsWithoutText.length} buttons without accessible names`);
        }
        
        // Check for form inputs without labels
        const inputsWithoutLabels = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
        const inputsWithoutAssociatedLabels = Array.from(inputsWithoutLabels).filter(input => {
            const id = input.id;
            return !id || !document.querySelector(`label[for="${id}"]`);
        });
        if (inputsWithoutAssociatedLabels.length > 0) {
            issues.push(`${inputsWithoutAssociatedLabels.length} form inputs without labels`);
        }
        
        this.testResults.set('common-issues', issues);
        
        if (issues.length > 0) {
            console.warn('Accessibility issues found:', issues);
        }
    }

    /**
     * Run keyboard navigation test
     */
    async runKeyboardNavigationTest() {
        const results = document.getElementById('accessibility-results');
        results.innerHTML = 'Running keyboard navigation test...';
        
        const focusableElements = this.getFocusableElements();
        const testResults = {
            totalFocusable: focusableElements.length,
            tabOrderIssues: [],
            missingFocusIndicators: [],
            trapFocusIssues: []
        };
        
        // Test each focusable element
        for (let i = 0; i < Math.min(focusableElements.length, 10); i++) {
            const element = focusableElements[i];
            
            // Focus the element
            element.focus();
            await this.sleep(100);
            
            // Check if element is actually focused
            if (document.activeElement !== element) {
                testResults.tabOrderIssues.push(`Element ${i} cannot receive focus: ${element.tagName}`);
            }
            
            // Check for visible focus indicator
            const styles = window.getComputedStyle(element);
            const hasOutline = styles.outline !== 'none' && styles.outline !== '0px';
            const hasBoxShadow = styles.boxShadow !== 'none';
            const hasBorder = styles.borderWidth !== '0px';
            
            if (!hasOutline && !hasBoxShadow && !hasBorder) {
                testResults.missingFocusIndicators.push(`Element ${i} has no focus indicator: ${element.tagName}`);
            }
        }
        
        results.innerHTML = `
            <strong>Keyboard Navigation Test Results:</strong><br>
            Total Focusable: ${testResults.totalFocusable}<br>
            Tab Order Issues: ${testResults.tabOrderIssues.length}<br>
            Missing Focus Indicators: ${testResults.missingFocusIndicators.length}<br>
            ${testResults.tabOrderIssues.length > 0 ? '<br>Issues:<br>' + testResults.tabOrderIssues.join('<br>') : ''}
        `;
        
        this.testResults.set('keyboard-navigation', testResults);
    }

    /**
     * Run color contrast test
     */
    async runColorContrastTest() {
        const results = document.getElementById('accessibility-results');
        results.innerHTML = 'Running color contrast test...';
        
        await this.testColorContrast();
        
        const contrastResults = Array.from(this.colorContrastResults.values());
        const passing = contrastResults.filter(result => result.passes).length;
        const failing = contrastResults.filter(result => !result.passes).length;
        
        results.innerHTML = `
            <strong>Color Contrast Test Results:</strong><br>
            Total Elements: ${contrastResults.length}<br>
            Passing WCAG AA: ${passing}<br>
            Failing WCAG AA: ${failing}<br>
            ${failing > 0 ? '<br>Some elements may have insufficient contrast' : ''}
        `;
        
        this.testResults.set('color-contrast', {
            total: contrastResults.length,
            passing: passing,
            failing: failing,
            results: contrastResults
        });
    }

    /**
     * Run ARIA test
     */
    async runAriaTest() {
        const results = document.getElementById('accessibility-results');
        results.innerHTML = 'Running ARIA test...';
        
        const ariaResults = this.testAriaImplementation();
        const ariaArray = Array.from(ariaResults.values());
        const passing = ariaArray.filter(result => result.passes).length;
        const failing = ariaArray.filter(result => !result.passes).length;
        
        results.innerHTML = `
            <strong>ARIA Test Results:</strong><br>
            Total ARIA Elements: ${ariaArray.length}<br>
            Passing: ${passing}<br>
            Failing: ${failing}<br>
            ${failing > 0 ? '<br>Some ARIA implementations may be incorrect' : ''}
        `;
        
        this.testResults.set('aria', {
            total: ariaArray.length,
            passing: passing,
            failing: failing,
            results: ariaArray
        });
    }

    /**
     * Run screen reader test
     */
    async runScreenReaderTest() {
        const results = document.getElementById('accessibility-results');
        results.innerHTML = 'Running screen reader test...';
        
        const testResults = {
            speechSynthesisSupported: this.screenReaderSupport.speechSynthesis,
            ariaSupported: this.screenReaderSupport.ariaSupport,
            screenReaderDetected: this.screenReaderSupport.screenReaderDetected,
            voiceOverActive: this.screenReaderSupport.voiceOverActive,
            announcements: []
        };
        
        // Test speech synthesis if available
        if (this.screenReaderSupport.speechSynthesis) {
            try {
                const utterance = new SpeechSynthesisUtterance('Accessibility test announcement');
                utterance.volume = 0.1; // Very quiet
                utterance.rate = 2; // Fast
                speechSynthesis.speak(utterance);
                testResults.announcements.push('Speech synthesis test completed');
            } catch (error) {
                testResults.announcements.push('Speech synthesis test failed');
            }
        }
        
        results.innerHTML = `
            <strong>Screen Reader Test Results:</strong><br>
            Speech Synthesis: ${testResults.speechSynthesisSupported ? 'Supported' : 'Not Supported'}<br>
            ARIA Support: ${testResults.ariaSupported ? 'Supported' : 'Not Supported'}<br>
            Screen Reader Detected: ${testResults.screenReaderDetected ? 'Yes' : 'No'}<br>
            VoiceOver Active: ${testResults.voiceOverActive ? 'Yes' : 'No'}<br>
        `;
        
        this.testResults.set('screen-reader', testResults);
    }

    /**
     * Add accessibility-specific CSS
     */
    addAccessibilityCSS(css) {
        const style = document.createElement('style');
        style.setAttribute('data-reduced-motion', 'true');
        style.textContent = css;
        document.head.appendChild(style);
    }

    /**
     * Get accessibility test report
     */
    getAccessibilityReport() {
        return {
            screenReaderSupport: this.screenReaderSupport,
            motionPreferences: this.motionPreferences,
            keyboardNavigation: this.keyboardNavigation,
            colorContrastResults: Object.fromEntries(this.colorContrastResults),
            focusManagement: Object.fromEntries(this.focusManagement),
            testResults: Object.fromEntries(this.testResults),
            recommendations: this.generateAccessibilityRecommendations()
        };
    }

    /**
     * Generate accessibility recommendations
     */
    generateAccessibilityRecommendations() {
        const recommendations = [];
        
        if (this.motionPreferences.prefersReducedMotion) {
            recommendations.push('User prefers reduced motion - ensure all animations can be disabled');
        }
        
        const commonIssues = this.testResults.get('common-issues') || [];
        if (commonIssues.length > 0) {
            recommendations.push('Address common accessibility issues: ' + commonIssues.join(', '));
        }
        
        const colorContrastTest = this.testResults.get('color-contrast');
        if (colorContrastTest && colorContrastTest.failing > 0) {
            recommendations.push('Improve color contrast for better readability');
        }
        
        const keyboardTest = this.testResults.get('keyboard-navigation');
        if (keyboardTest && keyboardTest.missingFocusIndicators.length > 0) {
            recommendations.push('Add visible focus indicators to all interactive elements');
        }
        
        if (!this.screenReaderSupport.ariaSupport) {
            recommendations.push('Implement proper ARIA labels and roles for screen reader support');
        }
        
        return recommendations;
    }

    /**
     * Sleep utility
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize accessibility tester
let accessibilityTester;

document.addEventListener('DOMContentLoaded', () => {
    accessibilityTester = new AccessibilityTester();
    
    // Expose to global scope for debugging
    window.accessibilityTester = accessibilityTester;
    
    // Expose report function
    window.getAccessibilityReport = () => {
        return accessibilityTester.getAccessibilityReport();
    };
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityTester;
}