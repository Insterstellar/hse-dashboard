/*
 * HSE Management System - Authentication Guard
 * Enterprise-grade session management and authentication protection
 * Automatically protects all pages except auth pages
 */

(function() {
    'use strict';

    // Configuration
    const AUTH_CONFIG = {
        // Pages that don't require authentication
        PUBLIC_PAGES: [
            'index.html',
            'auth-login.html',
            'auth-register.html',
            'auth-recoverpw.html',
            'auth-confirm-mail.html',
            'auth-email-verification.html',
            'pages-404.html',
            'pages-500.html',
            'pages-maintenance.html',
            'pages-comingsoon.html'
        ],
        // Session timeout (15 minutes of inactivity)
        SESSION_TIMEOUT: 15 * 60 * 1000,
        // Token expiry check interval (every 1 minute)
        TOKEN_CHECK_INTERVAL: 60 * 1000,
        // Session activity tracking
        ACTIVITY_EVENTS: ['mousedown', 'keydown', 'scroll', 'touchstart', 'click']
    };

    // Session state
    let lastActivityTime = Date.now();
    let sessionCheckInterval = null;
    let isCheckingAuth = false;

    /**
     * Get current page name
     */
    function getCurrentPage() {
        const path = window.location.pathname;
        return path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    }

    /**
     * Check if current page is public (doesn't require auth)
     */
    function isPublicPage() {
        const currentPage = getCurrentPage();
        return AUTH_CONFIG.PUBLIC_PAGES.includes(currentPage);
    }

    /**
     * Redirect to login with message
     */
    function redirectToLogin(reason = 'Session expired') {
        console.log('Redirecting to login:', reason);
        
        // Clear any session data
        if (typeof Auth !== 'undefined' && Auth.clearSession) {
            Auth.clearSession();
        }
        
        // Store the redirect reason
        sessionStorage.setItem('loginMessage', reason);
        
        // Redirect to login page
        window.location.replace('auth-login.html');
    }

    /**
     * Check if token exists
     */
    function hasToken() {
        return !!localStorage.getItem('jwtToken');
    }

    /**
     * Validate token with backend
     */
    async function validateToken() {
        if (isCheckingAuth) {
            return true; // Prevent concurrent checks
        }

        try {
            isCheckingAuth = true;
            
            const token = localStorage.getItem('jwtToken');
            if (!token) {
                return false;
            }

            // Quick check first: if we have a token and it's recent activity, assume valid
            const timeSinceActivity = Date.now() - lastActivityTime;
            if (timeSinceActivity < 60000) { // Less than 1 minute since last activity
                return true;
            }

            // Validate with backend
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const response = await fetch(`${HSE_CONFIG.API_BASE_URL}/api/auth/me`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                // Token is valid, update user data
                const userData = await response.json();
                if (userData && userData.id) {
                    // Update localStorage with fresh data
                    localStorage.setItem('userId', userData.id);
                    localStorage.setItem('userName', userData.name || '');
                    localStorage.setItem('userEmail', userData.email || '');
                    localStorage.setItem('userRole', userData.role || '');
                }
                return true;
            } else if (response.status === 401 || response.status === 403) {
                // Token is invalid or expired
                console.warn('Token validation failed: Unauthorized');
                return false;
            } else {
                // Server error - optimistically allow access
                console.warn('Token validation failed with status:', response.status);
                return true;
            }
        } catch (error) {
            // Network error - optimistically allow access
            console.warn('Token validation error (network issue):', error.message);
            return true;
        } finally {
            isCheckingAuth = false;
        }
    }

    /**
     * Track user activity
     */
    function updateActivityTime() {
        lastActivityTime = Date.now();
    }

    /**
     * Start session monitoring
     */
    function startSessionMonitoring() {
        // Track user activity
        AUTH_CONFIG.ACTIVITY_EVENTS.forEach(eventType => {
            document.addEventListener(eventType, updateActivityTime, { passive: true });
        });

        // Check session periodically
        sessionCheckInterval = setInterval(async () => {
            const timeSinceActivity = Date.now() - lastActivityTime;

            // If inactive for too long, log out
            if (timeSinceActivity > AUTH_CONFIG.SESSION_TIMEOUT) {
                console.log('Session timeout due to inactivity');
                clearInterval(sessionCheckInterval);
                redirectToLogin('Session expired due to inactivity');
                return;
            }

            // Validate token periodically
            const isValid = await validateToken();
            if (!isValid) {
                clearInterval(sessionCheckInterval);
                redirectToLogin('Your session has expired');
            }
        }, AUTH_CONFIG.TOKEN_CHECK_INTERVAL);
    }

    /**
     * Stop session monitoring
     */
    function stopSessionMonitoring() {
        if (sessionCheckInterval) {
            clearInterval(sessionCheckInterval);
            sessionCheckInterval = null;
        }

        AUTH_CONFIG.ACTIVITY_EVENTS.forEach(eventType => {
            document.removeEventListener(eventType, updateActivityTime);
        });
    }

    /**
     * Initialize authentication guard
     */
    async function initAuthGuard() {
        // Skip auth check on public pages
        if (isPublicPage()) {
            console.log('Public page, skipping auth check');
            return;
        }

        console.log('Auth guard: Checking authentication...');

        // Check if token exists
        if (!hasToken()) {
            console.log('No token found, redirecting to login');
            redirectToLogin('Please log in to continue');
            return;
        }

        // Validate token
        const isValid = await validateToken();
        if (!isValid) {
            console.log('Token validation failed, redirecting to login');
            redirectToLogin('Your session has expired');
            return;
        }

        console.log('Authentication successful, starting session monitoring');

        // Start monitoring session
        startSessionMonitoring();
    }

    /**
     * Handle page visibility changes
     */
    document.addEventListener('visibilitychange', async function() {
        if (!document.hidden && !isPublicPage()) {
            // Page became visible, validate token
            const isValid = await validateToken();
            if (!isValid) {
                redirectToLogin('Your session has expired');
            }
        }
    });

    /**
     * Handle before unload to cleanup
     */
    window.addEventListener('beforeunload', function() {
        stopSessionMonitoring();
    });

    /**
     * Initialize when DOM is ready
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAuthGuard);
    } else {
        // DOM already loaded
        initAuthGuard();
    }

    // Expose auth guard API
    window.AuthGuard = {
        validateToken: validateToken,
        redirectToLogin: redirectToLogin,
        isPublicPage: isPublicPage,
        updateActivity: updateActivityTime
    };

})();
