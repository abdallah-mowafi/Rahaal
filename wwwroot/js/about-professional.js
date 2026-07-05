/**
 * Professional About Page Enhancements
 * Egyptian Flag Color Scheme Interactive Features
 */

class AboutPageEnhancer {
    constructor() {
        this.isInitialized = false;
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        this.init();
    }

    init() {
        if (this.isInitialized) return;
        
        document.addEventListener('DOMContentLoaded', () => {
            this.setupIntersectionObserver();
            this.setupSmoothScrolling();
            this.setupParallaxEffects();
            this.setupCounterAnimations();
            this.setupCardInteractions();
            this.setupFormEnhancements();
            this.isInitialized = true;
        });

        // Initialize immediately if DOM is already loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.setupIntersectionObserver();
            this.setupSmoothScrolling();
            this.setupParallaxEffects();
            this.setupCounterAnimations();
            this.setupCardInteractions();
            this.setupFormEnhancements();
            this.isInitialized = true;
        }
    }

    setupIntersectionObserver() {
        if (!window.IntersectionObserver) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, this.observerOptions);

        // Observe elements for animation
        const elementsToObserve = [
            '.service-card',
            '.advantage-item',
            '.gallery-card',
            '.comment-card',
            '.section-title'
        ];

        elementsToObserve.forEach(selector => {
            document.querySelectorAll(selector).forEach(element => {
                observer.observe(element);
            });
        });
    }

    animateElement(element) {
        if (element.classList.contains('animated')) return;

        element.classList.add('animated');
        
        // Add specific animations based on element type
        if (element.classList.contains('service-card')) {
            element.style.animation = 'fadeInUp 0.8s ease-out forwards';
        } else if (element.classList.contains('advantage-item')) {
            const isEven = Array.from(element.parentNode.children).indexOf(element) % 2 === 1;
            element.style.animation = isEven ? 'fadeInRight 0.8s ease-out forwards' : 'fadeInLeft 0.8s ease-out forwards';
        } else if (element.classList.contains('gallery-card')) {
            element.style.animation = 'fadeInUp 0.6s ease-out forwards';
        } else {
            element.style.animation = 'fadeInUp 0.8s ease-out forwards';
        }
    }

    setupSmoothScrolling() {
        // Enhanced smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    const offsetTop = target.offsetTop - 80; // Account for fixed header
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupParallaxEffects() {
        // Subtle parallax effect for hero section
        const heroSection = document.querySelector('.hero-section');
        if (!heroSection) return;

        let ticking = false;

        const updateParallax = () => {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            
            heroSection.style.transform = `translateY(${parallax}px)`;
            ticking = false;
        };

        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };

        window.addEventListener('scroll', requestTick);
    }

    setupCounterAnimations() {
        // Animate statistics numbers
        const stats = document.querySelectorAll('.highlight-stat');
        
        stats.forEach(stat => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                        this.animateCounter(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            observer.observe(stat);
        });
    }

    animateCounter(element) {
        element.classList.add('counted');
        const text = element.textContent;
        const numbers = text.match(/\d+/g);
        
        if (numbers && numbers.length > 0) {
            const finalNumber = parseInt(numbers[0]);
            let currentNumber = 0;
            const increment = finalNumber / 50; // 50 steps
            const duration = 2000; // 2 seconds
            const stepTime = duration / 50;

            const counter = setInterval(() => {
                currentNumber += increment;
                if (currentNumber >= finalNumber) {
                    currentNumber = finalNumber;
                    clearInterval(counter);
                }
                
                element.textContent = text.replace(/\d+/, Math.floor(currentNumber));
            }, stepTime);
        }
    }

    setupCardInteractions() {
        // Enhanced card interactions
        const cards = document.querySelectorAll('.service-card, .advantage-item, .gallery-card');
        
        cards.forEach(card => {
            // Add ripple effect on click
            card.addEventListener('click', (e) => {
                this.createRippleEffect(e, card);
            });

            // Add tilt effect on mouse move
            card.addEventListener('mousemove', (e) => {
                this.addTiltEffect(e, card);
            });

            card.addEventListener('mouseleave', () => {
                this.removeTiltEffect(card);
            });
        });
    }

    createRippleEffect(event, element) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(220, 20, 60, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
            z-index: 1;
        `;

        // Add ripple animation keyframes if not exists
        if (!document.getElementById('ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    addTiltEffect(event, element) {
        if (window.innerWidth <= 768) return; // Disable on mobile

        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (event.clientX - centerX) / (rect.width / 2);
        const deltaY = (event.clientY - centerY) / (rect.height / 2);

        const rotateX = deltaY * -5; // Max 5 degrees
        const rotateY = deltaX * 5;

        element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`;
        element.style.transition = 'transform 0.1s ease-out';
    }

    removeTiltEffect(element) {
        element.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
        element.style.transition = 'transform 0.3s ease-out';
    }

    setupFormEnhancements() {
        // Enhanced form interactions
        const formInputs = document.querySelectorAll('.testimonial-input, .testimonial-textarea');
        
        formInputs.forEach(input => {
            // Add floating label effect
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });

            input.addEventListener('blur', () => {
                if (!input.value) {
                    input.parentElement.classList.remove('focused');
                }
            });

            // Add Egyptian flag color focus effect
            input.addEventListener('focus', () => {
                input.style.borderColor = 'var(--egyptian-red)';
                input.style.boxShadow = '0 0 0 0.2rem rgba(220, 20, 60, 0.25)';
            });

            input.addEventListener('blur', () => {
                input.style.borderColor = '';
                input.style.boxShadow = '';
            });
        });

        // Enhanced star rating interactions
        const starRatings = document.querySelectorAll('.star-rating');
        starRatings.forEach(rating => {
            const stars = rating.querySelectorAll('label');
            
            stars.forEach((star, index) => {
                star.addEventListener('mouseenter', () => {
                    this.highlightStars(stars, index);
                });

                star.addEventListener('mouseleave', () => {
                    this.resetStars(stars);
                });
            });
        });
    }

    highlightStars(stars, index) {
        stars.forEach((star, i) => {
            if (i <= index) {
                star.style.color = 'var(--egyptian-red)';
                star.style.transform = 'scale(1.1)';
            } else {
                star.style.color = 'var(--text-muted)';
                star.style.transform = 'scale(1)';
            }
        });
    }

    resetStars(stars) {
        stars.forEach(star => {
            star.style.transform = 'scale(1)';
        });
    }

    // Public method to refresh animations
    refresh() {
        this.setupIntersectionObserver();
    }

    // Public method to trigger specific animations
    triggerAnimation(selector) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            this.animateElement(element);
        });
    }
}

// Initialize the enhancer
window.aboutPageEnhancer = new AboutPageEnhancer();

// Listen for theme changes to update animations
document.addEventListener('themeChanged', (event) => {
    // Refresh animations when theme changes
    if (window.aboutPageEnhancer) {
        window.aboutPageEnhancer.refresh();
    }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AboutPageEnhancer;
}