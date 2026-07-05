/**
 * ParticleSystem - Dynamic particle effects with Canvas API
 * Implements red and crimson colored particles with configurable properties
 * Optimized for 60fps performance with accessibility support
 */
class ParticleSystem {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.isRunning = false;
        this.lastTime = 0;
        this.fps = 60;
        this.frameCount = 0;
        this.fpsTime = 0;
        
        // Default configuration
        this.options = {
            count: 50,
            colors: ['#DC143C', '#B22222'], // Red and Crimson
            size: { min: 1, max: 3 },
            speed: { min: 0.5, max: 2 },
            opacity: { min: 0.2, max: 0.8 },
            connectionDistance: 100,
            showConnections: true,
            reducedMotion: false,
            ...options
        };
        
        // Check for reduced motion preference
        this.checkReducedMotion();
        
        // Initialize the system
        this.init();
    }
    
    /**
     * Check for reduced motion accessibility preference
     */
    checkReducedMotion() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.options.reducedMotion = true;
            this.options.count = Math.min(this.options.count, 10); // Reduce particle count
            this.options.speed.max = Math.min(this.options.speed.max, 0.5); // Slower movement
        }
        
        // Listen for changes in motion preference
        if (window.matchMedia) {
            window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
                this.options.reducedMotion = e.matches;
                if (e.matches) {
                    this.options.count = Math.min(this.options.count, 10);
                    this.options.speed.max = Math.min(this.options.speed.max, 0.5);
                    this.recreateParticles();
                }
            });
        }
    }
    
    /**
     * Initialize the particle system
     */
    init() {
        this.resize();
        this.createParticles();
        
        // Handle window resize
        window.addEventListener('resize', () => this.resize());
        
        // Start animation if not in reduced motion mode
        if (!this.options.reducedMotion) {
            this.start();
        }
    }
    
    /**
     * Resize canvas to match container
     */
    resize() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        // Recreate particles with new dimensions
        if (this.particles.length > 0) {
            this.createParticles();
        }
    }
    
    /**
     * Create particles with random properties
     */
    createParticles() {
        this.particles = [];
        const rect = this.canvas.getBoundingClientRect();
        
        for (let i = 0; i < this.options.count; i++) {
            this.particles.push(this.createParticle(rect.width, rect.height));
        }
    }
    
    /**
     * Create a single particle with random properties
     */
    createParticle(width, height) {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * (this.options.size.max - this.options.size.min) + this.options.size.min,
            speedX: (Math.random() - 0.5) * this.options.speed.max * 2,
            speedY: (Math.random() - 0.5) * this.options.speed.max * 2,
            opacity: Math.random() * (this.options.opacity.max - this.options.opacity.min) + this.options.opacity.min,
            color: this.options.colors[Math.floor(Math.random() * this.options.colors.length)],
            life: 1.0,
            decay: Math.random() * 0.01 + 0.005
        };
    }
    
    /**
     * Recreate particles (useful for configuration changes)
     */
    recreateParticles() {
        this.createParticles();
    }
    
    /**
     * Start the animation loop
     */
    start() {
        if (!this.isRunning && !this.options.reducedMotion) {
            this.isRunning = true;
            this.lastTime = performance.now();
            this.animate();
        }
    }
    
    /**
     * Stop the animation loop
     */
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.isRunning = false;
    }
    
    /**
     * Main animation loop with 60fps optimization
     */
    animate(currentTime = performance.now()) {
        if (!this.isRunning) return;
        
        const deltaTime = currentTime - this.lastTime;
        
        // Target 60fps (16.67ms per frame)
        if (deltaTime >= 16.67) {
            this.update(deltaTime);
            this.render();
            
            this.lastTime = currentTime;
            
            // Calculate FPS for performance monitoring
            this.frameCount++;
            this.fpsTime += deltaTime;
            
            if (this.fpsTime >= 1000) {
                this.fps = Math.round((this.frameCount * 1000) / this.fpsTime);
                this.frameCount = 0;
                this.fpsTime = 0;
                
                // Performance optimization: reduce particles if FPS drops below 30
                if (this.fps < 30 && this.options.count > 20) {
                    this.options.count = Math.max(20, this.options.count - 5);
                    this.recreateParticles();
                }
            }
        }
        
        this.animationId = requestAnimationFrame((time) => this.animate(time));
    }
    
    /**
     * Update particle positions and properties
     */
    update(deltaTime) {
        const rect = this.canvas.getBoundingClientRect();
        const timeMultiplier = deltaTime / 16.67; // Normalize to 60fps
        
        this.particles.forEach((particle, index) => {
            // Update position
            particle.x += particle.speedX * timeMultiplier;
            particle.y += particle.speedY * timeMultiplier;
            
            // Boundary collision detection with bounce
            if (particle.x <= 0 || particle.x >= rect.width) {
                particle.speedX *= -0.8; // Add some energy loss on bounce
                particle.x = Math.max(0, Math.min(rect.width, particle.x));
            }
            
            if (particle.y <= 0 || particle.y >= rect.height) {
                particle.speedY *= -0.8;
                particle.y = Math.max(0, Math.min(rect.height, particle.y));
            }
            
            // Update life and opacity
            particle.life -= particle.decay * timeMultiplier;
            particle.opacity = Math.max(0, particle.life * this.options.opacity.max);
            
            // Respawn particle if it's too faded
            if (particle.life <= 0) {
                this.particles[index] = this.createParticle(rect.width, rect.height);
            }
        });
    }
    
    /**
     * Render particles and connections
     */
    render() {
        const rect = this.canvas.getBoundingClientRect();
        
        // Clear canvas
        this.ctx.clearRect(0, 0, rect.width, rect.height);
        
        // Draw connections between nearby particles
        if (this.options.showConnections && !this.options.reducedMotion) {
            this.drawConnections();
        }
        
        // Draw particles
        this.particles.forEach(particle => {
            this.drawParticle(particle);
        });
    }
    
    /**
     * Draw connections between nearby particles
     */
    drawConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const particle1 = this.particles[i];
                const particle2 = this.particles[j];
                
                const dx = particle1.x - particle2.x;
                const dy = particle1.y - particle2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.options.connectionDistance) {
                    const opacity = (1 - distance / this.options.connectionDistance) * 0.3;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle1.x, particle1.y);
                    this.ctx.lineTo(particle2.x, particle2.y);
                    this.ctx.strokeStyle = `rgba(220, 20, 60, ${opacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }
    }
    
    /**
     * Draw a single particle
     */
    drawParticle(particle) {
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        
        // Create gradient for particle
        const gradient = this.ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, particle.size
        );
        
        const color = this.hexToRgb(particle.color);
        gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${particle.opacity})`);
        gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }
    
    /**
     * Convert hex color to RGB
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 220, g: 20, b: 60 }; // Default to red
    }
    
    /**
     * Update configuration options
     */
    updateOptions(newOptions) {
        this.options = { ...this.options, ...newOptions };
        this.recreateParticles();
    }
    
    /**
     * Get current FPS for performance monitoring
     */
    getFPS() {
        return this.fps;
    }
    
    /**
     * Get particle count
     */
    getParticleCount() {
        return this.particles.length;
    }
    
    /**
     * Enable or disable the particle system
     */
    setEnabled(enabled) {
        if (enabled && !this.options.reducedMotion) {
            this.start();
        } else {
            this.stop();
            // Clear canvas when disabled
            const rect = this.canvas.getBoundingClientRect();
            this.ctx.clearRect(0, 0, rect.width, rect.height);
        }
    }
    
    /**
     * Cleanup resources
     */
    destroy() {
        this.stop();
        window.removeEventListener('resize', this.resize);
        this.particles = [];
        this.canvas = null;
        this.ctx = null;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParticleSystem;
}