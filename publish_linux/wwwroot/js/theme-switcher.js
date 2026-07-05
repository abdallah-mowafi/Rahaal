/**
 * Professional Theme Switcher for Egyptian Flag Color Scheme
 * Handles dark/light mode switching with smooth transitions
 */

class ThemeSwitcher {
    constructor() {
        this.currentTheme = 'light';
        this.storageKey = 'study-egypt-theme';
        this.init();
    }

    init() {
        // Detect system preference
        this.detectSystemTheme();
        
        // Load saved theme or use system preference
        this.loadSavedTheme();
        
        // Apply initial theme
        this.applyTheme(this.currentTheme);
        
        // Listen for system theme changes
        this.watchSystemTheme();
        
        // Create theme toggle button if it doesn't exist
        this.createThemeToggle();
    }

    detectSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            this.systemTheme = 'dark';
        } else {
            this.systemTheme = 'light';
        }
    }

    loadSavedTheme() {
        try {
            const savedTheme = localStorage.getItem(this.storageKey);
            if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
                this.currentTheme = savedTheme;
            } else {
                this.currentTheme = this.systemTheme;
            }
        } catch (error) {
            console.warn('localStorage not available, using system theme');
            this.currentTheme = this.systemTheme;
        }
    }

    saveTheme(theme) {
        try {
            localStorage.setItem(this.storageKey, theme);
        } catch (error) {
            console.warn('Could not save theme preference');
        }
    }

    applyTheme(theme) {
        // Add transition class for smooth theme switching
        document.documentElement.classList.add('theme-transitioning');
        
        // Remove existing theme
        document.documentElement.removeAttribute('data-theme');
        
        // Apply new theme
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
        
        // Update current theme
        this.currentTheme = theme;
        
        // Remove transition class after animation completes
        setTimeout(() => {
            document.documentElement.classList.remove('theme-transitioning');
        }, 500);
        
        // Update toggle button if it exists
        this.updateToggleButton();
        
        // Dispatch custom event for other components
        this.dispatchThemeChangeEvent(theme);
        
        // Update meta theme-color for mobile browsers
        this.updateMetaThemeColor(theme);
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
        this.saveTheme(newTheme);
    }

    watchSystemTheme() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', (e) => {
                this.systemTheme = e.matches ? 'dark' : 'light';
                
                // Only auto-switch if user hasn't manually set a preference
                try {
                    const savedTheme = localStorage.getItem(this.storageKey);
                    if (!savedTheme) {
                        this.applyTheme(this.systemTheme);
                    }
                } catch (error) {
                    // If localStorage is not available, follow system theme
                    this.applyTheme(this.systemTheme);
                }
            });
        }
    }

    createThemeToggle() {
        // Check if toggle already exists
        if (document.getElementById('theme-toggle')) {
            return;
        }

        // Create toggle button
        const toggleButton = document.createElement('button');
        toggleButton.id = 'theme-toggle';
        toggleButton.className = 'theme-toggle-btn';
        toggleButton.setAttribute('aria-label', 'تبديل الوضع المظلم/المضيء');
        toggleButton.setAttribute('title', 'تبديل الوضع المظلم/المضيء');
        
        // Add button styles
        this.addToggleStyles();
        
        // Add click event
        toggleButton.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Add to page (you can customize the position)
        this.addToggleToPage(toggleButton);
        
        // Initial button state
        this.updateToggleButton();
    }

    addToggleStyles() {
        if (document.getElementById('theme-toggle-styles')) {
            return;
        }

        const styles = document.createElement('style');
        styles.id = 'theme-toggle-styles';
        styles.textContent = `
            .theme-toggle-btn {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1000;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                border: 2px solid var(--egyptian-red, #DC143C);
                background: var(--bg-primary, #FFFFFF);
                color: var(--egyptian-red, #DC143C);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.2rem;
                transition: all 0.3s ease;
                box-shadow: 0 4px 12px var(--shadow-light, rgba(0,0,0,0.1));
            }
            
            .theme-toggle-btn:hover {
                background: var(--egyptian-red, #DC143C);
                color: var(--egyptian-white, #FFFFFF);
                transform: scale(1.1);
                box-shadow: 0 6px 20px var(--shadow-red, rgba(220,20,60,0.3));
            }
            
            .theme-toggle-btn:focus {
                outline: 2px solid var(--egyptian-red, #DC143C);
                outline-offset: 2px;
            }
            
            @media (max-width: 768px) {
                .theme-toggle-btn {
                    top: 15px;
                    right: 15px;
                    width: 45px;
                    height: 45px;
                    font-size: 1.1rem;
                }
            }
        `;
        
        document.head.appendChild(styles);
    }

    addToggleToPage(button) {
        // Add to body (you can customize this to add to a specific container)
        document.body.appendChild(button);
    }

    updateToggleButton() {
        const button = document.getElementById('theme-toggle');
        if (button) {
            if (this.currentTheme === 'dark') {
                button.innerHTML = '☀️';
                button.setAttribute('aria-label', 'تفعيل الوضع المضيء');
                button.setAttribute('title', 'تفعيل الوضع المضيء');
            } else {
                button.innerHTML = '🌙';
                button.setAttribute('aria-label', 'تفعيل الوضع المظلم');
                button.setAttribute('title', 'تفعيل الوضع المظلم');
            }
        }
    }

    dispatchThemeChangeEvent(theme) {
        const event = new CustomEvent('themeChanged', {
            detail: { theme: theme }
        });
        document.dispatchEvent(event);
    }

    updateMetaThemeColor(theme) {
        // Update meta theme-color for mobile browser chrome
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        
        if (theme === 'dark') {
            metaThemeColor.content = '#212529';
        } else {
            metaThemeColor.content = '#FFFFFF';
        }
    }

    // Public methods for external use
    getCurrentTheme() {
        return this.currentTheme;
    }

    setTheme(theme) {
        if (theme === 'light' || theme === 'dark') {
            this.applyTheme(theme);
            this.saveTheme(theme);
        }
    }
}

// Initialize theme switcher when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.themeSwitcher = new ThemeSwitcher();
});

// Also initialize if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        if (!window.themeSwitcher) {
            window.themeSwitcher = new ThemeSwitcher();
        }
    });
} else {
    if (!window.themeSwitcher) {
        window.themeSwitcher = new ThemeSwitcher();
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeSwitcher;
}