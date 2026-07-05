/**
 * Interactive Animation System for Buttons and Forms
 * Professional animated design with red, crimson, black, and white color scheme
 * Includes ripple effects, form animations, and loading states
 */

class InteractiveAnimationSystem {
    constructor() {
        this.rippleEffects = new RippleEffectManager();
        this.formAnimations = new FormAnimationManager();
        this.buttonAnimations = new ButtonAnimationManager();
        this.loadingAnimations = new LoadingAnimationManager();
        
        this.init();
    }

    init() {
        // Initialize all animation systems
        this.rippleEffects.init();
        this.formAnimations.init();
        this.buttonAnimations.init();
        this.loadingAnimations.init();
        
        // Setup accessibility support
        this.setupAccessibilitySupport();
        
        console.log('Interactive Animation System initialized');
    }

    setupAccessibilitySupport() {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            document.body.classList.add('reduced-motion');
        }
        
        // Listen for changes in motion preference
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                document.body.classList.add('reduced-motion');
            } else {
                document.body.classList.remove('reduced-motion');
            }
        });
    }
}

/**
 * Ripple Effect Manager
 * Creates ripple effects on button clicks for visual feedback
 */
class RippleEffectManager {
    constructor() {
        this.rippleElements = [];
    }

    init() {
        // Add ripple effect to all buttons with ripple-container class
        document.addEventListener('click', (e) => {
            const button = e.target.closest('.btn-interactive, .ripple-container');
            if (button && !document.body.classList.contains('reduced-motion')) {
                this.createRipple(e, button);
            }
        });
    }

    createRipple(event, element) {
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        // Create ripple element
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        ripple.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
        `;

        // Add ripple to button
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);

        // Remove ripple after animation
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }
}

/**
 * Form Animation Manager
 * Handles form input focus animations and validation states
 */
class FormAnimationManager {
    constructor() {
        this.formInputs = [];
    }

    init() {
        this.setupFormInputs();
        this.setupValidationAnimations();
    }

    setupFormInputs() {
        const inputs = document.querySelectorAll('.form-input-animated input, .form-input-animated textarea');
        
        inputs.forEach(input => {
            this.setupInputAnimation(input);
        });
    }

    setupInputAnimation(input) {
        const container = input.closest('.form-input-animated');
        if (!container) return;

        // Handle focus and blur events
        input.addEventListener('focus', () => {
            container.classList.add('focused');
            this.animateInputFocus(input);
        });

        input.addEventListener('blur', () => {
            container.classList.remove('focused');
            this.animateInputBlur(input);
        });

        // Handle input changes for label animation
        input.addEventListener('input', () => {
            this.updateLabelPosition(input);
        });

        // Initial label position check
        this.updateLabelPosition(input);
    }

    animateInputFocus(input) {
        if (document.body.classList.contains('reduced-motion')) return;

        // Add focus glow effect
        input.style.transform = 'translateY(-2px)';
        input.style.boxShadow = '0 0 0 3px rgba(220, 20, 60, 0.1), 0 5px 20px rgba(220, 20, 60, 0.15)';
    }

    animateInputBlur(input) {
        if (document.body.classList.contains('reduced-motion')) return;

        // Remove focus effects
        input.style.transform = '';
        input.style.boxShadow = '';
    }

    updateLabelPosition(input) {
        const label = input.nextElementSibling;
        if (!label || !label.classList.contains('form-label')) return;

        if (input.value.trim() !== '' || input === document.activeElement) {
            label.classList.add('active');
        } else {
            label.classList.remove('active');
        }
    }

    setupValidationAnimations() {
        // Add validation state animations
        document.addEventListener('input', (e) => {
            if (e.target.matches('.form-input-animated input, .form-input-animated textarea')) {
                this.validateInput(e.target);
            }
        });
    }

    validateInput(input) {
        const container = input.closest('.form-input-animated');
        if (!container) return;

        // Remove existing validation classes
        container.classList.remove('success', 'error');

        // Basic validation (can be extended)
        if (input.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (input.value && emailRegex.test(input.value)) {
                container.classList.add('success');
            } else if (input.value) {
                container.classList.add('error');
            }
        } else if (input.required) {
            if (input.value.trim()) {
                container.classList.add('success');
            } else if (input.value === '' && input !== document.activeElement) {
                container.classList.add('error');
            }
        }
    }
}/**

 * Button Animation Manager
 * Handles button hover effects and state changes
 */
class ButtonAnimationManager {
    constructor() {
        this.buttons = [];
    }

    init() {
        this.setupButtonAnimations();
        this.setupButtonStates();
    }

    setupButtonAnimations() {
        const buttons = document.querySelectorAll('.btn-interactive');
        
        buttons.forEach(button => {
            this.setupButtonHoverEffects(button);
        });
    }

    setupButtonHoverEffects(button) {
        if (document.body.classList.contains('reduced-motion')) return;

        // Enhanced hover effects
        button.addEventListener('mouseenter', () => {
            this.animateButtonHover(button, true);
        });

        button.addEventListener('mouseleave', () => {
            this.animateButtonHover(button, false);
        });

        // Active state animation
        button.addEventListener('mousedown', () => {
            this.animateButtonActive(button, true);
        });

        button.addEventListener('mouseup', () => {
            this.animateButtonActive(button, false);
        });
    }

    animateButtonHover(button, isHovering) {
        if (document.body.classList.contains('reduced-motion')) return;

        if (isHovering) {
            button.style.transform = 'translateY(-3px) scale(1.02)';
            button.style.boxShadow = '0 15px 35px rgba(220, 20, 60, 0.4), 0 0 20px rgba(220, 20, 60, 0.3)';
        } else {
            button.style.transform = '';
            button.style.boxShadow = '';
        }
    }

    animateButtonActive(button, isActive) {
        if (document.body.classList.contains('reduced-motion')) return;

        if (isActive) {
            button.style.transform = 'translateY(-1px) scale(0.98)';
        } else {
            // Return to hover state if still hovering
            setTimeout(() => {
                if (button.matches(':hover')) {
                    button.style.transform = 'translateY(-3px) scale(1.02)';
                } else {
                    button.style.transform = '';
                }
            }, 100);
        }
    }

    setupButtonStates() {
        // Handle button loading states
        document.addEventListener('click', (e) => {
            const button = e.target.closest('.btn-interactive[data-loading]');
            if (button) {
                this.setButtonLoading(button, true);
                
                // Simulate loading (remove in real implementation)
                setTimeout(() => {
                    this.setButtonLoading(button, false);
                }, 2000);
            }
        });
    }

    setButtonLoading(button, isLoading) {
        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
            button.setAttribute('aria-busy', 'true');
        } else {
            button.classList.remove('loading');
            button.disabled = false;
            button.removeAttribute('aria-busy');
        }
    }
}

/**
 * Loading Animation Manager
 * Handles form submission loading states and progress indicators
 */
class LoadingAnimationManager {
    constructor() {
        this.loadingOverlays = new Map();
    }

    init() {
        this.setupFormLoadingStates();
        this.setupProgressBars();
    }

    setupFormLoadingStates() {
        // Handle form submissions
        document.addEventListener('submit', (e) => {
            const form = e.target;
            if (form.classList.contains('form-animated')) {
                this.showFormLoading(form);
                
                // Prevent actual submission for demo
                e.preventDefault();
                
                // Simulate form processing
                setTimeout(() => {
                    this.hideFormLoading(form);
                }, 3000);
            }
        });
    }

    showFormLoading(form) {
        // Create loading overlay
        const overlay = document.createElement('div');
        overlay.className = 'form-loading-overlay active';
        overlay.innerHTML = `
            <div class="loading-spinner"></div>
        `;

        // Position overlay
        form.style.position = 'relative';
        form.appendChild(overlay);
        
        // Store overlay reference
        this.loadingOverlays.set(form, overlay);

        // Disable form inputs
        const inputs = form.querySelectorAll('input, textarea, button, select');
        inputs.forEach(input => {
            input.disabled = true;
        });
    }

    hideFormLoading(form) {
        const overlay = this.loadingOverlays.get(form);
        if (overlay) {
            overlay.classList.remove('active');
            
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
                this.loadingOverlays.delete(form);
            }, 300);
        }

        // Re-enable form inputs
        const inputs = form.querySelectorAll('input, textarea, button, select');
        inputs.forEach(input => {
            input.disabled = false;
        });
    }

    setupProgressBars() {
        // Handle progress bar animations
        const progressBars = document.querySelectorAll('.progress-bar-animated');
        
        progressBars.forEach(progressBar => {
            this.setupProgressBarAnimation(progressBar);
        });
    }

    setupProgressBarAnimation(progressBar) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateProgressBar(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(progressBar);
    }

    animateProgressBar(progressBar) {
        if (document.body.classList.contains('reduced-motion')) {
            // Instantly show completed progress for reduced motion
            const fill = progressBar.querySelector('.progress-fill');
            if (fill) {
                fill.style.transform = 'translateX(0%)';
            }
            return;
        }

        progressBar.classList.add('active');
        
        // Animate progress fill
        const fill = progressBar.querySelector('.progress-fill');
        if (fill) {
            setTimeout(() => {
                fill.style.transform = 'translateX(0%)';
            }, 100);
        }
    }

    // Public method to manually trigger progress
    setProgress(progressBar, percentage) {
        const fill = progressBar.querySelector('.progress-fill');
        if (fill) {
            const translateX = -100 + percentage;
            fill.style.transform = `translateX(${translateX}%)`;
        }
    }
}

/**
 * Utility Functions for Interactive Animations
 */
class InteractiveAnimationUtils {
    static createRipple(element, event) {
        const rippleManager = new RippleEffectManager();
        rippleManager.createRipple(event, element);
    }

    static setButtonLoading(button, isLoading) {
        const buttonManager = new ButtonAnimationManager();
        buttonManager.setButtonLoading(button, isLoading);
    }

    static showFormLoading(form) {
        const loadingManager = new LoadingAnimationManager();
        loadingManager.showFormLoading(form);
    }

    static hideFormLoading(form) {
        const loadingManager = new LoadingAnimationManager();
        loadingManager.hideFormLoading(form);
    }

    static animateProgressBar(progressBar) {
        const loadingManager = new LoadingAnimationManager();
        loadingManager.animateProgressBar(progressBar);
    }
}

// Initialize the interactive animation system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Check if reduced motion is preferred
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (!prefersReducedMotion) {
        window.interactiveAnimationSystem = new InteractiveAnimationSystem();
    } else {
        console.log('Interactive animations disabled due to reduced motion preference');
        document.body.classList.add('reduced-motion');
    }
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        InteractiveAnimationSystem,
        RippleEffectManager,
        FormAnimationManager,
        ButtonAnimationManager,
        LoadingAnimationManager,
        InteractiveAnimationUtils
    };
}