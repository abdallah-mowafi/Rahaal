// تأثيرات متحركة لصفحة من نحن
document.addEventListener('DOMContentLoaded', function() {
    
    // تأثير الكتابة المتحركة
    function initTypingAnimation() {
        const typingElements = document.querySelectorAll('.typing-text');
        
        typingElements.forEach((element, index) => {
            const text = element.getAttribute('data-text') || element.textContent;
            element.textContent = '';
            element.style.width = '0';
            
            setTimeout(() => {
                typeText(element, text, 50);
            }, index * 1000);
        });
    }
    
    function typeText(element, text, speed) {
        let i = 0;
        element.style.width = 'auto';
        element.style.borderRight = '3px solid #2c5aa0';
        
        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
                // إزالة المؤشر بعد انتهاء الكتابة
                setTimeout(() => {
                    element.style.borderRight = 'none';
                }, 1000);
            }
        }, speed);
    }
    
    // تأثير الظهور عند التمرير
    function initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0) translateX(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // مراقبة العناصر المتحركة
        const animatedElements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .service-card, .advantage-item');
        animatedElements.forEach(el => {
            observer.observe(el);
        });
    }
    
    // تأثير التمرير السلس للأقسام
    function initSmoothScrolling() {
        const sections = document.querySelectorAll('.about-content-enhanced section');
        
        sections.forEach((section, index) => {
            section.style.opacity = '0';
            section.style.transform = 'translateY(30px)';
            section.style.transition = 'all 0.6s ease-out';
            
            setTimeout(() => {
                section.style.opacity = '1';
                section.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }
    
    // تأثير التحويم على البطاقات
    function initCardHoverEffects() {
        const cards = document.querySelectorAll('.service-card, .advantage-item');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-10px) scale(1.02)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0) scale(1)';
            });
        });
    }
    
    // تأثير الأرقام المتحركة
    function initCounterAnimation() {
        const numbers = document.querySelectorAll('.advantage-number');
        
        numbers.forEach(number => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateNumber(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            observer.observe(number);
        });
    }
    
    function animateNumber(element) {
        const finalNumber = element.textContent;
        element.textContent = '00';
        
        setTimeout(() => {
            element.textContent = finalNumber;
            element.style.transform = 'scale(1.2)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
            }, 300);
        }, 500);
    }
    
    // تأثير الجسيمات في الخلفية (اختياري)
    function initParticleEffect() {
        const heroSection = document.querySelector('.hero-section');
        if (!heroSection) return;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: 4px;
                height: 4px;
                background: rgba(44, 90, 160, 0.3);
                border-radius: 50%;
                pointer-events: none;
                animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 2}s;
            `;
            heroSection.appendChild(particle);
        }
        
        // إضافة CSS للجسيمات
        const style = document.createElement('style');
        style.textContent = `
            .hero-section { position: relative; overflow: hidden; }
            @keyframes float {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-20px) rotate(180deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // تشغيل جميع التأثيرات
    initTypingAnimation();
    initScrollAnimations();
    initSmoothScrolling();
    initCardHoverEffects();
    initCounterAnimation();
    initParticleEffect();
    
    // تأثير إضافي للتحميل
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 500);
});

// تأثيرات إضافية للتفاعل
document.addEventListener('mousemove', function(e) {
    const cards = document.querySelectorAll('.service-card, .advantage-item');
    
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
        } else {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
        }
    });
});