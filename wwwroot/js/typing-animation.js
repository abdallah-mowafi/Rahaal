// Typing Animation JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize typing animation
    initializeTypingAnimation();
    
    // Initialize scroll animations
    initializeScrollAnimations();
});

function initializeTypingAnimation() {
    const typingElements = document.querySelectorAll('.typing-animation');
    
    typingElements.forEach(element => {
        const textToType = element.getAttribute('data-text');
        const targetElement = element.querySelector('h2');
        
        if (textToType && targetElement) {
            // Clear existing content
            targetElement.textContent = '';
            
            // Start typing animation
            typeText(targetElement, textToType, 50); // 50ms delay between characters
        }
    });
}

function typeText(element, text, delay = 50) {
    let index = 0;
    
    function type() {
        if (index < text.length) {
            element.textContent += text.charAt(index);
            index++;
            setTimeout(type, delay);
        } else {
            // Animation complete, remove the typing cursor after a delay
            setTimeout(() => {
                element.style.borderRight = 'none';
                element.style.borderLeft = 'none';
            }, 1000);
        }
    }
    
    type();
}

function initializeScrollAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe service cards
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        observer.observe(card);
    });
    
    // Observe advantage items
    const advantageItems = document.querySelectorAll('.advantage-item');
    advantageItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.15}s`;
        observer.observe(item);
    });
}

// Language-specific typing speeds
const typingSpeeds = {
    'ar': 60,  // Slower for Arabic
    'en': 50,  // Medium for English
    'fr': 45   // Faster for French
};

// Get current language and adjust typing speed
function getTypingSpeed() {
    const currentLang = document.documentElement.lang || 'ar';
    return typingSpeeds[currentLang] || 50;
}

// Enhanced typing animation with language support
function enhancedTypeText(element, text, customDelay = null) {
    const delay = customDelay || getTypingSpeed();
    let index = 0;
    
    // Add typing cursor
    element.style.borderRight = '3px solid var(--bs-primary)';
    
    function type() {
        if (index < text.length) {
            element.textContent += text.charAt(index);
            index++;
            
            // Variable delay for more natural typing
            const currentDelay = delay + Math.random() * 20;
            setTimeout(type, currentDelay);
        } else {
            // Blink cursor a few times then remove
            let blinkCount = 0;
            const blinkInterval = setInterval(() => {
                element.style.borderRight = element.style.borderRight === 'none' ? 
                    '3px solid var(--bs-primary)' : 'none';
                blinkCount++;
                
                if (blinkCount >= 6) {
                    clearInterval(blinkInterval);
                    element.style.borderRight = 'none';
                }
            }, 500);
        }
    }
    
    type();
}

// Restart typing animation when language changes
document.addEventListener('languageChanged', function() {
    setTimeout(initializeTypingAnimation, 100);
});

// Add CSS classes for enhanced animations
const additionalStyles = `
    .animate-in {
        animation: slideInUp 0.6s ease forwards;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .service-card, .advantage-item {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease;
    }
    
    .service-card.animate-in, .advantage-item.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);