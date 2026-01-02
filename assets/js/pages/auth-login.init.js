/*
 * HSE Management System - Login Page
 * Handles user authentication
 */

(function() {
    'use strict';

    // Handle login form submission
    document.addEventListener('DOMContentLoaded', function() {
        // Check for session messages (from auth-guard redirects)
        const sessionMessage = sessionStorage.getItem('loginMessage');
        if (sessionMessage) {
            Swal.fire({
                icon: 'warning',
                title: 'Session Expired',
                text: sessionMessage,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true
            });
            sessionStorage.removeItem('loginMessage');
        }
        
        // Check if coming from logout
        const urlParams = new URLSearchParams(window.location.search);
        const isLogout = urlParams.get('logout') === 'true';
        
        // Redirect if already logged in (but not if just logged out)
        if (Auth.isAuthenticated() && !isLogout) {
            window.location.href = 'dashboard.html';
            return;
        }
        
        // Clear URL parameter after checking
        if (isLogout) {
            window.history.replaceState({}, document.title, 'auth-login.html');
        }

        const loginForm = document.querySelector('form');
        const submitButton = loginForm.querySelector('button[type="submit"]');
        
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            // Get form values
            const email = document.getElementById('username').value.trim();
            const password = document.getElementById('password-input').value;

            // Basic validation
            if (!email || !password) {
                UIUtils.showError('Please enter both email and password');
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                UIUtils.showError('Please enter a valid email address');
                return;
            }

            // Show loading state
            UIUtils.showLoading(submitButton);

            // Always hide loading and show result
            let loginResult = null;
            
            try {
                // Attempt login
                loginResult = await Auth.login(email, password);
                console.log('Login result:', loginResult);
            } catch (error) {
                console.error('Login exception:', error);
                loginResult = {
                    success: false,
                    error: 'Unable to connect to the server. Please check your internet connection and try again.'
                };
            } finally {
                // Always hide loading
                UIUtils.hideLoading(submitButton);
            }

            // Handle result
            if (loginResult && loginResult.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Login Successful',
                    text: 'Redirecting to dashboard...',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true
                });
                
                // Redirect after short delay
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                // Show error - this MUST always run on failure
                const errorMsg = (loginResult && loginResult.error) || 'Invalid email or password. Please check your credentials and try again.';
                
                console.log('Showing error dialog:', errorMsg);
                
                await Swal.fire({
                    icon: 'error',
                    title: 'Login Failed',
                    html: `<p class="mb-0">${errorMsg}</p>`,
                    confirmButtonColor: '#556ee6',
                    confirmButtonText: 'Try Again',
                    customClass: {
                        confirmButton: 'btn btn-primary px-4'
                    },
                    allowOutsideClick: false
                });
                
                // Focus back on email field after closing dialog
                document.getElementById('username').focus();
            }
        });

        // Password visibility toggle (if not already handled by template)
        const passwordAddon = document.getElementById('password-addon');
        const passwordInput = document.getElementById('password-input');
        
        if (passwordAddon && passwordInput) {
            passwordAddon.addEventListener('click', function() {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                const icon = this.querySelector('i');
                if (icon) {
                    icon.classList.toggle('mdi-eye-outline');
                    icon.classList.toggle('mdi-eye-off-outline');
                }
            });
        }

        // Handle "Remember Me" checkbox
        const rememberCheckbox = document.getElementById('auth-remember-check');
        const savedEmail = localStorage.getItem('rememberedEmail');
        
        if (savedEmail) {
            document.getElementById('username').value = savedEmail;
            if (rememberCheckbox) {
                rememberCheckbox.checked = true;
            }
        }

        if (rememberCheckbox) {
            rememberCheckbox.addEventListener('change', function() {
                if (!this.checked) {
                    localStorage.removeItem('rememberedEmail');
                }
            });
        }

        // Save email if "Remember Me" is checked
        loginForm.addEventListener('submit', function() {
            const rememberMe = document.getElementById('auth-remember-check');
            const email = document.getElementById('username').value;
            
            if (rememberMe && rememberMe.checked) {
                localStorage.setItem('rememberedEmail', email);
            } else {
                localStorage.removeItem('rememberedEmail');
            }
        });
    });
})();
