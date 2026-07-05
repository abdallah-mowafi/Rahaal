// Modern Universities Grid Slider with Real Egyptian Universities
const universities = [
    { name: 'جامعة القاهرة', image: '/images/uni1.jpeg', rating: '4.9', students: '200,000+' },
    { name: 'جامعة الإسكندرية', image: '/images/uni2.jpeg', rating: '4.8', students: '150,000+' },
    { name: 'جامعة عين شمس', image: '/images/uni3.jpeg', rating: '4.8', students: '180,000+' },
    { name: 'جامعة أسيوط', image: '/images/uni4.jpeg', rating: '4.7', students: '100,000+' },
    { name: 'جامعة المنصورة', image: '/images/uni5.jpeg', rating: '4.7', students: '120,000+' },
    { name: 'جامعة الزقازيق', image: '/images/uni6.webp', rating: '4.6', students: '110,000+' },
    { name: 'جامعة حلوان', image: '/images/uni7.jpeg', rating: '4.6', students: '140,000+' },
    { name: 'جامعة طنطا', image: '/images/uni8.jpeg', rating: '4.6', students: '100,000+' },
    { name: 'جامعة قناة السويس', image: '/images/uni9.jpeg', rating: '4.5', students: '60,000+' },
    { name: 'جامعة بنها', image: '/images/uni10.jpeg', rating: '4.5', students: '80,000+' },
    { name: 'جامعة جنوب الوادي', image: '/images/uni11.jpeg', rating: '4.4', students: '70,000+' }
];

let currentIndex = 0;
let slider, dotsContainer, autoPlayInterval;
let totalCards = 0;
let isAnimating = false;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    slider = document.getElementById('adsSlider');
    dotsContainer = document.getElementById('sliderDots');
    
    if (slider && dotsContainer) {
        initModernSlider();
    }
});

// Initialize the carousel
function initModernSlider() {
    createCards();
    totalCards = universities.length;
    createDots();
    updateCarousel();
    startAutoPlay();
}

// Create university cards with real data
function createCards() {
    slider.innerHTML = '';
    
    universities.forEach((uni, index) => {
        const card = document.createElement('div');
        card.className = 'uni-card';
        card.innerHTML = `
            <div class="uni-card-image">
                <img src="${uni.image}" alt="${uni.name}" loading="lazy">
                <span class="uni-badge">
                    <i class="bi bi-patch-check-fill"></i>
                    معتمدة دولياً
                </span>
            </div>
            <div class="uni-card-content">
                <h3 class="uni-card-title">${uni.name}</h3>
                <p class="uni-card-desc">
                    <i class="bi bi-people-fill me-2"></i>
                    ${uni.students} طالب
                </p>
                <div class="uni-card-footer">
                    <a href="/Universities/Index" class="uni-link">
                        استكشف المزيد
                        <i class="bi bi-arrow-left ms-1"></i>
                    </a>
                    <div class="uni-rating">
                        <i class="bi bi-star-fill"></i>
                        <span>${uni.rating}</span>
                    </div>
                </div>
            </div>
        `;
        slider.appendChild(card);
    });
}

// Create navigation dots
function createDots() {
    dotsContainer.innerHTML = '';
    
    for (let i = 0; i < totalCards; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.onclick = () => goToSlide(i);
        dotsContainer.appendChild(dot);
    }
}

// Update carousel positions with smooth transitions
function updateCarousel() {
    const cards = slider.querySelectorAll('.uni-card');
    const dots = dotsContainer.querySelectorAll('.dot');
    
    // Ensure current index is within bounds
    if (currentIndex >= totalCards) currentIndex = 0;
    if (currentIndex < 0) currentIndex = totalCards - 1;
    
    // Add smooth transition
    cards.forEach(card => {
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    // Update each card position
    cards.forEach((card, index) => {
        // Remove all position classes
        card.classList.remove('center', 'left', 'right', 'far-left', 'far-right', 'active-card');
        
        // Calculate relative position
        let diff = index - currentIndex;
        
        // Handle circular positioning
        if (diff > totalCards / 2) diff -= totalCards;
        if (diff < -totalCards / 2) diff += totalCards;
        
        // Assign position class with staggered animation
        setTimeout(() => {
            if (diff === 0) {
                card.classList.add('center', 'active-card');
            } else if (diff === -1) {
                card.classList.add('left');
            } else if (diff === 1) {
                card.classList.add('right');
            } else if (diff <= -2) {
                card.classList.add('far-left');
            } else if (diff >= 2) {
                card.classList.add('far-right');
            }
        }, Math.abs(diff) * 50); // Stagger based on distance from center
    });
    
    // Update dots with animation
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
    });
    
    // Reset animation flag after transition
    setTimeout(() => {
        isAnimating = false;
    }, 600);
}

// Move slider with animation lock
function moveSlider(direction) {
    if (isAnimating) return; // Prevent multiple simultaneous animations
    
    isAnimating = true;
    currentIndex = (currentIndex + direction + totalCards) % totalCards;
    updateCarousel();
    resetAutoPlay();
}

// Go to specific slide
function goToSlide(index) {
    if (isAnimating || index === currentIndex) return;
    
    isAnimating = true;
    currentIndex = index;
    updateCarousel();
    resetAutoPlay();
}

// Auto play
function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
        moveSlider(1);
    }, 5000);
    
    // Pause on hover
    if (slider) {
        slider.addEventListener('mouseenter', () => {
            if (autoPlayInterval) {
                clearInterval(autoPlayInterval);
            }
        });
        
        slider.addEventListener('mouseleave', () => {
            startAutoPlay();
        });
    }
}

// Reset auto play
function resetAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
    }
    startAutoPlay();
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') moveSlider(1);
    if (e.key === 'ArrowRight') moveSlider(-1);
});

// Touch/Swipe support
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('DOMContentLoaded', function() {
    const sliderElement = document.getElementById('adsSlider');
    
    if (sliderElement) {
        sliderElement.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        sliderElement.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
    }
});

function handleSwipe() {
    const swipeThreshold = 50;
    
    if (touchEndX < touchStartX - swipeThreshold) {
        moveSlider(1);
    }
    
    if (touchEndX > touchStartX + swipeThreshold) {
        moveSlider(-1);
    }
}
