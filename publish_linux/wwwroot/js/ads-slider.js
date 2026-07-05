// Ads Slider Configuration
const adsImages = [
    '/images/ad1.jpg',
    '/images/ad2.jpg',
    '/images/ad3.jpg',
    '/images/ad4.jpg',
    '/images/ad5.jpg',
    '/images/ad6.jpg'
];

let currentIndex = 0;
let slider, dotsContainer, autoPlayInterval;

// Initialize slider when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    slider = document.getElementById('adsSlider');
    dotsContainer = document.getElementById('sliderDots');
    
    if (slider && dotsContainer) {
        initSlider();
    }
});

// Create ad cards
function initSlider() {
    // Create cards
    adsImages.forEach((imgSrc, index) => {
        const card = document.createElement('div');
        card.className = 'ad-card';
        card.innerHTML = `
            <div class="ad-card-inner">
                <img src="${imgSrc}" alt="Ad ${index + 1}" class="ad-image">
            </div>
        `;
        slider.appendChild(card);

        // Create dot
        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.onclick = () => goToSlide(index);
        dotsContainer.appendChild(dot);
    });

    updateSlider();
    startAutoPlay();
}

// Update slider positions with smooth transitions
function updateSlider() {
    const cards = document.querySelectorAll('.ad-card');
    const dots = document.querySelectorAll('.dot');
    const totalCards = cards.length;

    // Add smooth transition class
    cards.forEach(card => {
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });

    cards.forEach((card, index) => {
        card.className = 'ad-card';
        
        // Calculate relative position
        let relativePos = index - currentIndex;
        
        // Handle circular positioning
        if (relativePos > totalCards / 2) {
            relativePos -= totalCards;
        } else if (relativePos < -totalCards / 2) {
            relativePos += totalCards;
        }

        // Apply appropriate class with smooth animation
        requestAnimationFrame(() => {
            if (relativePos === 0) {
                card.classList.add('active');
            } else if (relativePos === -1) {
                card.classList.add('prev');
            } else if (relativePos === 1) {
                card.classList.add('next');
            } else if (relativePos === -2) {
                card.classList.add('far-prev');
            } else if (relativePos === 2) {
                card.classList.add('far-next');
            } else {
                card.classList.add('hidden');
            }
        });
    });

    // Update dots with smooth animation
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
    });
}

// Move slider
function moveSlider(direction) {
    const totalCards = adsImages.length;
    currentIndex = (currentIndex + direction + totalCards) % totalCards;
    updateSlider();
}

// Go to specific slide
function goToSlide(index) {
    currentIndex = index;
    updateSlider();
}

// Auto play functionality with smooth transitions
function startAutoPlay() {
    // Clear any existing interval
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
    }

    autoPlayInterval = setInterval(() => {
        moveSlider(1);
    }, 5000); // Increased to 5 seconds for better viewing

    // Pause on hover
    if (slider) {
        slider.addEventListener('mouseenter', () => {
            clearInterval(autoPlayInterval);
        });

        slider.addEventListener('mouseleave', () => {
            startAutoPlay();
        });
    }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') moveSlider(1);
    if (e.key === 'ArrowRight') moveSlider(-1);
});

// Touch/Swipe Support for Mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('DOMContentLoaded', function() {
    const sliderElement = document.getElementById('adsSlider');
    
    if (sliderElement) {
        sliderElement.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, false);

        sliderElement.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, false);
    }
});

function handleSwipe() {
    const swipeThreshold = 50; // Minimum distance for swipe
    
    if (touchEndX < touchStartX - swipeThreshold) {
        // Swipe left - next slide
        moveSlider(1);
    }
    
    if (touchEndX > touchStartX + swipeThreshold) {
        // Swipe right - previous slide
        moveSlider(-1);
    }
}
