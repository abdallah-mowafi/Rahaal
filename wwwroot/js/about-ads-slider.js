/**
 * About Page Ads Slider
 * 3D Carousel slider for featured advertisements
 */

(function() {
  'use strict';

  // Sample ads data (replace with actual data from backend)
  const adsData = [
    {
      id: 1,
      title: 'Study Medicine in Egypt',
      description: 'World-class medical education at affordable prices. Apply now for Fall 2025.',
      image: '/images/ads/medicine.jpg',
      link: '/admissions/medicine'
    },
    {
      id: 2,
      title: 'Engineering Programs',
      description: 'Top-ranked engineering universities with modern facilities and expert faculty.',
      image: '/images/ads/engineering.jpg',
      link: '/admissions/engineering'
    },
    {
      id: 3,
      title: 'Business Administration',
      description: 'MBA and undergraduate business programs accredited internationally.',
      image: '/images/ads/business.jpg',
      link: '/admissions/business'
    },
    {
      id: 4,
      title: 'Pharmacy Studies',
      description: 'Comprehensive pharmacy programs with hands-on clinical experience.',
      image: '/images/ads/pharmacy.jpg',
      link: '/admissions/pharmacy'
    },
    {
      id: 5,
      title: 'Computer Science',
      description: 'Cutting-edge CS programs preparing you for the tech industry.',
      image: '/images/ads/computer-science.jpg',
      link: '/admissions/computer-science'
    }
  ];

  let currentIndex = 0;
  let isAnimating = false;

  /**
   * Initialize the ads slider
   */
  function initAdsSlider() {
    const sliderContainer = document.getElementById('aboutAdsSlider');
    const dotsContainer = document.getElementById('aboutSliderDots');

    if (!sliderContainer || !dotsContainer) {
      return;
    }

    // Generate ad cards
    adsData.forEach((ad, index) => {
      const card = createAdCard(ad, index);
      sliderContainer.appendChild(card);
    });

    // Generate dots
    adsData.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.className = 'dot';
      if (index === 0) dot.classList.add('active');
      dot.setAttribute('role', 'button');
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.setAttribute('tabindex', '0');
      dot.addEventListener('click', () => goToSlide(index));
      dot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToSlide(index);
        }
      });
      dotsContainer.appendChild(dot);
    });

    // Update initial positions
    updateSliderPositions();

    // Auto-play (optional)
    startAutoPlay();
  }

  /**
   * Create an ad card element
   */
  function createAdCard(ad, index) {
    const card = document.createElement('div');
    card.className = 'ad-card';
    card.setAttribute('data-index', index);
    card.setAttribute('role', 'article');
    card.setAttribute('aria-label', ad.title);

    const inner = document.createElement('div');
    inner.className = 'ad-card-inner';

    // Image
    const img = document.createElement('img');
    img.className = 'ad-image';
    img.src = ad.image;
    img.alt = ad.title;
    img.loading = 'lazy';
    img.onerror = function() {
      // Fallback to placeholder if image fails to load
      this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 300 180"%3E%3Crect fill="%23e5e7eb" width="300" height="180"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%236b7280"%3ENo Image%3C/text%3E%3C/svg%3E';
    };

    // Title
    const title = document.createElement('h3');
    title.className = 'ad-title';
    title.textContent = ad.title;

    // Description
    const description = document.createElement('p');
    description.className = 'ad-description';
    description.textContent = ad.description;

    inner.appendChild(img);
    inner.appendChild(title);
    inner.appendChild(description);
    card.appendChild(inner);

    // Make card clickable
    if (ad.link) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => {
        window.location.href = ad.link;
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.href = ad.link;
        }
      });
      card.setAttribute('tabindex', '0');
    }

    return card;
  }

  /**
   * Update slider card positions
   */
  function updateSliderPositions() {
    const cards = document.querySelectorAll('.ad-card');
    const dots = document.querySelectorAll('.slider-dots .dot');

    cards.forEach((card, index) => {
      // Remove all position classes
      card.classList.remove('active', 'prev', 'next', 'far-prev', 'far-next', 'hidden');

      const position = getCardPosition(index, currentIndex, cards.length);
      card.classList.add(position);

      // Update aria attributes
      if (position === 'active') {
        card.setAttribute('aria-current', 'true');
      } else {
        card.removeAttribute('aria-current');
      }
    });

    // Update dots
    dots.forEach((dot, index) => {
      if (index === currentIndex) {
        dot.classList.add('active');
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.classList.remove('active');
        dot.removeAttribute('aria-current');
      }
    });
  }

  /**
   * Get card position class based on index
   */
  function getCardPosition(cardIndex, activeIndex, totalCards) {
    const diff = cardIndex - activeIndex;

    if (diff === 0) return 'active';
    if (diff === 1 || diff === -(totalCards - 1)) return 'next';
    if (diff === -1 || diff === totalCards - 1) return 'prev';
    if (diff === 2 || diff === -(totalCards - 2)) return 'far-next';
    if (diff === -2 || diff === totalCards - 2) return 'far-prev';
    return 'hidden';
  }

  /**
   * Move slider by offset
   */
  window.moveAboutSlider = function(offset) {
    if (isAnimating) return;

    isAnimating = true;
    const totalCards = adsData.length;
    currentIndex = (currentIndex + offset + totalCards) % totalCards;

    updateSliderPositions();

    setTimeout(() => {
      isAnimating = false;
    }, 600);
  };

  /**
   * Go to specific slide
   */
  function goToSlide(index) {
    if (isAnimating || index === currentIndex) return;

    isAnimating = true;
    currentIndex = index;

    updateSliderPositions();

    setTimeout(() => {
      isAnimating = false;
    }, 600);
  }

  /**
   * Auto-play functionality
   */
  let autoPlayInterval;

  function startAutoPlay() {
    // Auto-advance every 5 seconds
    autoPlayInterval = setInterval(() => {
      moveAboutSlider(1);
    }, 5000);

    // Pause on hover
    const sliderWrapper = document.querySelector('.ads-slider-wrapper');
    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', stopAutoPlay);
      sliderWrapper.addEventListener('mouseleave', startAutoPlay);
    }
  }

  function stopAutoPlay() {
    if (autoPlayInterval) {
      clearInterval(autoPlayInterval);
      autoPlayInterval = null;
    }
  }

  /**
   * Keyboard navigation
   */
  function initKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      const sliderWrapper = document.querySelector('.ads-slider-wrapper');
      if (!sliderWrapper) return;

      // Check if slider is in viewport
      const rect = sliderWrapper.getBoundingClientRect();
      const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;

      if (!isInViewport) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveAboutSlider(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveAboutSlider(1);
      }
    });
  }

  /**
   * Touch/Swipe support for mobile
   */
  function initTouchSupport() {
    const sliderWrapper = document.querySelector('.ads-slider-wrapper');
    if (!sliderWrapper) return;

    let touchStartX = 0;
    let touchEndX = 0;

    sliderWrapper.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    sliderWrapper.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swipe left - next slide
          moveAboutSlider(1);
        } else {
          // Swipe right - previous slide
          moveAboutSlider(-1);
        }
      }
    }
  }

  /**
   * Initialize on DOM ready
   */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initAdsSlider();
      initKeyboardNavigation();
      initTouchSupport();
    });
  } else {
    initAdsSlider();
    initKeyboardNavigation();
    initTouchSupport();
  }

})();
