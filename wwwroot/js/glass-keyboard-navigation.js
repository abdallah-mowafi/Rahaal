/**
 * Glass Keyboard Navigation System
 * Enhanced keyboard accessibility for iOS-style liquid glass components
 * Supports focus management, keyboard interactions, and ARIA enhancements
 */

class GlassKeyboardNavigation {
    constructor(options = {}) {
        this.options = {
            // Selectors for interactive elements
            interactiveSelectors: options.interactiveSelectors || [
                '.glass-interactive',
                '.service-card-glass',
                '.advantage-item',
                '.gallery-card',
                '.comment-card',
                '.action-card'
            ],
            
            // Keyboard event configuration
            activationKeys: options.activationKeys || ['Enter', ' ', 'Space'],
            navigationKeys: options.navigationKeys || ['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
            
            // Focus management
            enableFocusTrap: options.enableFocusTrap !== false,
            enableFocusRestore: options.enableFocusRestore !== false,
            
            // Accessibility features
            enableAriaLive: options.enableAriaLive !== false,
            enableSkipLinks: options.enableSkipLinks !== false,
            
            // Animation and feedback
            enableKeyboardFeedback: options.enableKeyboardFeedback !== false,
            feedbackDuration: options.feedbackDuration || 200,
            
            // Debug mode
            enableDebug: options.enableDebug || false
        };

        this.isKeyboardNavigation = false;
        this.lastFocusedElement = null;
        this.focusStack = [];
        this.ariaLiveRegion = null;
        this.keyboardIndicatorActive = false;
        
        this.init();
    }

    /**
     * Initialize the keyboard navigation system
     */
    init() {
        this.setupKeyboardDetection();
        this.setupInteractiveElements();
        this.setupAriaLiveRegion();
        this.setupSkipLinks();
        this.setupFocusManagement();
        this.setupEventListeners();
        
        if (this.options.enableDebug) {
            console.log('GlassKeyboardNavigation initialized', this.options);
        }
    }

    /**
     * Detect keyboard navigation usage
     */
    setupKeyboardDetection() {
        // Detect keyboard usage
        document.addEventListener('keydown', (e) => {
            if (this.options.navigationKeys.includes(e.key)) {
                this.enableKeyboardNavigation();
            }
        });

        // Detect mouse usage
        document.addEventListener('mousedown', () => {
            this.disableKeyboardNavigation();
        });

        // Detect touch usage
        document.addEventListener('touchstart', () => {
            this.disableKeyboardNavigation();
        });
    }

    /**
     * Enable keyboard navigation mode
     */
    enableKeyboardNavigation() {
        if (!this.isKeyboardNavigation) {
            this.isKeyboardNavigation = true;
            document.body.classList.add('keyboard-navigation-active');
            this.keyboardIndicatorActive = true;
            
            if (this.options.enableDebug) {
                console.log('Keyboard navigation enabled');
            }
        }
    }

    /**
     * Disable keyboard navigation mode
     */
    disableKeyboardNavigation() {
        if (this.isKeyboardNavigation) {
            this.isKeyboardNavigation = false;
            document.body.classList.remove('keyboard-navigation-active');
            this.keyboardIndicatorActive = false;
            
            if (this.options.enableDebug) {
                console.log('Keyboard navigation disabled');
            }
        }
    }

    /**
     * Setup interactive elements with keyboard support
     */
    setupInteractiveElements() {
        this.options.interactiveSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => this.enhanceElement(element));
        });
    }

    /**
     * Enhance an element with keyboard navigation
     */
    enhanceElement(element) {
        if (element.dataset.keyboardEnhanced) return;

        // Make element focusable if not already
        if (!element.hasAttribute('tabindex') && !this.isFocusable(element)) {
            element.setAttribute('tabindex', '0');
        }

        // Add ARIA attributes
        this.addAriaAttributes(element);

        // Add keyboard event listeners
        this.addKeyboardListeners(element);

        // Mark as enhanced
        element.dataset.keyboardEnhanced = 'true';

        if (this.options.enableDebug) {
            console.log('Enhanced element for keyboard navigation:', element);
        }
    }

    /**
     * Check if element is naturally focusable
     */
    isFocusable(element) {
        const focusableElements = [
            'a[href]',
            'button',
            'input',
            'textarea',
            'select',
            '[tabindex]:not([tabindex="-1"])'
        ];
        
        return focusableElements.some(selector => element.matches(selector));
    }

    /**
     * Add ARIA attributes to elements
     */
    addAriaAttributes(element) {
        // Add role if not present
        if (!element.hasAttribute('role')) {
            if (element.classList.contains('service-card-glass') || 
                element.classList.contains('advantage-item') ||
                element.classList.contains('gallery-card') ||
                element.classList.contains('comment-card')) {
                element.setAttribute('role', 'button');
            }
        }

        // Add aria-label if not present
        if (!element.hasAttribute('aria-label') && !element.hasAttribute('aria-labelledby')) {
            const label = this.generateAriaLabel(element);
            if (label) {
                element.setAttribute('aria-label', label);
            }
        }

        // Add aria-describedby for additional context
        const description = this.generateAriaDescription(element);
        if (description) {
            const descId = this.createDescriptionElement(description);
            element.setAttribute('aria-describedby', descId);
        }
    }

    /**
     * Generate ARIA label for element
     */
    generateAriaLabel(element) {
        // Try to find existing text content
        const title = element.querySelector('.service-title, .advantage-content h4, h4, h3, h2');
        if (title) {
            return title.textContent.trim();
        }

        // Check for image alt text
        const img = element.querySelector('img');
        if (img && img.alt) {
            return img.alt;
        }

        // Fallback based on class
        if (element.classList.contains('service-card-glass')) {
            return 'Service card - click to interact';
        } else if (element.classList.contains('advantage-item')) {
            return 'Advantage item - click to interact';
        } else if (element.classList.contains('gallery-card')) {
            return 'Gallery image - click to view';
        } else if (element.classList.contains('comment-card')) {
            return 'Comment card - click to interact';
        }

        return null;
    }

    /**
     * Generate ARIA description for element
     */
    generateAriaDescription(element) {
        const description = element.querySelector('.service-description, .advantage-content p, p');
        if (description) {
            return description.textContent.trim();
        }
        return null;
    }

    /**
     * Create hidden description element
     */
    createDescriptionElement(description) {
        const id = 'desc-' + Math.random().toString(36).substr(2, 9);
        const descElement = document.createElement('div');
        descElement.id = id;
        descElement.className = 'sr-only';
        descElement.textContent = description;
        document.body.appendChild(descElement);
        return id;
    }

    /**
     * Add keyboard event listeners to element
     */
    addKeyboardListeners(element) {
        element.addEventListener('keydown', (e) => {
            this.handleKeyDown(e, element);
        });

        element.addEventListener('keyup', (e) => {
            this.handleKeyUp(e, element);
        });

        element.addEventListener('focus', (e) => {
            this.handleFocus(e, element);
        });

        element.addEventListener('blur', (e) => {
            this.handleBlur(e, element);
        });
    }

    /**
     * Handle keydown events
     */
    handleKeyDown(e, element) {
        if (this.options.activationKeys.includes(e.key)) {
            e.preventDefault();
            this.activateElement(element, e);
        } else if (e.key === 'Escape') {
            this.handleEscape(element, e);
        } else if (this.options.navigationKeys.includes(e.key)) {
            this.handleNavigation(e, element);
        }
    }

    /**
     * Handle keyup events
     */
    handleKeyUp(e, element) {
        if (this.options.activationKeys.includes(e.key)) {
            element.classList.remove('keyboard-active');
        }
    }

    /**
     * Handle focus events
     */
    handleFocus(e, element) {
        this.lastFocusedElement = element;
        
        // Announce focus change to screen readers
        if (this.options.enableAriaLive) {
            const label = element.getAttribute('aria-label') || 'Interactive element';
            this.announceToScreenReader(`Focused: ${label}`);
        }

        // Add focus class for styling
        element.classList.add('keyboard-focused');

        if (this.options.enableDebug) {
            console.log('Element focused:', element);
        }
    }

    /**
     * Handle blur events
     */
    handleBlur(e, element) {
        element.classList.remove('keyboard-focused', 'keyboard-active');
    }

    /**
     * Activate element (simulate click)
     */
    activateElement(element, event) {
        element.classList.add('keyboard-active');
        
        if (this.options.enableKeyboardFeedback) {
            element.classList.add('keyboard-activated');
            setTimeout(() => {
                element.classList.remove('keyboard-activated');
            }, this.options.feedbackDuration);
        }

        // Trigger click event
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window
        });
        element.dispatchEvent(clickEvent);

        // Handle specific element types
        if (element.classList.contains('gallery-image') || element.closest('.gallery-card')) {
            this.handleGalleryActivation(element, event);
        } else if (element.classList.contains('service-card-glass')) {
            this.handleServiceCardActivation(element, event);
        } else if (element.classList.contains('advantage-item')) {
            this.handleAdvantageItemActivation(element, event);
        }

        // Announce activation
        if (this.options.enableAriaLive) {
            const label = element.getAttribute('aria-label') || 'Element';
            this.announceToScreenReader(`Activated: ${label}`);
        }

        if (this.options.enableDebug) {
            console.log('Element activated:', element);
        }
    }

    /**
     * Handle gallery activation
     */
    handleGalleryActivation(element, event) {
        // Gallery images should open lightbox
        const img = element.querySelector('img') || element;
        if (img && img.onclick) {
            img.onclick();
        }
    }

    /**
     * Handle service card activation
     */
    handleServiceCardActivation(element, event) {
        // Service cards might have links or actions
        const link = element.querySelector('a');
        if (link) {
            link.click();
        }
    }

    /**
     * Handle advantage item activation
     */
    handleAdvantageItemActivation(element, event) {
        // Advantage items might expand or show more info
        element.classList.toggle('expanded');
    }

    /**
     * Handle escape key
     */
    handleEscape(element, event) {
        // Close modals or return focus
        const modal = document.querySelector('.modal.show');
        if (modal) {
            const closeButton = modal.querySelector('.btn-close');
            if (closeButton) {
                closeButton.click();
            }
        } else {
            element.blur();
        }
    }

    /**
     * Handle navigation keys
     */
    handleNavigation(event, element) {
        if (event.key === 'Tab') {
            // Let browser handle tab navigation
            return;
        }

        event.preventDefault();
        
        const siblings = this.getSiblingElements(element);
        const currentIndex = siblings.indexOf(element);
        let nextIndex = currentIndex;

        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                nextIndex = (currentIndex + 1) % siblings.length;
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                nextIndex = (currentIndex - 1 + siblings.length) % siblings.length;
                break;
        }

        if (nextIndex !== currentIndex && siblings[nextIndex]) {
            siblings[nextIndex].focus();
        }
    }

    /**
     * Get sibling elements for navigation
     */
    getSiblingElements(element) {
        const container = element.closest('.services-grid, .advantage-list, .gallery-grid, .comments-list') || 
                         element.parentElement;
        
        if (!container) return [element];

        const selector = this.options.interactiveSelectors.join(', ');
        return Array.from(container.querySelectorAll(selector)).filter(el => 
            el.offsetParent !== null && !el.disabled && el.tabIndex !== -1
        );
    }

    /**
     * Setup ARIA live region for announcements
     */
    setupAriaLiveRegion() {
        if (!this.options.enableAriaLive) return;

        this.ariaLiveRegion = document.createElement('div');
        this.ariaLiveRegion.className = 'aria-live-region';
        this.ariaLiveRegion.setAttribute('aria-live', 'polite');
        this.ariaLiveRegion.setAttribute('aria-atomic', 'true');
        document.body.appendChild(this.ariaLiveRegion);
    }

    /**
     * Announce message to screen readers
     */
    announceToScreenReader(message) {
        if (!this.ariaLiveRegion) return;

        this.ariaLiveRegion.textContent = message;
        
        // Clear after announcement
        setTimeout(() => {
            this.ariaLiveRegion.textContent = '';
        }, 1000);
    }

    /**
     * Setup skip links
     */
    setupSkipLinks() {
        // Skip link functionality disabled
        return;
        
        /* DISABLED - Skip to main content link
        if (!this.options.enableSkipLinks) return;

        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        
        skipLink.addEventListener('click', (e) => {
            e.preventDefault();
            const mainContent = document.getElementById('main-content') || 
                              document.querySelector('main') ||
                              document.querySelector('.container').firstElementChild;
            
            if (mainContent) {
                mainContent.focus();
                mainContent.scrollIntoView({ behavior: 'smooth' });
            }
        });

        document.body.insertBefore(skipLink, document.body.firstChild);
        */
    }

    /**
     * Setup focus management
     */
    setupFocusManagement() {
        // Handle modal focus trapping
        document.addEventListener('shown.bs.modal', (e) => {
            if (this.options.enableFocusTrap) {
                this.trapFocus(e.target);
            }
        });

        document.addEventListener('hidden.bs.modal', (e) => {
            if (this.options.enableFocusRestore && this.lastFocusedElement) {
                this.lastFocusedElement.focus();
            }
        });
    }

    /**
     * Trap focus within element
     */
    trapFocus(element) {
        const focusableElements = element.querySelectorAll(
            'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        // Focus first element
        firstElement.focus();

        // Handle tab trapping
        const trapHandler = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        };

        element.addEventListener('keydown', trapHandler);
        
        // Store handler for cleanup
        element._focusTrapHandler = trapHandler;
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        // Handle dynamic content
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        this.scanNewElement(node);
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Handle page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseKeyboardNavigation();
            } else {
                this.resumeKeyboardNavigation();
            }
        });

        // Handle window focus
        window.addEventListener('focus', () => {
            this.resumeKeyboardNavigation();
        });

        window.addEventListener('blur', () => {
            this.pauseKeyboardNavigation();
        });
    }

    /**
     * Scan new element for keyboard enhancement
     */
    scanNewElement(element) {
        this.options.interactiveSelectors.forEach(selector => {
            if (element.matches && element.matches(selector)) {
                this.enhanceElement(element);
            }
            
            const children = element.querySelectorAll && element.querySelectorAll(selector);
            if (children) {
                children.forEach(child => this.enhanceElement(child));
            }
        });
    }

    /**
     * Pause keyboard navigation
     */
    pauseKeyboardNavigation() {
        document.body.classList.add('keyboard-navigation-paused');
    }

    /**
     * Resume keyboard navigation
     */
    resumeKeyboardNavigation() {
        document.body.classList.remove('keyboard-navigation-paused');
    }

    /**
     * Add new interactive element
     */
    addElement(element, options = {}) {
        if (!element) return;

        // Apply options
        Object.keys(options).forEach(key => {
            element.dataset[key] = options[key];
        });

        this.enhanceElement(element);
    }

    /**
     * Remove element from keyboard navigation
     */
    removeElement(element) {
        if (!element) return;

        element.removeAttribute('tabindex');
        element.removeAttribute('role');
        element.removeAttribute('aria-label');
        element.removeAttribute('aria-describedby');
        element.classList.remove('keyboard-focused', 'keyboard-active', 'keyboard-activated');
        delete element.dataset.keyboardEnhanced;

        // Remove focus trap handler if exists
        if (element._focusTrapHandler) {
            element.removeEventListener('keydown', element._focusTrapHandler);
            delete element._focusTrapHandler;
        }
    }

    /**
     * Get current state for debugging
     */
    getState() {
        return {
            isKeyboardNavigation: this.isKeyboardNavigation,
            keyboardIndicatorActive: this.keyboardIndicatorActive,
            lastFocusedElement: this.lastFocusedElement,
            focusStackLength: this.focusStack.length,
            enhancedElements: document.querySelectorAll('[data-keyboard-enhanced]').length
        };
    }

    /**
     * Clean up resources
     */
    destroy() {
        // Remove ARIA live region
        if (this.ariaLiveRegion) {
            this.ariaLiveRegion.remove();
        }

        // Remove skip links
        const skipLinks = document.querySelectorAll('.skip-link');
        skipLinks.forEach(link => link.remove());

        // Clean up enhanced elements
        const enhancedElements = document.querySelectorAll('[data-keyboard-enhanced]');
        enhancedElements.forEach(element => this.removeElement(element));

        // Remove body classes
        document.body.classList.remove('keyboard-navigation-active', 'keyboard-navigation-paused');

        // Clear references
        this.lastFocusedElement = null;
        this.focusStack = [];
        this.ariaLiveRegion = null;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GlassKeyboardNavigation;
}

// Global initialization
window.GlassKeyboardNavigation = GlassKeyboardNavigation;

// Auto-initialize if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.glassKeyboardNavigation) {
            window.glassKeyboardNavigation = new GlassKeyboardNavigation();
        }
    });
} else {
    if (!window.glassKeyboardNavigation) {
        window.glassKeyboardNavigation = new GlassKeyboardNavigation();
    }
}