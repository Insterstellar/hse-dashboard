/*
 * HSE Management System - Global Error Handler
 * Catches unhandled errors and provides fallback
 */

(function() {
    'use strict';

    // Track if we're already redirecting to prevent loops
    let isRedirecting = false;

    // Check if we're on the error page
    function isErrorPage() {
        const currentPage = window.location.pathname.split('/').pop();
        return currentPage === 'pages-maintenance.html' || currentPage === 'pages-maintenance-error.html';
    }

    // Check if we're on an auth page
    function isAuthPage() {
        const currentPage = window.location.pathname.split('/').pop();
        return currentPage === 'auth-login.html' || 
               currentPage === 'auth-register.html' ||
               currentPage === 'auth-recoverpw.html';
    }

    // Redirect to error page
    function redirectToErrorPage(type, message) {
        if (isRedirecting || isErrorPage()) {
            return;
        }

        isRedirecting = true;

        // Save current page for return
        const currentPage = window.location.href;
        sessionStorage.setItem('errorReturnUrl', currentPage);

        // Build error page URL
        const params = new URLSearchParams({
            type: type,
            message: message,
            autoRetry: 'true'
        });

        window.location.href = `pages-maintenance-error.html?${params.toString()}`;
    }

    // Global error handler
    window.addEventListener('error', function(event) {
        console.error('Global error caught:', event.error);

        // Don't redirect for script errors on auth pages
        if (isAuthPage()) {
            return;
        }

        // Don't redirect on landing/index page
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'index.html' || currentPage === '') {
            console.log('On landing page, not redirecting to error page');
            return;
        }

        // Handle HSE_CONFIG not defined error (benign - just means backend not connected)
        if (event.error && event.error.message && event.error.message.includes('HSE_CONFIG is not defined')) {
            console.warn('HSE_CONFIG not loaded - this is expected if backend is not running');
            // Don't redirect - this is not a critical error
            event.preventDefault();
            return;
        }

        // Network/fetch errors should NOT redirect - let components handle them
        if (event.error && event.error.message) {
            const message = event.error.message.toLowerCase();
            
            if (message.includes('fetch') || 
                message.includes('network') || 
                message.includes('connection')) {
                console.warn('Network error detected, but not redirecting:', event.error);
                // Don't redirect - let the page handle it
                return;
            }
        }
    });

    // Global unhandled promise rejection handler
    window.addEventListener('unhandledrejection', function(event) {
        console.error('Unhandled promise rejection:', event.reason);

        // Don't redirect for rejections on auth or error pages
        if (isAuthPage() || isErrorPage()) {
            return;
        }

        // Don't redirect on landing/index page
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'index.html' || currentPage === '') {
            console.log('On landing page, not redirecting to error page');
            return;
        }

        // Don't redirect on network errors - let components handle them
        if (event.reason && event.reason.message) {
            const message = event.reason.message.toLowerCase();
            
            if (message.includes('fetch') || 
                message.includes('network') || 
                message.includes('failed to fetch') ||
                message.includes('networkerror')) {
                console.warn('Network promise rejection, but not redirecting:', event.reason);
                // Don't redirect - let the page handle it
                return;
            }
        }
    });

    // Check if maintenance mode flag is set
    function checkMaintenanceMode() {
        const maintenanceMode = localStorage.getItem('maintenanceMode');
        
        if (maintenanceMode === 'true' && !isErrorPage() && !isAuthPage()) {
            const message = localStorage.getItem('maintenanceMessage') || 
                          'System is currently under maintenance. Please check back later.';
            redirectToErrorPage('maintenance', message);
        }
    }

    // Check on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkMaintenanceMode);
    } else {
        checkMaintenanceMode();
    }

    // Public API for manual error triggering
    window.HSEErrorHandler = {
        // Enable maintenance mode
        enableMaintenanceMode: function(message) {
            localStorage.setItem('maintenanceMode', 'true');
            if (message) {
                localStorage.setItem('maintenanceMessage', message);
            }
            redirectToErrorPage('maintenance', message || 'System maintenance in progress');
        },

        // Disable maintenance mode
        disableMaintenanceMode: function() {
            localStorage.removeItem('maintenanceMode');
            localStorage.removeItem('maintenanceMessage');
        },

        // Manually trigger error page
        showErrorPage: function(type, message, autoRetry) {
            const params = new URLSearchParams({
                type: type || 'error',
                message: message || 'An unexpected error occurred',
                autoRetry: autoRetry !== false ? 'true' : 'false'
            });
            window.location.href = `pages-maintenance.html?${params.toString()}`;
        },

        // Check server health
        checkServerHealth: async function() {
            try {
                const response = await fetch(HSE_CONFIG.API_BASE_URL + '/actuator/health', {
                    method: 'GET',
                    headers: { 'Accept': 'application/json' }
                });
                return response.ok;
            } catch (error) {
                console.error('Health check failed:', error);
                return false;
            }
        }
    };

})();
