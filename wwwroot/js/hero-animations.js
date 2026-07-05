/**
 * Hero Section Animation Manager
 * Handles dynamic typography effects, typewriter animations, and interactive elements
 * Part of the About Page Animated Professional Design system
 */

class HeroAnimationManager {
    constructor() {
        this.typewriterElements = [];
        this.animationObserver = null;
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.init();
    }

    init() {
        this.setupIntersectionObserver();
        this.initializeTypewriterEffects();
        this.setupResponsiveAnimations();
        this.handleReducedMotion();
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.startAnimations());
        } else {
            this.startAnimations();
        }
    }

    setupIntersectionObserver() {
        if (!('IntersectionObserver' in window)) {
            // Fallback for older browsers
            this.startAnimations();
            return;
        }

        const options = {
            root: null,
            rootMargin: '0px 0px -10% 0px',
            threshold: 0.1
        };

        this.animationObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerElementAnimation(entry.target);
                }
            });
        }, options);

        // Observe hero section elements
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            this.animationObserver.observe(heroSection);
        }
    }

    initializeTypewriterEffects() {
        // Find elements that should have typewriter effect
        const typewriterCandidates = document.querySelectorAll('.hero-subheading');
        
        typewriterCandidates.forEach((element, index) => {
            if (element.textContent.length > 50) { // Only apply to longer text
                this.setupTypewriterElement(element, index);
            }
        });
    }

    setupTypewriterElement(element, index) {
        const originalText = element.textContent;
        const delay = 1000 + (index * 500); // Stagger multiple typewriter elements
        
        // Store original text and clear element
        element.setAttribute('data-original-text', originalText);
        element.textContent = '';
        element.classList.add('hero-typewriter');
        
        this.typewriterElements.push({
            element: element,
            text: originalText,
            delay: delay,
            currentIndex: 0,
            isActive: false
        });
    }

    startTypewriterAnimation(typewriterData) {
        if (this.isReducedMotion || typewriterData.isActive) {
            // Show full text immediately for reduced motion
            typewriterData.element.textContent = typewriterData.text;
            typewriterData.element.classList.add('completed');
            return;
        }

        typewriterData.isActive = true;
        const typingSpeed = 50; // milliseconds per character
        
        const typeNextCharacter = () => {
            if (typewriterData.currentIndex < typewriterData.text.length) {
                typewriterData.element.textContent = typewriterData.text.substring(0, typewriterData.currentIndex + 1);
                typewriterData.currentIndex++;
                setTimeout(typeNextCharacter, typingSpeed);
            } else {
                // Animation complete
                typewriterData.element.classList.add('completed');
                setTimeout(() => {
                    typewriterData.element.classList.remove('hero-typewriter');
                }, 1000);
            }
        };

        setTimeout(typeNextCharacter, typewriterData.delay);
    }

    triggerElementAnimation(element) {
        // Trigger typewriter animations for elements in viewport
        this.typewriterElements.forEach(typewriterData => {
            if (element.contains(typewriterData.element) && !typewriterData.isActive) {
                this.startTypewriterAnimation(typewriterData);
            }
        });

        // Add visible class to trigger CSS animations
        const animatedElements = element.querySelectorAll('.animate-entrance');
        animatedElements.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add('visible');
            }, index * 100);
        });
    }

    setupResponsiveAnimations() {
        // Adjust animations based on screen size
        const updateAnimationsForViewport = () => {
            const isMobile = window.innerWidth <= 768;
            const heroSection = document.querySelector('.hero-section');
            
            if (heroSection) {
                if (isMobile) {
                    heroSection.classList.add('mobile-optimized');
                    // Reduce floating elements on mobile
                    const floatingElements = heroSection.querySelectorAll('.hero-floating-circle, .hero-floating-square');
                    floatingElements.forEach(el => {
                        el.style.display = 'none';
                    });
                } else {
                    heroSection.classList.remove('mobile-optimized');
                    // Restore floating elements on desktop
                    const floatingElements = heroSection.querySelectorAll('.hero-floating-circle, .hero-floating-square');
                    floatingElements.forEach(el => {
                        el.style.display = '';
                    });
                }
            }
        };

        updateAnimationsForViewport();
        window.addEventListener('resize', this.debounce(updateAnimationsForViewport, 250));
    }

    handleReducedMotion() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        const handleMotionPreference = (e) => {
            this.isReducedMotion = e.matches;
            
            if (this.isReducedMotion) {
                // Disable animations and show static content
                this.disableAnimations();
            } else {
                // Re-enable animations if they were disabled
                this.enableAnimations();
            }
        };

        mediaQuery.addEventListener('change', handleMotionPreference);
        
        if (this.isReducedMotion) {
            this.disableAnimations();
        }
    }

    disableAnimations() {
        // Show all typewriter text immediately
        this.typewriterElements.forEach(typewriterData => {
            typewriterData.element.textContent = typewriterData.text;
            typewriterData.element.classList.add('completed');
            typewriterData.element.classList.remove('hero-typewriter');
        });

        // Add reduced motion class to hero section
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.classList.add('reduced-motion');
        }

        // Make all entrance animations visible immediately
        const animatedElements = document.querySelectorAll('.animate-entrance');
        animatedElements.forEach(el => {
            el.classList.add('visible');
        });
    }

    enableAnimations() {
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.classList.remove('reduced-motion');
        }
    }

    startAnimations() {
        // Start hero content animations
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            heroContent.classList.add('animate-start');
        }

        // Trigger intersection observer for elements already in view
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            this.triggerElementAnimation(heroSection);
        }
    }

    // Utility function for debouncing resize events
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Public method to manually trigger animations
    triggerHeroAnimations() {
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            this.triggerElementAnimation(heroSection);
        }
    }

    // Cleanup method
    destroy() {
        if (this.animationObserver) {
            this.animationObserver.disconnect();
        }
        
        // Clear any running timeouts
        this.typewriterElements.forEach(typewriterData => {
            typewriterData.isActive = false;
        });
    }
}

/**
 * Enhanced Text Animation Effects
 * Additional typography animations for hero section
 */
class HeroTextEffects {
    constructor() {
        this.textElements = [];
        this.init();
    }

    init() {
        this.setupGradientTextAnimations();
        this.setupTextRevealAnimations();
    }

    setupGradientTextAnimations() {
        const gradientTexts = document.querySelectorAll('.text-gradient.hero-enhanced');
        
        gradientTexts.forEach((element, index) => {
            // Add staggered animation delays
            element.style.animationDelay = `${index * 0.2}s`;
            
            // Add hover effects for interactive gradient text
            element.addEventListener('mouseenter', () => {
                element.style.animationDuration = '1s';
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.animationDuration = '4s';
            });
        });
    }

    setupTextRevealAnimations() {
        const revealTexts = document.querySelectorAll('.hero-subheading');
        
        revealTexts.forEach((element, index) => {
            // Split text into words for word-by-word reveal
            if (!element.classList.contains('hero-typewriter')) {
                this.setupWordReveal(element, index);
            }
        });
    }

    setupWordReveal(element, index) {
        const text = element.textContent;
        const words = text.split(' ');
        
        // Clear original text
        element.innerHTML = '';
        
        // Create spans for each word
        words.forEach((word, wordIndex) => {
            const wordSpan = document.createElement('span');
            wordSpan.textContent = word;
            wordSpan.style.opacity = '0';
            wordSpan.style.transform = 'translateY(20px)';
            wordSpan.style.display = 'inline-block';
            wordSpan.style.marginRight = '0.25em';
            wordSpan.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            wordSpan.style.transitionDelay = `${(wordIndex * 0.1) + (index * 0.5)}s`;
            
            element.appendChild(wordSpan);
        });

        // Trigger reveal animation
        setTimeout(() => {
            const wordSpans = element.querySelectorAll('span');
            wordSpans.forEach(span => {
                span.style.opacity = '1';
                span.style.transform = 'translateY(0)';
            });
        }, 500 + (index * 200));
    }
}

/**
 * Hero Button Animation Effects
 * Enhanced button interactions for hero section
 */
class HeroButtonEffects {
    constructor() {
        this.buttons = [];
        this.init();
    }

    init() {
        this.setupAnimatedButtons();
        this.setupRippleEffects();
    }

    setupAnimatedButtons() {
        const animatedButtons = document.querySelectorAll('.btn-animated');
        
        animatedButtons.forEach(button => {
            this.buttons.push(button);
            
            // Add magnetic effect on hover
            button.addEventListener('mouseenter', (e) => {
                this.addMagneticEffect(button);
            });
            
            button.addEventListener('mouseleave', (e) => {
                this.removeMagneticEffect(button);
            });
            
            // Add click animation
            button.addEventListener('click', (e) => {
                this.addClickAnimation(button, e);
            });
        });
    }

    addMagneticEffect(button) {
        button.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        
        const handleMouseMove = (e) => {
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            const moveX = x * 0.1;
            const moveY = y * 0.1;
            
            button.style.transform = `translate(${moveX}px, ${moveY}px) translateY(-10px)`;
        };
        
        button.addEventListener('mousemove', handleMouseMove);
        button._magneticHandler = handleMouseMove;
    }

    removeMagneticEffect(button) {
        if (button._magneticHandler) {
            button.removeEventListener('mousemove', button._magneticHandler);
            delete button._magneticHandler;
        }
        
        button.style.transform = '';
    }

    addClickAnimation(button, event) {
        // Create ripple effect
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const ripple = document.createElement('span');
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple-animation 0.6s linear;
            pointer-events: none;
            z-index: 1;
        `;

        button.style.position = 'relative';
        button.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    setupRippleEffects() {
        // Add CSS for ripple animation if not already present
        if (!document.querySelector('#hero-ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'hero-ripple-styles';
            style.textContent = `
                @keyframes ripple-animation {
                    to {
                        transform: scale(4);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Initialize hero animations when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're on a page with hero section
    if (document.querySelector('.hero-section')) {
        window.heroAnimationManager = new HeroAnimationManager();
        window.heroTextEffects = new HeroTextEffects();
        window.heroButtonEffects = new HeroButtonEffects();
        
        // Expose global function for manual triggering
        window.triggerHeroAnimations = () => {
            if (window.heroAnimationManager) {
                window.heroAnimationManager.triggerHeroAnimations();
            }
        };
    }
});

// Handle page visibility changes to optimize performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause animations when page is not visible
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.style.animationPlayState = 'paused';
        }
    } else {
        // Resume animations when page becomes visible
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.style.animationPlayState = 'running';
        }
    }
});