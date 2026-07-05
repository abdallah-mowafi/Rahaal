(function(){
  const html = document.documentElement;
  const key = 'theme';
  const saved = localStorage.getItem(key);
  if (saved) html.setAttribute('data-theme', saved);
  function syncIcon(){
    const btn = document.getElementById('themeToggle');
    if(!btn) return;
    const icon = btn.querySelector('i');
    const dark = html.getAttribute('data-theme') === 'dark';
    if (icon){
      icon.classList.toggle('bi-moon-stars', !dark);
      icon.classList.toggle('bi-sun', dark);
    }
  }
  syncIcon();
  document.addEventListener('click', function(e){
    const btn = e.target.closest('#themeToggle');
    if(!btn) return;
    const current = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', current);
    localStorage.setItem(key, current);
    syncIcon();
  });

  // Counter animation
  function animateCounter(el){
    const target = parseInt(el.getAttribute('data-count')||'0',10);
    const duration = 1200;
    const start = performance.now();
    const from = 0;
    function frame(now){
      const p = Math.min(1, (now - start) / duration);
      const val = Math.floor(from + (target - from) * (0.5 - Math.cos(Math.PI * p)/2));
      el.textContent = val.toLocaleString();
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function initCounters(){
    const counters = document.querySelectorAll('.counter');
    if ('IntersectionObserver' in window){
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting){ animateCounter(en.target); io.unobserve(en.target); } });
      }, { threshold: .6 });
      counters.forEach(c => io.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }
  document.addEventListener('DOMContentLoaded', initCounters);
})();

// Charts init
(function(){
  function initStatsChart(){
    const canvas = document.getElementById('statsChart');
    if (!canvas || !window.Chart) return;
    const users = +canvas.getAttribute('data-users') || 0;
    const apps = +canvas.getAttribute('data-apps') || 0;
    const testi = +canvas.getAttribute('data-testimonials') || 0;
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Users','Applications','Testimonials'],
        datasets: [{
          label: 'Count',
          data: [users, apps, testi],
          backgroundColor: ['#ce1126','#000000','#ffffff'],
          borderColor: ['#b50f21','#111111','#e5e7eb'],
          borderWidth: 3,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { position: 'bottom', labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--text-color') || '#222' } },
          tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed.toLocaleString()}` } }
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 1200,
          easing: 'easeOutQuart'
        }
      }
    });
  }
  document.addEventListener('DOMContentLoaded', initStatsChart);
})();

// Mini donuts for stats strip
(function(){
  function initMiniDonuts(){
    if (!window.Chart) return;
    const canvases = document.querySelectorAll('canvas.mini-donut');
    canvases.forEach(cv => {
      const val = +cv.getAttribute('data-value') || 0;
      const color = cv.getAttribute('data-color') || '#ce1126';
      const rest = Math.max(0, 100 - (val > 100 ? 100 : val));
      const ctx = cv.getContext('2d');
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Value','Rest'],
          datasets: [{ data: [val, rest], backgroundColor: [color, 'rgba(0,0,0,.08)'], borderWidth: 0 }]
        },
        options: {
          responsive: false,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: { legend: { display:false }, tooltip: { enabled:false } },
          animation: { duration: 900, easing: 'easeOutQuart' }
        }
      });
    });
  }
  document.addEventListener('DOMContentLoaded', initMiniDonuts);
})();

// Auto-translate dynamic DOM text for non-AR cultures
(function(){
  const html = document.documentElement;
  const lang = (html.getAttribute('lang') || 'en').toLowerCase();
  if (lang.startsWith('en')) return; // لا حاجة للترجمة في الإنجليزية (مصدر المحتوى)

  const skipTags = new Set(['script','style','noscript','code','pre','kbd','samp']);
  const cache = new Map();

  function collectTextNodes(root){
    const bag = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node){
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (skipTags.has(p.tagName.toLowerCase())) return NodeFilter.FILTER_REJECT;
        const text = node.nodeValue;
        if (!text || !/\S/.test(text)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n; while((n = walker.nextNode())) bag.push(n);
    return bag;
  }

  async function translateBatch(texts){
    // dedupe and use cache
    const distinct = [];
    for (const t of texts){
      const key = t.trim();
      if (!key) continue;
      if (cache.has(key)) continue;
      if (!distinct.includes(key)) distinct.push(key);
    }
    if (distinct.length === 0) return {};
    const res = await fetch('/Localization/TranslateBatch', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: distinct })
    });
    if (!res.ok) return {};
    const data = await res.json();
    const map = data && data.map ? data.map : data.Map || {};
    for (const [k,v] of Object.entries(map)) cache.set(k, v);
    return map;
  }

  async function processRoot(root){
    const nodes = collectTextNodes(root);
    if (nodes.length === 0) return;
    const originals = nodes.map(n => n.nodeValue.trim()).filter(Boolean);
    await translateBatch(originals);
    for (const node of nodes){
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const leading = raw.startsWith(' ') ? ' ' : '';
      const trailing = raw.endsWith(' ') ? ' ' : '';
      const tr = cache.get(trimmed);
      if (tr && tr !== trimmed) node.nodeValue = leading + tr + trailing;
    }
  }

  // Initial pass
  document.addEventListener('DOMContentLoaded', function(){
    processRoot(document.body).catch(()=>{});
  });

  // Observe changes
  const mo = new MutationObserver(muts => {
    for (const m of muts){
      if (m.type === 'childList'){
        m.addedNodes.forEach(n => {
          if (n.nodeType === Node.TEXT_NODE){ processRoot(n.parentNode).catch(()=>{}); }
          else if (n.nodeType === Node.ELEMENT_NODE){ processRoot(n).catch(()=>{}); }
        });
      } else if (m.type === 'characterData' && m.target && m.target.nodeType === Node.TEXT_NODE){
        processRoot(m.target.parentNode).catch(()=>{});
      }
    }
  });
  try{
    mo.observe(document.body, { childList: true, characterData: true, subtree: true });
  }catch(_){ /* ignore */ }
})();

// ================= Ads Carousel Slider =================
(function(){
  let currentIndex = 0;
  let ads = [];
  let autoSlideInterval;
  
  // University ads data with local images
  const sampleAds = [
    { id: 1, image: '/images/uni1.jpeg', title: 'جامعة 1' },
    { id: 2, image: '/images/uni2.jpeg', title: 'جامعة 2' },
    { id: 3, image: '/images/uni3.jpeg', title: 'جامعة 3' },
    { id: 4, image: '/images/uni4.jpeg', title: 'جامعة 4' },
    { id: 5, image: '/images/uni5.jpeg', title: 'جامعة 5' },
    { id: 6, image: '/images/uni6.webp', title: 'جامعة 6' },
    { id: 7, image: '/images/uni7.jpeg', title: 'جامعة 7' },
    { id: 8, image: '/images/uni8.jpeg', title: 'جامعة 8' },
    { id: 9, image: '/images/uni9.jpeg', title: 'جامعة 9' },
    { id: 10, image: '/images/uni10.jpeg', title: 'جامعة 10' },
    { id: 11, image: '/images/uni11.jpeg', title: 'جامعة 11' }
  ];
  
  function initAdsSlider(){
    const slider = document.getElementById('adsSlider');
    const dotsContainer = document.getElementById('sliderDots');
    
    if (!slider || !dotsContainer) return;
    
    ads = sampleAds; // Replace with actual data
    
    // Create ad cards
    slider.innerHTML = '';
    ads.forEach((ad, index) => {
      const card = document.createElement('div');
      card.className = 'ad-card';
      card.innerHTML = `
        <div class="ad-card-inner">
          <img src="${ad.image}" alt="${ad.title}" class="ad-image" loading="lazy">
        </div>
      `;
      card.addEventListener('click', () => {
        currentIndex = index;
        updateSlider();
        resetAutoSlide();
      });
      slider.appendChild(card);
    });
    
    // Create dots
    dotsContainer.innerHTML = '';
    ads.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.className = 'dot';
      dot.addEventListener('click', () => {
        currentIndex = index;
        updateSlider();
        resetAutoSlide();
      });
      dotsContainer.appendChild(dot);
    });
    
    updateSlider();
    startAutoSlide();
  }
  
  function updateSlider(){
    const cards = document.querySelectorAll('.ad-card');
    const dots = document.querySelectorAll('.dot');
    const totalCards = cards.length;
    
    if (totalCards === 0) return;
    
    cards.forEach((card, index) => {
      card.classList.remove('active', 'prev', 'next', 'far-prev', 'far-next', 'hidden');
      
      const diff = index - currentIndex;
      
      if (diff === 0) {
        card.classList.add('active');
      } else if (diff === -1 || (currentIndex === 0 && index === totalCards - 1)) {
        card.classList.add('prev');
      } else if (diff === 1 || (currentIndex === totalCards - 1 && index === 0)) {
        card.classList.add('next');
      } else if (diff === -2 || (currentIndex <= 1 && index >= totalCards - 2 + currentIndex)) {
        card.classList.add('far-prev');
      } else if (diff === 2 || (currentIndex >= totalCards - 2 && index <= 1 + (currentIndex - (totalCards - 2)))) {
        card.classList.add('far-next');
      } else {
        card.classList.add('hidden');
      }
    });
    
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }
  
  function startAutoSlide(){
    autoSlideInterval = setInterval(() => {
      moveSlider(1);
    }, 5000); // Auto slide every 5 seconds
  }
  
  function resetAutoSlide(){
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }
  
  window.moveSlider = function(direction){
    const totalCards = ads.length;
    if (totalCards === 0) return;
    
    currentIndex = (currentIndex + direction + totalCards) % totalCards;
    updateSlider();
    resetAutoSlide();
  };
  
  document.addEventListener('DOMContentLoaded', initAdsSlider);
  
  // Pause auto-slide on hover
  document.addEventListener('DOMContentLoaded', () => {
    const sliderWrapper = document.querySelector('.ads-slider-wrapper');
    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
      sliderWrapper.addEventListener('mouseleave', startAutoSlide);
    }
  });
})();

// ================= About Page Ads Carousel =================
(function(){
  let currentIndex = 0;
  let ads = [];
  let autoSlideInterval;
  
  // About page ads data (ad1.jpg to ad6.jpg)
  const aboutAds = [
    { id: 1, image: '/images/ad1.jpg', title: 'إعلان 1' },
    { id: 2, image: '/images/ad2.jpg', title: 'إعلان 2' },
    { id: 3, image: '/images/ad3.jpg', title: 'إعلان 3' },
    { id: 4, image: '/images/ad4.jpg', title: 'إعلان 4' },
    { id: 5, image: '/images/ad5.jpg', title: 'إعلان 5' },
    { id: 6, image: '/images/ad6.jpg', title: 'إعلان 6' }
  ];
  
  function initAboutAdsSlider(){
    const slider = document.getElementById('aboutAdsSlider');
    const dotsContainer = document.getElementById('aboutSliderDots');
    
    if (!slider || !dotsContainer) return;
    
    ads = aboutAds;
    
    // Create ad cards
    slider.innerHTML = '';
    ads.forEach((ad, index) => {
      const card = document.createElement('div');
      card.className = 'ad-card';
      card.innerHTML = `
        <div class="ad-card-inner">
          <img src="${ad.image}" alt="${ad.title}" class="ad-image" loading="lazy">
        </div>
      `;
      card.addEventListener('click', () => {
        currentIndex = index;
        updateAboutSlider();
        resetAboutAutoSlide();
      });
      slider.appendChild(card);
    });
    
    // Create dots
    dotsContainer.innerHTML = '';
    ads.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.className = 'dot';
      dot.addEventListener('click', () => {
        currentIndex = index;
        updateAboutSlider();
        resetAboutAutoSlide();
      });
      dotsContainer.appendChild(dot);
    });
    
    updateAboutSlider();
    startAboutAutoSlide();
  }
  
  function updateAboutSlider(){
    const cards = document.querySelectorAll('#aboutAdsSlider .ad-card');
    const dots = document.querySelectorAll('#aboutSliderDots .dot');
    const totalCards = cards.length;
    
    if (totalCards === 0) return;
    
    cards.forEach((card, index) => {
      card.classList.remove('active', 'prev', 'next', 'far-prev', 'far-next', 'hidden');
      
      const diff = index - currentIndex;
      
      if (diff === 0) {
        card.classList.add('active');
      } else if (diff === -1 || (currentIndex === 0 && index === totalCards - 1)) {
        card.classList.add('prev');
      } else if (diff === 1 || (currentIndex === totalCards - 1 && index === 0)) {
        card.classList.add('next');
      } else if (diff === -2 || (currentIndex <= 1 && index >= totalCards - 2 + currentIndex)) {
        card.classList.add('far-prev');
      } else if (diff === 2 || (currentIndex >= totalCards - 2 && index <= 1 + (currentIndex - (totalCards - 2)))) {
        card.classList.add('far-next');
      } else {
        card.classList.add('hidden');
      }
    });
    
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }
  
  function startAboutAutoSlide(){
    autoSlideInterval = setInterval(() => {
      moveAboutSlider(1);
    }, 5000);
  }
  
  function resetAboutAutoSlide(){
    clearInterval(autoSlideInterval);
    startAboutAutoSlide();
  }
  
  window.moveAboutSlider = function(direction){
    const totalCards = ads.length;
    if (totalCards === 0) return;
    
    currentIndex = (currentIndex + direction + totalCards) % totalCards;
    updateAboutSlider();
    resetAboutAutoSlide();
  };
  
  document.addEventListener('DOMContentLoaded', initAboutAdsSlider);
  
  // Pause auto-slide on hover
  document.addEventListener('DOMContentLoaded', () => {
    const sliderWrapper = document.querySelectorAll('.ads-slider-wrapper')[1]; // Second one for About page
    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
      sliderWrapper.addEventListener('mouseleave', startAboutAutoSlide);
    }
  });
})();

// ================= Circular Statistics Animation =================
document.addEventListener('DOMContentLoaded', () => {
  const circleProgressElements = document.querySelectorAll('.circle-progress');
  
  const animateCircle = (circle) => {
    const count = parseInt(circle.getAttribute('data-count')) || 0;
    const max = parseInt(circle.getAttribute('data-max')) || 100;
    const percentage = Math.min((count / max) * 100, 100);
    
    // Calculate stroke-dashoffset (534 is circumference for r=85)
    const circumference = 534;
    const offset = circumference - (circumference * percentage) / 100;
    
    // Animate
    setTimeout(() => {
      circle.style.strokeDashoffset = offset;
    }, 100);
  };
  
  // Use IntersectionObserver to animate when visible
  if (circleProgressElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCircle(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    
    circleProgressElements.forEach(circle => {
      observer.observe(circle);
    });
  }
});
