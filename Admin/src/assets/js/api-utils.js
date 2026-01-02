/*
 * HSE Management System - API Utility Functions
 * Handles all API calls with authentication
 */

const ApiUtils = (function() {
    'use strict';

    // Get JWT token from localStorage
    function getToken() {
        return localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN);
    }

    // Get base API URL
    function getBaseUrl() {
        return HSE_CONFIG.API_BASE_URL;
    }

    // Build full URL
    function buildUrl(endpoint) {
        return `${getBaseUrl()}${endpoint}`;
    }

    // Get default headers
    function getHeaders(includeAuth = true, isMultipart = false) {
        const headers = {};
        
        if (!isMultipart) {
            headers['Content-Type'] = 'application/json';
        }
        
        if (includeAuth) {
            const token = getToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
        }
        
        return headers;
    }

    // Handle API response
    async function handleResponse(response) {
        // Check if token expired (but not on login page)
        if (response.status === 401) {
            const currentPage = window.location.pathname.split('/').pop();
            const isAuthPage = currentPage === 'auth-login.html' || 
                              currentPage === 'auth-register.html' ||
                              currentPage === 'auth-recoverpw.html';
            
            if (!isAuthPage) {
                // Check if we're in the middle of auth verification
                // to avoid conflicts with auth-guard.js
                const isAuthCheck = response.url && response.url.includes('/api/auth/me');
                
                if (!isAuthCheck) {
                    // Clear only auth-related data (not all localStorage)
                    console.log('401 Unauthorized - clearing auth session');
                    localStorage.removeItem('jwtToken');
                    localStorage.removeItem('userId');
                    localStorage.removeItem('userName');
                    localStorage.removeItem('userEmail');
                    localStorage.removeItem('userRole');
                    localStorage.removeItem('sessionStartTime');
                    window.location.replace('auth-login.html');
                }
                
                throw new Error('Session expired. Please login again.');
            }
            
            // On login page, just throw error without redirecting
            throw new Error('Invalid credentials');
        }

        // Check for other errors
        if (!response.ok) {
            const error = await response.json().catch(() => ({
                message: 'An error occurred'
            }));
            
            // Create error object with all details
            const err = new Error(error.message || `HTTP ${response.status}: ${response.statusText}`);
            err.status = response.status;
            err.details = error.details || error.errors || {};
            err.timestamp = error.timestamp;
            throw err;
        }

        // Return JSON response
        return response.json().catch(() => null);
    }

    // Check if we should redirect to error page
    function shouldRedirectToErrorPage() {
        // Don't redirect if already on error page
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'pages-maintenance.html' || currentPage === 'pages-maintenance-error.html') {
            return false;
        }
        
        // Don't redirect if on auth pages (they handle errors differently)
        const isAuthPage = currentPage === 'auth-login.html' || 
                          currentPage === 'auth-register.html' ||
                          currentPage === 'index.html' ||
                          currentPage === '';
        if (isAuthPage) {
            return false;
        }
        
        return true;
    }

    // Redirect to error page with context
    function redirectToErrorPage(type, message, autoRetry = true) {
        // Save current page for return
        const currentPage = window.location.href;
        sessionStorage.setItem('errorReturnUrl', currentPage);
        
        // Build error page URL with parameters
        const params = new URLSearchParams({
            type: type,
            message: message,
            autoRetry: autoRetry
        });
        
        window.location.href = `pages-maintenance.html?${params.toString()}`;
    }

    // GET request
    async function get(endpoint, params = {}) {
        try {
            const url = new URL(buildUrl(endpoint));
            
            // Add query parameters
            Object.keys(params).forEach(key => {
                if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                    url.searchParams.append(key, params[key]);
                }
            });

            const response = await fetch(url, {
                method: 'GET',
                headers: getHeaders()
            });

            return handleResponse(response);
        } catch (error) {
            // Handle network errors - LOG ONLY, don't redirect
            // This prevents maintenance page redirects when backend is temporarily down
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn(`API network error on ${endpoint}:`, error.message);
                // Only redirect if explicitly in maintenance mode flag is set
                if (localStorage.getItem('maintenanceMode') === 'true' && shouldRedirectToErrorPage()) {
                    redirectToErrorPage('network', 'Unable to connect to the server. Please check your connection.');
                }
            } else if (error.name === 'AbortError') {
                console.warn(`API timeout on ${endpoint}:`, error.message);
            }
            throw error;
        }
    }

    // POST request
    async function post(endpoint, data = {}, includeAuth = true) {
        try {
            const response = await fetch(buildUrl(endpoint), {
                method: 'POST',
                headers: getHeaders(includeAuth),
                body: JSON.stringify(data)
            });

            return handleResponse(response);
        } catch (error) {
            // Handle network errors - LOG ONLY, don't redirect
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn(`API network error on ${endpoint}:`, error.message);
                // Only redirect if explicitly in maintenance mode flag is set
                if (localStorage.getItem('maintenanceMode') === 'true' && shouldRedirectToErrorPage()) {
                    redirectToErrorPage('network', 'Unable to connect to the server. Please check your connection.');
                }
            } else if (error.name === 'AbortError') {
                console.warn(`API timeout on ${endpoint}:`, error.message);
            }
            throw error;
        }
    }

    // PUT request
    async function put(endpoint, data = {}) {
        try {
            const response = await fetch(buildUrl(endpoint), {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });

            return handleResponse(response);
        } catch (error) {
            // Handle network errors - LOG ONLY, don't redirect
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn(`API network error on ${endpoint}:`, error.message);
                // Only redirect if explicitly in maintenance mode flag is set
                if (localStorage.getItem('maintenanceMode') === 'true' && shouldRedirectToErrorPage()) {
                    redirectToErrorPage('network', 'Unable to connect to the server. Please check your connection.');
                }
            }
            throw error;
        }
    }

    // PATCH request
    async function patch(endpoint, data = {}) {
        try {
            const response = await fetch(buildUrl(endpoint), {
                method: 'PATCH',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });

            return handleResponse(response);
        } catch (error) {
            // Handle network errors - LOG ONLY, don't redirect
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn(`API network error on ${endpoint}:`, error.message);
                // Only redirect if explicitly in maintenance mode flag is set
                if (localStorage.getItem('maintenanceMode') === 'true' && shouldRedirectToErrorPage()) {
                    redirectToErrorPage('network', 'Unable to connect to the server. Please check your connection.');
                }
            }
            throw error;
        }
    }

    // DELETE request
    async function del(endpoint) {
        try {
            const response = await fetch(buildUrl(endpoint), {
                method: 'DELETE',
                headers: getHeaders()
            });

            return handleResponse(response);
        } catch (error) {
            // Handle network errors - LOG ONLY, don't redirect
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn(`API network error on ${endpoint}:`, error.message);
                // Only redirect if explicitly in maintenance mode flag is set
                if (localStorage.getItem('maintenanceMode') === 'true' && shouldRedirectToErrorPage()) {
                    redirectToErrorPage('network', 'Unable to connect to the server. Please check your connection.');
                }
            }
            throw error;
        }
    }

    // Upload file(s)
    async function uploadFile(endpoint, fileInput, fieldName = 'file') {
        const formData = new FormData();
        
        if (fileInput.files.length === 1) {
            formData.append(fieldName, fileInput.files[0]);
        } else {
            Array.from(fileInput.files).forEach(file => {
                formData.append('files', file);
            });
        }

        const response = await fetch(buildUrl(endpoint), {
            method: 'POST',
            headers: getHeaders(true, true), // Auth but no Content-Type for multipart
            body: formData
        });

        return handleResponse(response);
    }

    // Download file - returns blob for manual handling
    async function downloadFile(endpoint, params = {}) {
        const url = new URL(buildUrl(endpoint));
        
        // Add query parameters
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                url.searchParams.append(key, params[key]);
            }
        });

        const response = await fetch(url, {
            method: 'GET',
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error('Download failed');
        }

        return await response.blob();
    }

    // Public API
    return {
        get,
        post,
        put,
        patch,
        delete: del,
        uploadFile,
        downloadFile,
        getToken,
        buildUrl
    };
})();

// Make available globally
window.ApiUtils = ApiUtils;
