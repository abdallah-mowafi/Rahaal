/**
 * Service Card Entrance Animations
 * Implements scroll-triggered animations using Intersection Observer API
 * Provides staggered fade-in-up animations with performance optimization
 */

class ServiceCardAnimations {
    constructor() {
        this.cards = [];
        this.observer = null;
        this.isInitialized = false;
        this.animationQueue = [];
        this.isAnimating = false;
        
        // Configuration options
        this.options = {
            threshold: 0.2,
            rootMargin: '0px 0px -50px 0px',
            staggerDelay: 100, // milliseconds between each card animation
            animationDuration: 600 // milliseconds for each card animation
        };
        
        this.init();
    }
    
    init() {
        if (this.isInitialized) return;
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAnimations());
        } else {
            this.setupAnimations();
        }
        
        this.isInitialized = true;
    }
    
    setupAnimations() {
        // Find all service cards
        this.cards = document.querySelectorAll('.service-card');
        
        if (this.cards.length === 0) {
            console.warn('ServiceCardAnimations: No service cards found');
            return;
        }
        
        // Check for Intersection Observer support
        if (!('IntersectionObserver' in window)) {
            console.warn('ServiceCardAnimations: IntersectionObserver not supported, falling back to immediate animation');
            this.fallbackAnimation();
            return;
        }
        
        // Setup Intersection Observer
        this.setupIntersectionObserver();
        
        // Initialize cards in hidden state
        this.initializeCards();
        
        console.log(`ServiceCardAnimations: Initialized with ${this.cards.length} service cards`);
    }
    
    setupIntersectionObserver() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.queueCardAnimation(entry.target);
                    this.observer.unobserve(entry.target);
                }
            });
        }, this.options);
        
        // Observe all service cards
        this.cards.forEach(card => {
            this.observer.observe(card);
        });
    }
    
    initializeCards() {
        this.cards.forEach((card, index) => {
            // Ensure cards start in hidden state
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = `all ${this.options.animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
            
            // Add data attribute for tracking
            card.setAttribute('data-card-index', index);
            card.setAttribute('data-animation-state', 'pending');
        });
    }
    
    queueCardAnimation(card) {
        const cardIndex = parseInt(card.getAttribute('data-card-index'));
        
        // Add to animation queue
        this.animationQueue.push({
            card: card,
            index: cardIndex,
            delay: cardIndex * this.options.staggerDelay
        });
        
        // Process queue if not already animating
        if (!this.isAnimating) {
            this.processAnimationQueue();
        }
    }
    
    async processAnimationQueue() {
        if (this.animationQueue.length === 0) return;
        
        this.isAnimating = true;
        
        // Sort queue by index to ensure proper staggering
        this.animationQueue.sort((a, b) => a.index - b.index);
        
        // Process each card in the queue
        for (const item of this.animationQueue) {
            await this.animateCard(item.card, item.delay);
        }
        
        // Clear queue and reset flag
        this.animationQueue = [];
        this.isAnimating = false;
    }
    
    animateCard(card, delay = 0) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Check if card is still in viewport (user might have scrolled away)
                if (!this.isElementInViewport(card)) {
                    resolve();
                    return;
                }
                
                // Apply entrance animation
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
                card.setAttribute('data-animation-state', 'animated');
                
                // Add animated class for CSS animations
                card.classList.add('animate-in');
                
                // Trigger icon animation if present
                const icon = card.querySelector('.service-icon');
                if (icon) {
                    icon.classList.add('icon-animated', 'pulse');
                }
                
                // Resolve after animation completes
                setTimeout(() => {
                    card.setAttribute('data-animation-state', 'complete');
                    resolve();
                }, this.options.animationDuration);
                
            }, delay);
        });
    }
    
    fallbackAnimation() {
        // Immediate animation for browsers without Intersection Observer
        this.cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
                card.classList.add('animate-in');
                
                const icon = card.querySelector('.service-icon');
                if (icon) {
                    icon.classList.add('icon-animated', 'pulse');
                }
            }, index * this.options.staggerDelay);
        });
    }
    
    isElementInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
    
    // Public method to manually trigger animations (useful for testing)
    triggerAnimations() {
        this.cards.forEach(card => {
            if (card.getAttribute('data-animation-state') === 'pending') {
                this.queueCardAnimation(card);
            }
        });
    }
    
    // Public method to reset animations
    resetAnimations() {
        this.cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.classList.remove('animate-in');
            card.setAttribute('data-animation-state', 'pending');
            
            const icon = card.querySelector('.service-icon');
            if (icon) {
                icon.classList.remove('icon-animated', 'pulse');
            }
        });
        
        // Re-observe cards
        if (this.observer) {
            this.cards.forEach(card => {
                this.observer.observe(card);
            });
        }
    }
    
    // Cleanup method
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        
        this.cards = [];
        this.animationQueue = [];
        this.isInitialized = false;
        this.isAnimating = false;
    }
}

/**
 * Enhanced Service Card Hover Effects
 * Provides additional interactive animations for service cards
 */
class ServiceCardHoverEffects {
    constructor() {
        this.cards = [];
        this.init();
    }
    
    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupHoverEffects());
        } else {
            this.setupHoverEffects();
        }
    }
    
    setupHoverEffects() {
        this.cards = document.querySelectorAll('.service-card');
        
        this.cards.forEach(card => {
            this.setupCardHover(card);
        });
    }
    
    setupCardHover(card) {
        const icon = card.querySelector('.service-icon');
        const title = card.querySelector('.service-title');
        const description = card.querySelector('.service-description');
        
        // Mouse enter effect
        card.addEventListener('mouseenter', () => {
            this.onCardHover(card, icon, title, description);
        });
        
        // Mouse leave effect
        card.addEventListener('mouseleave', () => {
            this.onCardLeave(card, icon, title, description);
        });
        
        // Focus effect for accessibility
        card.addEventListener('focus', () => {
            this.onCardHover(card, icon, title, description);
        });
        
        // Blur effect for accessibility
        card.addEventListener('blur', () => {
            this.onCardLeave(card, icon, title, description);
        });
        
        // Click effect
        card.addEventListener('click', () => {
            this.onCardClick(card);
        });
    }
    
    onCardHover(card, icon, title, description) {
        // Enhanced icon animation
        if (icon) {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
            icon.style.boxShadow = '0 12px 35px rgba(220, 20, 60, 0.4), 0 0 25px rgba(220, 20, 60, 0.3)';
        }
        
        // Title color change
        if (title) {
            title.style.color = 'var(--professional-red)';
        }
        
        // Description enhancement
        if (description) {
            description.style.color = 'var(--professional-black)';
        }
        
        // Card elevation
        card.style.transform = 'translateY(-15px) scale(1.03)';
        card.style.boxShadow = '0 25px 50px var(--shadow-primary), 0 0 30px rgba(220, 20, 60, 0.1)';
        card.style.borderColor = 'rgba(220, 20, 60, 0.3)';
    }
    
    onCardLeave(card, icon, title, description) {
        // Reset icon
        if (icon) {
            icon.style.transform = '';
            icon.style.boxShadow = '';
        }
        
        // Reset title
        if (title) {
            title.style.color = '';
        }
        
        // Reset description
        if (description) {
            description.style.color = '';
        }
        
        // Reset card
        card.style.transform = '';
        card.style.boxShadow = '';
        card.style.borderColor = '';
    }
    
    onCardClick(card) {
        // Add click animation
        card.style.transform = 'translateY(-10px) scale(1.01)';
        
        // Reset after short delay
        setTimeout(() => {
            card.style.transform = '';
        }, 150);
    }
}

/**
 * Performance Monitor for Service Card Animations
 * Monitors animation performance and adjusts complexity if needed
 */
class ServiceCardPerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        this.isMonitoring = false;
        this.performanceThreshold = 30; // FPS threshold
        
        this.init();
    }
    
    init() {
        // Only monitor on devices that might have performance issues
        if (this.shouldMonitorPerformance()) {
            this.startMonitoring();
        }
    }
    
    shouldMonitorPerformance() {
        // Check for mobile devices or older browsers
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isOlderBrowser = !window.requestAnimationFrame || !window.IntersectionObserver;
        
        return isMobile || isOlderBrowser;
    }
    
    startMonitoring() {
        this.isMonitoring = true;
        this.monitorFrame();
    }
    
    monitorFrame() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        this.frameCount++;
        
        if (currentTime - this.lastTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // Check if performance is below threshold
            if (this.fps < this.performanceThreshold) {
                this.optimizePerformance();
            }
        }
        
        requestAnimationFrame(() => this.monitorFrame());
    }
    
    optimizePerformance() {
        console.warn('ServiceCardAnimations: Low FPS detected, optimizing performance');
        
        // Disable complex animations
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(card => {
            // Remove complex hover effects
            const beforeElement = card.querySelector('::before');
            if (beforeElement) {
                beforeElement.style.display = 'none';
            }
            
            // Simplify icon animations
            const icon = card.querySelector('.service-icon');
            if (icon) {
                icon.classList.remove('pulse', 'icon-animated');
            }
            
            // Add performance optimization class
            card.classList.add('performance-optimized');
        });
        
        // Add CSS for performance optimization
        this.addPerformanceCSS();
        
        // Stop monitoring after optimization
        this.isMonitoring = false;
    }
    
    addPerformanceCSS() {
        const style = document.createElement('style');
        style.textContent = `
            .service-card.performance-optimized {
                transition: transform 0.2s ease, box-shadow 0.2s ease !important;
            }
            
            .service-card.performance-optimized:hover {
                transform: translateY(-5px) !important;
            }
            
            .service-card.performance-optimized .service-icon {
                animation: none !important;
            }
            
            .service-card.performance-optimized::before {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize animations when script loads
let serviceCardAnimations;
let serviceCardHoverEffects;
let serviceCardPerformanceMonitor;

// Auto-initialize
(function() {
    // Initialize service card animations
    serviceCardAnimations = new ServiceCardAnimations();
    serviceCardHoverEffects = new ServiceCardHoverEffects();
    serviceCardPerformanceMonitor = new ServiceCardPerformanceMonitor();
    
    // Expose to global scope for debugging
    window.ServiceCardAnimations = {
        animations: serviceCardAnimations,
        hoverEffects: serviceCardHoverEffects,
        performanceMonitor: serviceCardPerformanceMonitor
    };
})();

// Handle page visibility changes to optimize performance
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Pause animations when page is not visible
        if (serviceCardPerformanceMonitor) {
            serviceCardPerformanceMonitor.isMonitoring = false;
        }
    } else {
        // Resume monitoring when page becomes visible
        if (serviceCardPerformanceMonitor && serviceCardPerformanceMonitor.shouldMonitorPerformance()) {
            serviceCardPerformanceMonitor.startMonitoring();
        }
    }
});

// Handle reduced motion preference
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Disable animations for users who prefer reduced motion
    console.log('ServiceCardAnimations: Reduced motion detected, disabling complex animations');
    
    // Add reduced motion class to body
    document.body.classList.add('reduced-motion');
    
    // Override animation settings
    if (serviceCardAnimations) {
        serviceCardAnimations.options.animationDuration = 0;
        serviceCardAnimations.options.staggerDelay = 0;
    }
}