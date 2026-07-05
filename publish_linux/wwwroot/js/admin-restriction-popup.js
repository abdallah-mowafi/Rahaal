/**
 * Admin Restriction Popup Component
 * Handles displaying restriction messages to admin users attempting to create requests
 */
class AdminRestrictionPopup {
    constructor(message, redirectUrl, options = {}) {
        this.message = message;
        this.redirectUrl = redirectUrl;
        this.options = {
            backdrop: 'static',
            keyboard: false,
            autoShow: true,
            ...options
        };
        
        if (this.options.autoShow) {
            this.init();
        }
    }
    
    init() {
        this.createPopup();
        this.bindEvents();
        this.show();
    }
    
    createPopup() {
        // Remove existing modal if present
        const existingModal = document.getElementById('adminRestrictionModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        const popupHtml = `
            <div id="adminRestrictionModal" class="modal fade" tabindex="-1" role="dialog" aria-labelledby="adminRestrictionModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered" role="document">
                    <div class="modal-content">
                        <div class="modal-header bg-warning text-dark">
                            <h5 class="modal-title" id="adminRestrictionModalLabel">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                ${this.getTitle()}
                            </h5>
                        </div>
                        <div class="modal-body text-center">
                            <div class="mb-3">
                                <i class="fas fa-user-shield fa-3x text-warning mb-3"></i>
                            </div>
                            <p class="mb-3 fs-6">${this.message}</p>
                            <p class="text-muted small">${this.getExplanationText()}</p>
                        </div>
                        <div class="modal-footer justify-content-center">
                            <button type="button" class="btn btn-primary" id="acknowledgeBtn">
                                <i class="fas fa-check me-2"></i>
                                ${this.getAcknowledgeText()}
                            </button>
                            <button type="button" class="btn btn-outline-secondary" id="goToDashboardBtn">
                                <i class="fas fa-tachometer-alt me-2"></i>
                                ${this.getDashboardText()}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', popupHtml);
    }
    
    bindEvents() {
        const acknowledgeBtn = document.getElementById('acknowledgeBtn');
        const dashboardBtn = document.getElementById('goToDashboardBtn');
        
        if (acknowledgeBtn) {
            acknowledgeBtn.addEventListener('click', () => {
                this.hide();
            });
        }
        
        if (dashboardBtn) {
            dashboardBtn.addEventListener('click', () => {
                this.hide();
                if (this.redirectUrl) {
                    window.location.href = this.redirectUrl;
                }
            });
        }
        
        // Handle modal hidden event
        const modalElement = document.getElementById('adminRestrictionModal');
        if (modalElement) {
            modalElement.addEventListener('hidden.bs.modal', () => {
                // Clean up modal element
                modalElement.remove();
            });
        }
    }
    
    show() {
        const modalElement = document.getElementById('adminRestrictionModal');
        if (modalElement && typeof bootstrap !== 'undefined') {
            const modal = new bootstrap.Modal(modalElement, this.options);
            modal.show();
        }
    }
    
    hide() {
        const modalElement = document.getElementById('adminRestrictionModal');
        if (modalElement && typeof bootstrap !== 'undefined') {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }
        }
    }
    
    getTitle() {
        const lang = this.getCurrentLanguage();
        switch (lang) {
            case 'ar':
                return 'تقييد الوصول';
            case 'fr':
                return 'Accès Restreint';
            default:
                return 'Access Restriction';
        }
    }
    
    getAcknowledgeText() {
        const lang = this.getCurrentLanguage();
        switch (lang) {
            case 'ar':
                return 'فهمت';
            case 'fr':
                return 'Compris';
            default:
                return 'Understood';
        }
    }
    
    getDashboardText() {
        const lang = this.getCurrentLanguage();
        switch (lang) {
            case 'ar':
                return 'لوحة الإدارة';
            case 'fr':
                return 'Tableau de Bord';
            default:
                return 'Dashboard';
        }
    }
    
    getExplanationText() {
        const lang = this.getCurrentLanguage();
        switch (lang) {
            case 'ar':
                return 'دورك كمدير يسمح لك بإدارة النظام ولكن ليس بإنشاء طلبات الطلاب.';
            case 'fr':
                return 'Votre rôle d\'administrateur vous permet de gérer le système mais pas de créer des candidatures d\'étudiants.';
            default:
                return 'Your admin role allows you to manage the system but not to create student applications.';
        }
    }
    
    getCurrentLanguage() {
        // Try to get language from document lang attribute
        const docLang = document.documentElement.lang;
        if (docLang) {
            return docLang.toLowerCase();
        }
        
        // Try to get from URL path
        const pathLang = window.location.pathname.split('/')[1];
        if (['ar', 'en', 'fr'].includes(pathLang)) {
            return pathLang;
        }
        
        // Default to Arabic
        return 'ar';
    }
    
    // Static method to create and show popup quickly
    static show(message, redirectUrl, options = {}) {
        return new AdminRestrictionPopup(message, redirectUrl, { ...options, autoShow: true });
    }
    
    // Static method to handle AJAX responses
    static handleAjaxResponse(response) {
        if (response && response.isAdmin && response.message) {
            return AdminRestrictionPopup.show(response.message, response.redirectUrl);
        }
        return null;
    }
}

// Make it globally available
window.AdminRestrictionPopup = AdminRestrictionPopup;

// Auto-initialize if data attributes are present
document.addEventListener('DOMContentLoaded', function() {
    const autoInitElement = document.querySelector('[data-admin-restriction]');
    if (autoInitElement) {
        const message = autoInitElement.getAttribute('data-message');
        const redirectUrl = autoInitElement.getAttribute('data-redirect-url');
        
        if (message) {
            AdminRestrictionPopup.show(message, redirectUrl);
        }
    }
});