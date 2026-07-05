/**
 * User Experience Validator
 * Validates animation effectiveness for professional appearance perception
 * Measures user engagement, task completion, and perceived performance
 */

class UserExperienceValidator {
    constructor() {
        this.userInteractions = new Map();
        this.engagementMetrics = new Map();
        this.taskCompletionData = new Map();
        this.perceivedPerformance = new Map();
        this.userFeedback = new Map();
        this.heatmapData = [];
        this.scrollBehavior = [];
        this.clickPatterns = [];
        
        this.init();
    }

    init() {
        console.log('User Experience Validator initialized');
        this.setupInteractionTracking();
        this.setupEngagementMetrics();
        this.setupPerformancePerception();
        this.setupUserFeedbackCollection();
        this.createUXTestInterface();
    }

    /**
     * Setup interaction tracking
     */
    setupInteractionTracking() {
        // Track mouse movements for heatmap
        document.addEventListener('mousemove', (event) => {
            this.trackMouseMovement(event);
        });

        // Track clicks
        document.addEventListener('click', (event) => {
            this.trackClick(event);
        });

        // Track scroll behavior
        document.addEventListener('scroll', (event) => {
            this.trackScroll(event);
        });

        // Track hover interactions
        document.addEventListener('mouseover', (event) => {
            this.trackHover(event);
        });

        // Track focus interactions
        document.addEventListener('focusin', (event) => {
            this.trackFocus(event);
        });

        // Track form interactions
        document.addEventListener('input', (event) => {
            this.trackFormInteraction(event);
        });

        // Track page visibility changes
        document.addEventListener('visibilitychange', () => {
            this.trackVisibilityChange();
        });
    }

    /**
     * Track mouse movement for heatmap generation
     */
    trackMouseMovement(event) {
        const now = Date.now();
        
        // Throttle mouse tracking to avoid performance issues
        if (!this.lastMouseTrack || now - this.lastMouseTrack > 100) {
            this.heatmapData.push({
                x: event.clientX,
                y: event.clientY,
                timestamp: now,
                viewport: {
                    width: window.innerWidth,
                    height: window.innerHeight
                }
            });
            
            // Keep only last 1000 points
            if (this.heatmapData.length > 1000) {
                this.heatmapData.shift();
            }
            
            this.lastMouseTrack = now;
        }
    }

    /**
     * Track click interactions
     */
    trackClick(event) {
        const target = event.target;
        const clickData = {
            timestamp: Date.now(),
            element: {
                tagName: target.tagName,
                className: target.className,
                id: target.id,
                textContent: target.textContent?.substring(0, 50)
            },
            position: {
                x: event.clientX,
                y: event.clientY
            },
            isAnimated: this.isElementAnimated(target),
            animationState: this.getAnimationState(target)
        };

        this.clickPatterns.push(clickData);
        
        // Analyze click effectiveness
        this.analyzeClickEffectiveness(clickData);
    }

    /**
     * Track scroll behavior
     */
    trackScroll(event) {
        const scrollData = {
            timestamp: Date.now(),
            scrollY: window.scrollY,
            scrollX: window.scrollX,
            direction: this.getScrollDirection(),
            speed: this.getScrollSpeed(),
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        };

        this.scrollBehavior.push(scrollData);
        
        // Keep only last 100 scroll events
        if (this.scrollBehavior.length > 100) {
            this.scrollBehavior.shift();
        }
        
        // Analyze scroll engagement
        this.analyzeScrollEngagement(scrollData);
    }

    /**
     * Track hover interactions
     */
    trackHover(event) {
        const target = event.target;
        
        if (target.classList.contains('service-card') || 
            target.classList.contains('btn-interactive') ||
            target.closest('.service-card') ||
            target.closest('.btn-interactive')) {
            
            const hoverData = {
                timestamp: Date.now(),
                element: target.tagName,
                className: target.className,
                hasAnimation: this.isElementAnimated(target),
                animationType: this.getAnimationType(target)
            };
            
            this.trackInteraction('hover', hoverData);
        }
    }

    /**
     * Track focus interactions
     */
    trackFocus(event) {
        const target = event.target;
        
        const focusData = {
            timestamp: Date.now(),
            element: target.tagName,
            className: target.className,
            method: this.getFocusMethod(), // keyboard vs mouse
            hasVisibleFocus: this.hasVisibleFocusIndicator(target)
        };
        
        this.trackInteraction('focus', focusData);
    }

    /**
     * Track form interactions
     */
    trackFormInteraction(event) {
        const target = event.target;
        
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
            const formData = {
                timestamp: Date.now(),
                element: target.tagName,
                type: target.type,
                hasAnimation: this.hasInputAnimation(target),
                completionTime: this.calculateFormCompletionTime(target)
            };
            
            this.trackInteraction('form', formData);
        }
    }

    /**
     * Track visibility changes
     */
    trackVisibilityChange() {
        const visibilityData = {
            timestamp: Date.now(),
            hidden: document.hidden,
            visibilityState: document.visibilityState,
            sessionDuration: this.calculateSessionDuration()
        };
        
        this.trackInteraction('visibility', visibilityData);
    }

    /**
     * Setup engagement metrics tracking
     */
    setupEngagementMetrics() {
        this.sessionStartTime = Date.now();
        
        // Track time spent on page
        setInterval(() => {
            this.updateEngagementMetrics();
        }, 5000); // Update every 5 seconds
        
        // Track bounce rate indicators
        this.setupBounceRateTracking();
        
        // Track interaction depth
        this.setupInteractionDepthTracking();
    }

    /**
     * Update engagement metrics
     */
    updateEngagementMetrics() {
        const now = Date.now();
        const timeOnPage = now - this.sessionStartTime;
        
        this.engagementMetrics.set('timeOnPage', timeOnPage);
        this.engagementMetrics.set('interactionCount', this.getTotalInteractionCount());
        this.engagementMetrics.set('scrollDepth', this.calculateScrollDepth());
        this.engagementMetrics.set('clickThroughRate', this.calculateClickThroughRate());
        this.engagementMetrics.set('animationEngagement', this.calculateAnimationEngagement());
    }

    /**
     * Setup bounce rate tracking
     */
    setupBounceRateTracking() {
        let hasEngaged = false;
        
        const engagementEvents = ['click', 'scroll', 'keydown', 'mousemove'];
        
        engagementEvents.forEach(eventType => {
            document.addEventListener(eventType, () => {
                if (!hasEngaged) {
                    hasEngaged = true;
                    this.engagementMetrics.set('bounced', false);
                    this.engagementMetrics.set('engagementTime', Date.now() - this.sessionStartTime);
                }
            }, { once: true });
        });
        
        // Set bounce after 10 seconds of no interaction
        setTimeout(() => {
            if (!hasEngaged) {
                this.engagementMetrics.set('bounced', true);
            }
        }, 10000);
    }

    /**
     * Setup interaction depth tracking
     */
    setupInteractionDepthTracking() {
        const interactionTargets = [
            '.service-card',
            '.btn-interactive',
            '.hero-section',
            'a[href]',
            'button'
        ];
        
        interactionTargets.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                element.addEventListener('click', () => {
                    this.trackInteractionDepth(selector);
                });
            });
        });
    }

    /**
     * Track interaction depth
     */
    trackInteractionDepth(selector) {
        const currentDepth = this.engagementMetrics.get('interactionDepth') || new Map();
        const count = currentDepth.get(selector) || 0;
        currentDepth.set(selector, count + 1);
        this.engagementMetrics.set('interactionDepth', currentDepth);
    }

    /**
     * Setup performance perception tracking
     */
    setupPerformancePerception() {
        // Track perceived loading time
        this.trackPerceivedLoadingTime();
        
        // Track animation smoothness perception
        this.trackAnimationSmoothness();
        
        // Track responsiveness perception
        this.trackResponsivenessPerception();
    }

    /**
     * Track perceived loading time
     */
    trackPerceivedLoadingTime() {
        const startTime = performance.now();
        
        // Wait for animations to start
        setTimeout(() => {
            const animationsStarted = this.areAnimationsActive();
            const perceivedLoadTime = performance.now() - startTime;
            
            this.perceivedPerformance.set('loadTime', {
                actual: perceivedLoadTime,
                animationsStarted: animationsStarted,
                perceived: animationsStarted ? perceivedLoadTime : perceivedLoadTime * 1.5
            });
        }, 1000);
    }

    /**
     * Track animation smoothness perception
     */
    trackAnimationSmoothness() {
        let frameCount = 0;
        let lastTime = performance.now();
        let fpsHistory = [];
        
        const trackFrame = () => {
            const currentTime = performance.now();
            frameCount++;
            
            if (currentTime - lastTime >= 1000) {
                const fps = (frameCount * 1000) / (currentTime - lastTime);
                fpsHistory.push(fps);
                
                if (fpsHistory.length > 10) {
                    fpsHistory.shift();
                }
                
                const avgFPS = fpsHistory.reduce((a, b) => a + b) / fpsHistory.length;
                const smoothness = this.calculateSmoothnessScore(avgFPS);
                
                this.perceivedPerformance.set('smoothness', {
                    fps: avgFPS,
                    score: smoothness,
                    perception: this.getSmoothnessPerception(smoothness)
                });
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(trackFrame);
        };
        
        trackFrame();
    }

    /**
     * Track responsiveness perception
     */
    trackResponsivenessPerception() {
        const interactionTimes = [];
        
        document.addEventListener('click', (event) => {
            const startTime = performance.now();
            
            // Measure time to visual feedback
            requestAnimationFrame(() => {
                const responseTime = performance.now() - startTime;
                interactionTimes.push(responseTime);
                
                if (interactionTimes.length > 20) {
                    interactionTimes.shift();
                }
                
                const avgResponseTime = interactionTimes.reduce((a, b) => a + b) / interactionTimes.length;
                const responsivenessScore = this.calculateResponsivenessScore(avgResponseTime);
                
                this.perceivedPerformance.set('responsiveness', {
                    averageTime: avgResponseTime,
                    score: responsivenessScore,
                    perception: this.getResponsivenessPerception(responsivenessScore)
                });
            });
        });
    }

    /**
     * Setup user feedback collection
     */
    setupUserFeedbackCollection() {
        // Create feedback collection interface
        this.createFeedbackInterface();
        
        // Track implicit feedback through behavior
        this.trackImplicitFeedback();
    }

    /**
     * Create feedback collection interface
     */
    createFeedbackInterface() {
        // Only create in development or with specific parameter
        if (window.location.hostname === 'localhost' || window.location.search.includes('feedback=true')) {
            this.createFeedbackPanel();
        }
    }

    /**
     * Create feedback panel
     */
    createFeedbackPanel() {
        const panel = document.createElement('div');
        panel.id = 'ux-feedback-panel';
        panel.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 300px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-family: Arial, sans-serif;
            font-size: 14px;
            z-index: 10000;
            display: none;
        `;

        panel.innerHTML = `
            <h3>Animation Feedback</h3>
            <div style="margin-bottom: 15px;">
                <label>How do the animations feel?</label><br>
                <input type="radio" name="animation-feel" value="smooth"> Smooth<br>
                <input type="radio" name="animation-feel" value="choppy"> Choppy<br>
                <input type="radio" name="animation-feel" value="distracting"> Distracting<br>
                <input type="radio" name="animation-feel" value="professional"> Professional
            </div>
            <div style="margin-bottom: 15px;">
                <label>Performance perception:</label><br>
                <input type="radio" name="performance" value="fast"> Fast<br>
                <input type="radio" name="performance" value="normal"> Normal<br>
                <input type="radio" name="performance" value="slow"> Slow
            </div>
            <div style="margin-bottom: 15px;">
                <label>Overall impression:</label><br>
                <select id="overall-impression">
                    <option value="">Select...</option>
                    <option value="very-positive">Very Positive</option>
                    <option value="positive">Positive</option>
                    <option value="neutral">Neutral</option>
                    <option value="negative">Negative</option>
                    <option value="very-negative">Very Negative</option>
                </select>
            </div>
            <button id="submit-feedback">Submit Feedback</button>
            <button id="close-feedback" style="margin-left: 10px;">Close</button>
        `;

        document.body.appendChild(panel);

        // Setup event listeners
        document.getElementById('submit-feedback').addEventListener('click', () => {
            this.collectFeedback();
        });

        document.getElementById('close-feedback').addEventListener('click', () => {
            panel.style.display = 'none';
        });

        // Show panel after 30 seconds
        setTimeout(() => {
            panel.style.display = 'block';
        }, 30000);

        this.feedbackPanel = panel;
    }

    /**
     * Collect user feedback
     */
    collectFeedback() {
        const animationFeel = document.querySelector('input[name="animation-feel"]:checked')?.value;
        const performance = document.querySelector('input[name="performance"]:checked')?.value;
        const overallImpression = document.getElementById('overall-impression').value;

        const feedback = {
            timestamp: Date.now(),
            animationFeel: animationFeel,
            performance: performance,
            overallImpression: overallImpression,
            sessionData: {
                timeOnPage: Date.now() - this.sessionStartTime,
                interactions: this.getTotalInteractionCount(),
                scrollDepth: this.calculateScrollDepth()
            }
        };

        this.userFeedback.set('explicit', feedback);
        
        console.log('User feedback collected:', feedback);
        
        // Hide panel
        this.feedbackPanel.style.display = 'none';
        
        // Show thank you message
        this.showThankYouMessage();
    }

    /**
     * Show thank you message
     */
    showThankYouMessage() {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px;
            border-radius: 5px;
            font-family: Arial, sans-serif;
            z-index: 10001;
        `;
        message.textContent = 'Thank you for your feedback!';
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            document.body.removeChild(message);
        }, 3000);
    }

    /**
     * Track implicit feedback through behavior
     */
    trackImplicitFeedback() {
        // Track rapid scrolling (possible frustration)
        this.trackRapidScrolling();
        
        // Track click frustration
        this.trackClickFrustration();
        
        // Track page abandonment patterns
        this.trackAbandonmentPatterns();
    }

    /**
     * Track rapid scrolling
     */
    trackRapidScrolling() {
        let rapidScrollCount = 0;
        let lastScrollTime = 0;
        
        document.addEventListener('scroll', () => {
            const now = Date.now();
            
            if (now - lastScrollTime < 100) { // Very fast scrolling
                rapidScrollCount++;
            } else {
                rapidScrollCount = Math.max(0, rapidScrollCount - 1);
            }
            
            if (rapidScrollCount > 10) {
                this.userFeedback.set('rapidScrolling', {
                    detected: true,
                    timestamp: now,
                    possibleFrustration: true
                });
            }
            
            lastScrollTime = now;
        });
    }

    /**
     * Track click frustration
     */
    trackClickFrustration() {
        let clickCount = 0;
        let lastClickTime = 0;
        
        document.addEventListener('click', (event) => {
            const now = Date.now();
            
            if (now - lastClickTime < 500) { // Rapid clicking
                clickCount++;
            } else {
                clickCount = 0;
            }
            
            if (clickCount > 3) {
                this.userFeedback.set('clickFrustration', {
                    detected: true,
                    timestamp: now,
                    element: event.target.tagName,
                    possibleIssue: 'Unresponsive element or unclear interaction'
                });
            }
            
            lastClickTime = now;
        });
    }

    /**
     * Track abandonment patterns
     */
    trackAbandonmentPatterns() {
        let inactivityTimer;
        
        const resetInactivityTimer = () => {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                this.userFeedback.set('inactivity', {
                    timestamp: Date.now(),
                    duration: 30000, // 30 seconds of inactivity
                    possibleAbandonment: true
                });
            }, 30000);
        };
        
        ['click', 'scroll', 'mousemove', 'keydown'].forEach(eventType => {
            document.addEventListener(eventType, resetInactivityTimer);
        });
        
        resetInactivityTimer();
    }

    /**
     * Create UX test interface
     */
    createUXTestInterface() {
        // Only create in development environment
        if (window.location.hostname === 'localhost' || window.location.search.includes('debug=true')) {
            this.createUXPanel();
        }
    }

    /**
     * Create UX test panel
     */
    createUXPanel() {
        const panel = document.createElement('div');
        panel.id = 'ux-test-panel';
        panel.style.cssText = `
            position: fixed;
            top: 50%;
            right: 10px;
            transform: translateY(-50%);
            width: 300px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 15px;
            border-radius: 8px;
            font-family: monospace;
            font-size: 12px;
            z-index: 10000;
            display: none;
            max-height: 80vh;
            overflow-y: auto;
        `;

        panel.innerHTML = `
            <h3>UX Validator</h3>
            <div id="ux-metrics">
                <div>Time on Page: <span id="time-on-page">--</span>s</div>
                <div>Interactions: <span id="interaction-count">--</span></div>
                <div>Scroll Depth: <span id="scroll-depth">--</span>%</div>
                <div>Animation Engagement: <span id="animation-engagement">--</span>%</div>
            </div>
            <div style="margin-top: 10px;">
                <button id="generate-heatmap">Generate Heatmap</button>
                <button id="analyze-engagement">Analyze Engagement</button>
                <button id="test-task-completion">Test Task Completion</button>
                <button id="export-ux-data">Export UX Data</button>
            </div>
            <div id="ux-results" style="margin-top: 10px; font-size: 10px; max-height: 200px; overflow-y: auto;"></div>
        `;

        document.body.appendChild(panel);

        // Setup event listeners
        document.getElementById('generate-heatmap').addEventListener('click', () => this.generateHeatmap());
        document.getElementById('analyze-engagement').addEventListener('click', () => this.analyzeEngagement());
        document.getElementById('test-task-completion').addEventListener('click', () => this.testTaskCompletion());
        document.getElementById('export-ux-data').addEventListener('click', () => this.exportUXData());

        // Toggle panel with Ctrl+Shift+U
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'U') {
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
        });

        this.uxPanel = panel;
        this.startUXMetricsDisplay();
    }

    /**
     * Start UX metrics display
     */
    startUXMetricsDisplay() {
        const updateMetrics = () => {
            if (this.uxPanel && this.uxPanel.style.display !== 'none') {
                this.updateUXMetricsDisplay();
            }
            setTimeout(updateMetrics, 1000);
        };
        updateMetrics();
    }

    /**
     * Update UX metrics display
     */
    updateUXMetricsDisplay() {
        const timeOnPage = document.getElementById('time-on-page');
        const interactionCount = document.getElementById('interaction-count');
        const scrollDepth = document.getElementById('scroll-depth');
        const animationEngagement = document.getElementById('animation-engagement');

        if (timeOnPage) {
            const time = Math.floor((Date.now() - this.sessionStartTime) / 1000);
            timeOnPage.textContent = time;
        }

        if (interactionCount) {
            interactionCount.textContent = this.getTotalInteractionCount();
        }

        if (scrollDepth) {
            scrollDepth.textContent = Math.floor(this.calculateScrollDepth());
        }

        if (animationEngagement) {
            animationEngagement.textContent = Math.floor(this.calculateAnimationEngagement());
        }
    }

    // Helper methods for calculations and analysis

    /**
     * Check if element is animated
     */
    isElementAnimated(element) {
        const styles = window.getComputedStyle(element);
        return styles.animationName !== 'none' || styles.transitionProperty !== 'none';
    }

    /**
     * Get animation state
     */
    getAnimationState(element) {
        const styles = window.getComputedStyle(element);
        return {
            animationName: styles.animationName,
            animationDuration: styles.animationDuration,
            transitionProperty: styles.transitionProperty,
            transitionDuration: styles.transitionDuration
        };
    }

    /**
     * Get scroll direction
     */
    getScrollDirection() {
        const currentScrollY = window.scrollY;
        const direction = currentScrollY > (this.lastScrollY || 0) ? 'down' : 'up';
        this.lastScrollY = currentScrollY;
        return direction;
    }

    /**
     * Get scroll speed
     */
    getScrollSpeed() {
        const now = Date.now();
        const currentScrollY = window.scrollY;
        
        if (this.lastScrollData) {
            const timeDiff = now - this.lastScrollData.time;
            const scrollDiff = Math.abs(currentScrollY - this.lastScrollData.position);
            const speed = timeDiff > 0 ? scrollDiff / timeDiff : 0;
            
            this.lastScrollData = { time: now, position: currentScrollY };
            return speed;
        }
        
        this.lastScrollData = { time: now, position: currentScrollY };
        return 0;
    }

    /**
     * Calculate total interaction count
     */
    getTotalInteractionCount() {
        return this.clickPatterns.length + 
               Array.from(this.userInteractions.values()).reduce((sum, interactions) => sum + interactions.length, 0);
    }

    /**
     * Calculate scroll depth
     */
    calculateScrollDepth() {
        const scrollTop = window.scrollY;
        const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
        return documentHeight > 0 ? (scrollTop / documentHeight) * 100 : 0;
    }

    /**
     * Calculate animation engagement
     */
    calculateAnimationEngagement() {
        const animatedInteractions = this.clickPatterns.filter(click => click.isAnimated).length;
        const totalInteractions = this.clickPatterns.length;
        return totalInteractions > 0 ? (animatedInteractions / totalInteractions) * 100 : 0;
    }

    /**
     * Track generic interaction
     */
    trackInteraction(type, data) {
        if (!this.userInteractions.has(type)) {
            this.userInteractions.set(type, []);
        }
        this.userInteractions.get(type).push(data);
    }

    /**
     * Generate heatmap visualization
     */
    generateHeatmap() {
        const results = document.getElementById('ux-results');
        results.innerHTML = 'Generating heatmap...';
        
        // Create simple heatmap visualization
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 200;
        canvas.style.border = '1px solid white';
        
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Plot heatmap points
        this.heatmapData.forEach(point => {
            const x = (point.x / point.viewport.width) * canvas.width;
            const y = (point.y / point.viewport.height) * canvas.height;
            
            ctx.fillStyle = 'rgba(220, 20, 60, 0.3)';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        results.innerHTML = `
            <strong>Heatmap Generated:</strong><br>
            Data Points: ${this.heatmapData.length}<br>
        `;
        results.appendChild(canvas);
    }

    /**
     * Analyze engagement patterns
     */
    analyzeEngagement() {
        const results = document.getElementById('ux-results');
        results.innerHTML = 'Analyzing engagement...';
        
        const engagement = {
            timeOnPage: Math.floor((Date.now() - this.sessionStartTime) / 1000),
            totalInteractions: this.getTotalInteractionCount(),
            scrollDepth: this.calculateScrollDepth(),
            animationEngagement: this.calculateAnimationEngagement(),
            bounced: this.engagementMetrics.get('bounced') || false
        };
        
        const engagementScore = this.calculateEngagementScore(engagement);
        
        results.innerHTML = `
            <strong>Engagement Analysis:</strong><br>
            Time on Page: ${engagement.timeOnPage}s<br>
            Total Interactions: ${engagement.totalInteractions}<br>
            Scroll Depth: ${engagement.scrollDepth.toFixed(1)}%<br>
            Animation Engagement: ${engagement.animationEngagement.toFixed(1)}%<br>
            Bounced: ${engagement.bounced ? 'Yes' : 'No'}<br>
            Engagement Score: ${engagementScore.toFixed(1)}/100<br>
        `;
    }

    /**
     * Calculate engagement score
     */
    calculateEngagementScore(engagement) {
        let score = 0;
        
        // Time on page (0-30 points)
        score += Math.min(30, engagement.timeOnPage / 2);
        
        // Interactions (0-25 points)
        score += Math.min(25, engagement.totalInteractions * 2);
        
        // Scroll depth (0-25 points)
        score += (engagement.scrollDepth / 100) * 25;
        
        // Animation engagement (0-20 points)
        score += (engagement.animationEngagement / 100) * 20;
        
        // Penalty for bouncing
        if (engagement.bounced) {
            score *= 0.5;
        }
        
        return Math.min(100, score);
    }

    /**
     * Test task completion
     */
    testTaskCompletion() {
        const results = document.getElementById('ux-results');
        results.innerHTML = 'Testing task completion...';
        
        // Define common tasks
        const tasks = [
            { name: 'View Services', selector: '.service-card', completed: false },
            { name: 'Interact with Button', selector: '.btn-interactive', completed: false },
            { name: 'Scroll to Bottom', selector: 'footer', completed: false },
            { name: 'Navigate Menu', selector: 'nav a', completed: false }
        ];
        
        // Check task completion based on interactions
        tasks.forEach(task => {
            const elements = document.querySelectorAll(task.selector);
            const hasInteracted = this.clickPatterns.some(click => 
                elements.length > 0 && Array.from(elements).some(el => 
                    el.contains(click.element) || el === click.element
                )
            );
            
            task.completed = hasInteracted;
        });
        
        const completedTasks = tasks.filter(task => task.completed).length;
        const completionRate = (completedTasks / tasks.length) * 100;
        
        results.innerHTML = `
            <strong>Task Completion Analysis:</strong><br>
            Completed Tasks: ${completedTasks}/${tasks.length}<br>
            Completion Rate: ${completionRate.toFixed(1)}%<br>
            <br>
            ${tasks.map(task => `${task.name}: ${task.completed ? '✅' : '❌'}`).join('<br>')}
        `;
        
        this.taskCompletionData.set('analysis', {
            tasks: tasks,
            completedTasks: completedTasks,
            completionRate: completionRate
        });
    }

    /**
     * Export UX data
     */
    exportUXData() {
        const uxData = {
            timestamp: new Date().toISOString(),
            sessionDuration: Date.now() - this.sessionStartTime,
            userInteractions: Object.fromEntries(this.userInteractions),
            engagementMetrics: Object.fromEntries(this.engagementMetrics),
            taskCompletionData: Object.fromEntries(this.taskCompletionData),
            perceivedPerformance: Object.fromEntries(this.perceivedPerformance),
            userFeedback: Object.fromEntries(this.userFeedback),
            heatmapData: this.heatmapData,
            scrollBehavior: this.scrollBehavior,
            clickPatterns: this.clickPatterns
        };
        
        const blob = new Blob([JSON.stringify(uxData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `ux-validation-data-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        console.log('UX data exported');
    }

    /**
     * Get UX validation report
     */
    getUXValidationReport() {
        return {
            sessionInfo: {
                startTime: this.sessionStartTime,
                duration: Date.now() - this.sessionStartTime,
                userAgent: navigator.userAgent
            },
            engagementMetrics: Object.fromEntries(this.engagementMetrics),
            perceivedPerformance: Object.fromEntries(this.perceivedPerformance),
            userFeedback: Object.fromEntries(this.userFeedback),
            taskCompletion: Object.fromEntries(this.taskCompletionData),
            interactionSummary: {
                totalClicks: this.clickPatterns.length,
                totalScrollEvents: this.scrollBehavior.length,
                heatmapPoints: this.heatmapData.length,
                animatedInteractions: this.clickPatterns.filter(c => c.isAnimated).length
            },
            recommendations: this.generateUXRecommendations()
        };
    }

    /**
     * Generate UX recommendations
     */
    generateUXRecommendations() {
        const recommendations = [];
        
        const engagementScore = this.calculateEngagementScore({
            timeOnPage: Math.floor((Date.now() - this.sessionStartTime) / 1000),
            totalInteractions: this.getTotalInteractionCount(),
            scrollDepth: this.calculateScrollDepth(),
            animationEngagement: this.calculateAnimationEngagement(),
            bounced: this.engagementMetrics.get('bounced') || false
        });
        
        if (engagementScore < 50) {
            recommendations.push('Low engagement detected - consider improving animation appeal and interactivity');
        }
        
        const animationEngagement = this.calculateAnimationEngagement();
        if (animationEngagement < 30) {
            recommendations.push('Low animation engagement - users may not be noticing or appreciating animations');
        }
        
        const rapidScrolling = this.userFeedback.get('rapidScrolling');
        if (rapidScrolling?.detected) {
            recommendations.push('Rapid scrolling detected - content may not be engaging or animations may be distracting');
        }
        
        const clickFrustration = this.userFeedback.get('clickFrustration');
        if (clickFrustration?.detected) {
            recommendations.push('Click frustration detected - improve button responsiveness and feedback');
        }
        
        const taskCompletion = this.taskCompletionData.get('analysis');
        if (taskCompletion && taskCompletion.completionRate < 70) {
            recommendations.push('Low task completion rate - improve user flow and call-to-action clarity');
        }
        
        return recommendations;
    }

    // Additional helper methods for performance calculations
    areAnimationsActive() {
        const animatedElements = document.querySelectorAll('.service-card, .geometric-pattern, .particle-canvas');
        return Array.from(animatedElements).some(el => {
            const styles = window.getComputedStyle(el);
            return styles.animationName !== 'none' || styles.display !== 'none';
        });
    }

    calculateSmoothnessScore(fps) {
        return Math.min(100, (fps / 60) * 100);
    }

    getSmoothnessPerception(score) {
        if (score >= 90) return 'Very Smooth';
        if (score >= 70) return 'Smooth';
        if (score >= 50) return 'Acceptable';
        if (score >= 30) return 'Choppy';
        return 'Very Choppy';
    }

    calculateResponsivenessScore(responseTime) {
        return Math.max(0, 100 - (responseTime / 10));
    }

    getResponsivenessPerception(score) {
        if (score >= 90) return 'Very Responsive';
        if (score >= 70) return 'Responsive';
        if (score >= 50) return 'Acceptable';
        if (score >= 30) return 'Slow';
        return 'Very Slow';
    }

    getFocusMethod() {
        // Simple heuristic: if last interaction was keyboard, assume keyboard focus
        const lastInteraction = this.focusManagement.get('lastKeyPress');
        return lastInteraction && Date.now() - lastInteraction.timestamp < 1000 ? 'keyboard' : 'mouse';
    }

    hasVisibleFocusIndicator(element) {
        const styles = window.getComputedStyle(element);
        return styles.outline !== 'none' || styles.boxShadow !== 'none' || styles.borderWidth !== '0px';
    }

    getAnimationType(element) {
        const styles = window.getComputedStyle(element);
        if (styles.animationName !== 'none') return 'css-animation';
        if (styles.transitionProperty !== 'none') return 'css-transition';
        return 'none';
    }

    hasInputAnimation(element) {
        const styles = window.getComputedStyle(element);
        return styles.transitionProperty.includes('border') || 
               styles.transitionProperty.includes('box-shadow') ||
               styles.transitionProperty.includes('background');
    }

    calculateFormCompletionTime(element) {
        const formStartTime = this.formStartTimes?.get(element) || Date.now();
        return Date.now() - formStartTime;
    }

    calculateSessionDuration() {
        return Date.now() - this.sessionStartTime;
    }

    analyzeClickEffectiveness(clickData) {
        // Analyze if clicks on animated elements are more effective
        if (clickData.isAnimated) {
            const animatedClicks = this.clickPatterns.filter(c => c.isAnimated).length;
            const totalClicks = this.clickPatterns.length;
            const animatedClickRate = (animatedClicks / totalClicks) * 100;
            
            this.engagementMetrics.set('animatedClickRate', animatedClickRate);
        }
    }

    analyzeScrollEngagement(scrollData) {
        // Analyze scroll patterns for engagement indicators
        const scrollSpeed = scrollData.speed;
        
        if (scrollSpeed > 5) { // Fast scrolling
            this.engagementMetrics.set('fastScrollDetected', true);
        }
        
        // Track scroll depth milestones
        const scrollDepth = this.calculateScrollDepth();
        const milestones = [25, 50, 75, 100];
        
        milestones.forEach(milestone => {
            if (scrollDepth >= milestone && !this.engagementMetrics.get(`scrollMilestone${milestone}`)) {
                this.engagementMetrics.set(`scrollMilestone${milestone}`, Date.now());
            }
        });
    }

    calculateClickThroughRate() {
        const clickableElements = document.querySelectorAll('button, a, .btn-interactive, .service-card');
        const clickedElements = new Set();
        
        this.clickPatterns.forEach(click => {
            clickableElements.forEach(element => {
                if (element.contains(click.element) || element === click.element) {
                    clickedElements.add(element);
                }
            });
        });
        
        return clickableElements.length > 0 ? (clickedElements.size / clickableElements.length) * 100 : 0;
    }
}

// Initialize user experience validator
let userExperienceValidator;

document.addEventListener('DOMContentLoaded', () => {
    userExperienceValidator = new UserExperienceValidator();
    
    // Expose to global scope for debugging
    window.userExperienceValidator = userExperienceValidator;
    
    // Expose report function
    window.getUXValidationReport = () => {
        return userExperienceValidator.getUXValidationReport();
    };
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UserExperienceValidator;
}