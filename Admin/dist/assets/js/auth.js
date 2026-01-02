/*
 * HSE Management System - Authentication Module
 * Handles login, logout, and session management
 */

const Auth = (function() {
    'use strict';

    // Check if user is authenticated
    function isAuthenticated() {
        const token = localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN);
        return token !== null && token !== '';
    }

    // Get current user data
    function getCurrentUser() {
        if (!isAuthenticated()) {
            return null;
        }

        return {
            id: localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.USER_ID),
            name: localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.USER_NAME),
            email: localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.USER_EMAIL),
            role: localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.USER_ROLE)
        };
    }

    // Get user role
    function getUserRole() {
        return localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.USER_ROLE);
    }

    // Check if user has specific role
    function hasRole(role) {
        return getUserRole() === role;
    }

    // Check if user has any of the specified roles
    function hasAnyRole(roles) {
        const userRole = getUserRole();
        return roles.includes(userRole);
    }

    // Store user session
    function storeSession(data) {
        localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN, data.token);
        localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.USER_ID, data.user.id);
        localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.USER_NAME, data.user.name);
        localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.USER_EMAIL, data.user.email);
        localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.USER_ROLE, data.user.role);
        
        // Store session timestamp for tracking
        localStorage.setItem('sessionStartTime', Date.now().toString());
        
        console.log('Session stored for user:', data.user.email, 'Role:', data.user.role);
    }

    // Clear user session
    function clearSession() {
        localStorage.removeItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN);
        localStorage.removeItem(HSE_CONFIG.STORAGE_KEYS.USER_ID);
        localStorage.removeItem(HSE_CONFIG.STORAGE_KEYS.USER_NAME);
        localStorage.removeItem(HSE_CONFIG.STORAGE_KEYS.USER_EMAIL);
        localStorage.removeItem(HSE_CONFIG.STORAGE_KEYS.USER_ROLE);
        localStorage.removeItem('sessionStartTime');
        
        console.log('Session cleared');
    }

    // Login function
    async function login(email, password) {
        try {
            const data = await ApiUtils.post(
                HSE_CONFIG.API.AUTH.LOGIN,
                { email, password },
                false // No auth header for login
            );

            // Validate response data
            if (!data || !data.token || !data.user) {
                return {
                    success: false,
                    error: 'Invalid response from server. Please try again.'
                };
            }

            // Store session
            storeSession(data);

            return {
                success: true,
                user: data.user
            };
        } catch (error) {
            console.error('Login error:', error);
            
            // Extract meaningful error message
            let errorMessage = 'Invalid email or password';
            
            if (error.status === 401 || error.status === 403) {
                errorMessage = 'Invalid email or password. Please check your credentials.';
            } else if (error.status === 404) {
                errorMessage = 'Account not found. Please check your email address.';
            } else if (error.status === 500) {
                errorMessage = 'Server error. Please try again later or contact support.';
            } else if (error.message) {
                // Use backend error message if available
                errorMessage = error.message;
            }
            
            return {
                success: false,
                error: errorMessage
            };
        }
    }

    // Logout function
    async function logout() {
        try {
            // Call logout API
            await ApiUtils.post(HSE_CONFIG.API.AUTH.LOGOUT, {});
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear session regardless of API call result
            clearSession();
            
            // Redirect to login
            window.location.href = 'auth-login.html';
        }
    }

    // Verify token is still valid
    async function verifyToken() {
        if (!isAuthenticated()) {
            return false;
        }

        try {
            // Set a reasonable timeout for auth check (5 seconds)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);
            
            const token = getToken();
            const response = await fetch(`${HSE_CONFIG.API_BASE_URL}${HSE_CONFIG.API.AUTH.ME}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (response.ok) {
                return true;
            } else if (response.status === 401 || response.status === 403) {
                // Token invalid or expired
                clearSession();
                return false;
            } else {
                // Other errors - assume token is still valid but server had issue
                console.warn('Token verification returned non-401 error:', response.status);
                return true; // Optimistic: allow access if server error (not auth issue)
            }
        } catch (error) {
            // Network error or timeout
            console.warn('Token verification failed:', error.message);
            
            // If it's just a network issue, don't log user out
            // Only clear session if it's specifically an auth error
            if (error.message && error.message.includes('Session expired')) {
                clearSession();
                return false;
            }
            
            // For network errors, optimistically allow access
            return true;
        }
    }
    
    // Helper to get token
    function getToken() {
        return localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN);
    }

    // Protect page (redirect to login if not authenticated)
    async function requireAuth() {
        // Quick check: is there a token?
        if (!isAuthenticated()) {
            console.log('No token found, redirecting to login');
            window.location.replace('auth-login.html');
            return false;
        }

        // Verify token is still valid with backend
        try {
            const isValid = await verifyToken();
            if (!isValid) {
                console.log('Token validation failed, redirecting to login');
                window.location.replace('auth-login.html');
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('Error verifying token:', error);
            // On error, clear session and redirect
            clearSession();
            window.location.replace('auth-login.html');
            return false;
        }
    }

    // Require specific role
    function requireRole(role) {
        if (!hasRole(role)) {
            window.location.href = 'pages-404.html';
            return false;
        }
        return true;
    }

    // Require any of specified roles
    function requireAnyRole(roles) {
        if (!hasAnyRole(roles)) {
            window.location.href = 'pages-404.html';
            return false;
        }
        return true;
    }

    // Show/hide elements based on role
    function applyRoleBasedUI() {
        const userRole = getUserRole();
        
        if (!userRole) return;

        // Admin elements
        document.querySelectorAll('.role-admin').forEach(el => {
            el.style.display = (userRole === HSE_CONFIG.ROLES.ADMIN) ? '' : 'none';
        });

        // EHS Officer elements (ADMIN + EHS_OFFICER)
        document.querySelectorAll('.role-ehs').forEach(el => {
            el.style.display = ([HSE_CONFIG.ROLES.ADMIN, HSE_CONFIG.ROLES.EHS_OFFICER].includes(userRole)) ? '' : 'none';
        });

        // Supervisor elements (ADMIN + EHS_OFFICER + SUPERVISOR)
        document.querySelectorAll('.role-supervisor').forEach(el => {
            el.style.display = ([HSE_CONFIG.ROLES.ADMIN, HSE_CONFIG.ROLES.EHS_OFFICER, HSE_CONFIG.ROLES.SUPERVISOR].includes(userRole)) ? '' : 'none';
        });

        // Worker elements
        document.querySelectorAll('.role-worker').forEach(el => {
            el.style.display = (userRole === HSE_CONFIG.ROLES.WORKER) ? '' : 'none';
        });
    }

    // Update user info in UI
    function updateUserInfo() {
        const user = getCurrentUser();
        
        if (!user) return;

        // Determine display name (use name from localStorage)
        const displayName = user.name || user.email || 'User';
        
        // Format role for display
        const roleDisplay = user.role ? user.role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'User';

        // Update user name displays
        document.querySelectorAll('.user-name-text').forEach(el => {
            el.textContent = displayName;
        });

        // Update user email displays
        document.querySelectorAll('.user-email-text').forEach(el => {
            el.textContent = user.email || 'No email';
        });

        // Update user role displays
        document.querySelectorAll('.user-role-text').forEach(el => {
            el.textContent = roleDisplay;
        });
        
        console.log('User info updated:', { name: displayName, email: user.email, role: roleDisplay });
    }

    // Initialize auth on page load
    function init() {
        // Apply role-based UI
        applyRoleBasedUI();
        
        // Update user info
        updateUserInfo();

        // Setup logout buttons
        document.querySelectorAll('[data-logout]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                logout();
            });
        });
    }

    // Public API
    return {
        isAuthenticated,
        getCurrentUser,
        getUserRole,
        hasRole,
        hasAnyRole,
        login,
        logout,
        verifyToken,
        requireAuth,
        requireRole,
        requireAnyRole,
        applyRoleBasedUI,
        updateUserInfo,
        init
    };
})();

// Make available globally
window.Auth = Auth;
