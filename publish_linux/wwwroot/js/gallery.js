// Enhanced Gallery functionality with Professional Theme Management
class ThemeManager {
    constructor() {
        this.theme = this.getStoredTheme() || this.getPreferredTheme();
        this.init();
    }

    init() {
        this.applyTheme();
        this.setupThemeToggle();
        this.setupSystemThemeListener();
    }

    getStoredTheme() {
        return localStorage.getItem('gallery-theme');
    }

    getPreferredTheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    setStoredTheme(theme) {
        localStorage.setItem('gallery-theme', theme);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-bs-theme', this.theme);
        this.updateMetaThemeColor();
        this.updateThemeToggleIcon();
    }

    updateMetaThemeColor() {
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.content = this.theme === 'dark' ? '#0f1419' : '#ffffff';
        }
    }

    updateThemeToggleIcon() {
        const themeToggle = document.querySelector('[data-theme-toggle]');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = this.theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
            }
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.setStoredTheme(this.theme);
        this.applyTheme();
        
        // Smooth transition effect
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    setupThemeToggle() {
        const themeToggle = document.querySelector('[data-theme-toggle]');
        if (themeToggle) {
            themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleTheme();
            });
        }
    }

    setupSystemThemeListener() {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!this.getStoredTheme()) {
                this.theme = e.matches ? 'dark' : 'light';
                this.applyTheme();
            }
        });
    }
}

class GalleryManager {
    constructor() {
        this.currentImageIndex = 0;
        this.galleryImages = [];
        this.lightboxModal = null;
        this.touchStartX = 0;
        this.touchEndX = 0;
        this.init();
    }

    init() {
        this.collectGalleryImages();
        this.setupLazyLoading();
        this.setupKeyboardNavigation();
        this.setupTouchNavigation();
    }

    collectGalleryImages() {
        this.galleryImages = Array.from(document.querySelectorAll('.gallery-image')).map(img => ({
            src: img.dataset.fullSrc || img.src,
            caption: img.alt || ''
        }));
    }

    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            document.querySelectorAll('.gallery-image').forEach(img => {
                imageObserver.observe(img);
            });
        } else {
            // Fallback for older browsers
            document.querySelectorAll('.gallery-image').forEach(img => {
                this.loadImage(img);
            });
        }
    }

    loadImage(img) {
        const fullSrc = img.dataset.fullSrc;
        if (fullSrc && img.src !== fullSrc) {
            img.src = fullSrc;
            img.classList.add('loaded');
        }
    }

    openLightbox(imageSrc, caption, index) {
        this.currentImageIndex = index;
        
        const lightboxImage = document.getElementById('lightboxImage');
        const lightboxCaption = document.getElementById('lightboxCaption');
        
        if (lightboxImage && lightboxCaption) {
            lightboxImage.src = imageSrc;
            lightboxCaption.textContent = caption || '';
            
            // Initialize Bootstrap modal if not already done
            if (!this.lightboxModal) {
                const modalElement = document.getElementById('lightboxModal');
                if (modalElement && window.bootstrap) {
                    this.lightboxModal = new bootstrap.Modal(modalElement);
                }
            }
            
            this.updateImageCounter();
            this.lightboxModal?.show();
            this.preloadAdjacentImages();
        }
    }

    navigateLightbox(direction) {
        if (this.galleryImages.length === 0) return;

        this.currentImageIndex += direction;
        
        if (this.currentImageIndex < 0) {
            this.currentImageIndex = this.galleryImages.length - 1;
        } else if (this.currentImageIndex >= this.galleryImages.length) {
            this.currentImageIndex = 0;
        }
        
        const currentImage = this.galleryImages[this.currentImageIndex];
        const lightboxImage = document.getElementById('lightboxImage');
        const lightboxCaption = document.getElementById('lightboxCaption');
        
        if (lightboxImage && lightboxCaption && currentImage) {
            lightboxImage.src = currentImage.src;
            lightboxCaption.textContent = currentImage.caption || '';
            this.updateImageCounter();
            this.preloadAdjacentImages();
        }
    }

    updateImageCounter() {
        let counter = document.querySelector('.lightbox-counter');
        if (!counter) {
            counter = document.createElement('div');
            counter.className = 'lightbox-counter';
            document.querySelector('.lightbox-container')?.appendChild(counter);
        }
        
        if (this.galleryImages.length > 1) {
            counter.textContent = `${this.currentImageIndex + 1} / ${this.galleryImages.length}`;
            counter.style.display = 'block';
        } else {
            counter.style.display = 'none';
        }
    }

    preloadAdjacentImages() {
        const preloadIndexes = [
            (this.currentImageIndex - 1 + this.galleryImages.length) % this.galleryImages.length,
            (this.currentImageIndex + 1) % this.galleryImages.length
        ];

        preloadIndexes.forEach(index => {
            const image = this.galleryImages[index];
            if (image) {
                const preloadImg = new Image();
                preloadImg.src = image.src;
            }
        });
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            const modal = document.getElementById('lightboxModal');
            if (modal && modal.classList.contains('show')) {
                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        this.navigateLightbox(-1);
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        this.navigateLightbox(1);
                        break;
                    case 'Escape':
                        this.lightboxModal?.hide();
                        break;
                }
            }
        });
    }

    setupTouchNavigation() {
        this.touchStartX = 0;
        this.touchEndX = 0;

        const lightboxContainer = document.querySelector('.lightbox-container');
        if (lightboxContainer) {
            lightboxContainer.addEventListener('touchstart', (e) => {
                this.touchStartX = e.changedTouches[0].screenX;
            });

            lightboxContainer.addEventListener('touchend', (e) => {
                this.touchEndX = e.changedTouches[0].screenX;
                this.handleSwipe();
            });
        }
    }

    handleSwipe() {
        const swipeThreshold = 50;
        const diff = this.touchStartX - this.touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                this.navigateLightbox(1); // Swipe left - next image
            } else {
                this.navigateLightbox(-1); // Swipe right - previous image
            }
        }
    }
}

// Enhanced Performance Monitoring
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            imageLoadTimes: [],
            themeToggleTimes: [],
            lightboxOpenTimes: []
        };
    }

    startTimer(operation) {
        return performance.now();
    }

    endTimer(operation, startTime) {
        const duration = performance.now() - startTime;
        if (this.metrics[operation]) {
            this.metrics[operation].push(duration);
        }
        return duration;
    }

    getAverageTime(operation) {
        const times = this.metrics[operation];
        return times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    }

    logPerformance() {
        console.log('Gallery Performance Metrics:', {
            avgImageLoad: this.getAverageTime('imageLoadTimes').toFixed(2) + 'ms',
            avgThemeToggle: this.getAverageTime('themeToggleTimes').toFixed(2) + 'ms',
            avgLightboxOpen: this.getAverageTime('lightboxOpenTimes').toFixed(2) + 'ms'
        });
    }
}

// Global instances and functions
let galleryManager;
let themeManager;
let performanceMonitor;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all managers
    performanceMonitor = new PerformanceMonitor();
    themeManager = new ThemeManager();
    galleryManager = new GalleryManager();
    
    // Setup accessibility enhancements
    setupAccessibilityFeatures();
    
    // Log performance after initialization
    setTimeout(() => {
        performanceMonitor.logPerformance();
    }, 2000);
});

// Enhanced Accessibility Features
function setupAccessibilityFeatures() {
    // Add skip link for gallery
    const skipLink = document.createElement('a');
    skipLink.href = '#galleryContainer';
    skipLink.className = 'sr-only sr-only-focusable';
    skipLink.textContent = 'Skip to gallery';
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Enhance keyboard navigation
    document.querySelectorAll('.gallery-image').forEach((img, index) => {
        img.setAttribute('tabindex', '0');
        img.setAttribute('role', 'button');
        
        img.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(img.dataset.fullSrc || img.src, img.alt, index);
            }
        });
    });
}

// Global functions for backward compatibility
function openLightbox(imageSrc, caption, index) {
    const startTime = performanceMonitor?.startTimer('lightboxOpenTimes');
    galleryManager?.openLightbox(imageSrc, caption, index);
    if (startTime && performanceMonitor) {
        performanceMonitor.endTimer('lightboxOpenTimes', startTime);
    }
}

function navigateLightbox(direction) {
    galleryManager?.navigateLightbox(direction);
}

// Enhanced error handling
window.addEventListener('error', (e) => {
    console.error('Gallery Error:', e.error);
});

// Reduced motion support
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.setProperty('--gallery-transition-fast', '0.01ms');
    document.documentElement.style.setProperty('--gallery-transition-medium', '0.01ms');
    document.documentElement.style.setProperty('--gallery-transition-slow', '0.01ms');
}