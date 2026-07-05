// Packages Popup Management
(function() {
    'use strict';

    // Get current language from HTML lang attribute
    function getCurrentLanguage() {
        return document.documentElement.lang || 'ar';
    }

    // Get stored language from sessionStorage (persists for current session only)
    function getStoredLanguage() {
        return sessionStorage.getItem('packagesPopupLanguage');
    }

    // Update stored language
    function updateStoredLanguage() {
        sessionStorage.setItem('packagesPopupLanguage', getCurrentLanguage());
    }

    // Check if popup was shown in current session
    function wasPopupShownThisSession() {
        return sessionStorage.getItem('packagesPopupShownThisSession') === 'true';
    }

    // Mark popup as shown for this session
    function markPopupAsShownThisSession() {
        sessionStorage.setItem('packagesPopupShownThisSession', 'true');
    }

    // Show the popup
    function showPackagesPopup() {
        const popup = document.getElementById('packagesPopup');
        if (popup) {
            // Small delay for smooth animation
            setTimeout(() => {
                popup.classList.add('active');
                document.body.style.overflow = 'hidden'; // Prevent scrolling
            }, 800);
        }
    }

    // Close the popup
    window.closePackagesPopup = function() {
        const popup = document.getElementById('packagesPopup');
        if (popup) {
            popup.classList.remove('active');
            document.body.style.overflow = ''; // Re-enable scrolling
            markPopupAsShownThisSession();
            updateStoredLanguage();
        }
    };

    // Close popup when clicking outside
    document.addEventListener('click', function(event) {
        const popup = document.getElementById('packagesPopup');
        if (popup && event.target === popup) {
            window.closePackagesPopup();
        }
    });

    // Close popup with ESC key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            const popup = document.getElementById('packagesPopup');
            if (popup && popup.classList.contains('active')) {
                window.closePackagesPopup();
            }
        }
    });

    // Initialize popup on page load
    document.addEventListener('DOMContentLoaded', function() {
        const currentLang = getCurrentLanguage();
        const storedLang = getStoredLanguage();
        const wasShownThisSession = wasPopupShownThisSession();

        console.log('Packages Popup - Current Lang:', currentLang);
        console.log('Packages Popup - Stored Lang:', storedLang);
        console.log('Packages Popup - Was Shown This Session:', wasShownThisSession);

        // Show popup if:
        // 1. Not shown yet in this session, OR
        // 2. Language has changed since popup was shown
        if (!wasShownThisSession || (storedLang && storedLang !== currentLang)) {
            console.log('Packages Popup - Showing popup!');
            showPackagesPopup();
        } else {
            console.log('Packages Popup - Not showing (already shown this session)');
        }
    });

    // Manual trigger function for testing or specific events
    window.triggerPackagesPopup = function() {
        showPackagesPopup();
    };

})();
