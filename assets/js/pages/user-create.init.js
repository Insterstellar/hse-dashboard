/*
 * HSE Management System - User Create Page
 */

(function() {
    'use strict';

    function validatePasswords() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const confirmInput = document.getElementById('confirmPassword');

        if (password !== confirmPassword) {
            confirmInput.setCustomValidity('Passwords do not match');
            return false;
        } else {
            confirmInput.setCustomValidity('');
            return true;
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('userForm');
        
        // Validate passwords match
        if (!validatePasswords()) {
            form.classList.add('was-validated');
            return;
        }

        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const formData = {
            name: document.getElementById('fullName').value.trim(),
            username: document.getElementById('username').value.trim(),
            email: document.getElementById('email').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim() || null,
            password: document.getElementById('password').value,
            role: document.getElementById('role').value,
            department: document.getElementById('department').value.trim() || null,
            employeeId: document.getElementById('employeeId').value.trim() || null,
            active: document.getElementById('active').checked
        };

        console.log('Sending user data:', JSON.stringify(formData, null, 2));

        const submitBtn = form.querySelector('button[type="submit"]');

        try {
            UIUtils.showLoading(submitBtn);
            const response = await ApiUtils.post(HSE_CONFIG.API.USERS.LIST, formData);
            UIUtils.hideLoading(submitBtn);
            UIUtils.showSuccess('User created successfully');
            
            setTimeout(() => {
                // Redirect to user detail if we have an ID, otherwise go to users list
                if (response && response.id) {
                    window.location.href = `user-detail.html?id=${response.id}`;
                } else {
                    window.location.href = 'users.html';
                }
            }, 1500);

        } catch (error) {
            console.error('Error creating user:', error);
            console.error('Error details:', JSON.stringify(error, null, 2));
            UIUtils.hideLoading(submitBtn);
            
            // Handle specific error messages
            if (error.message && error.message.includes('already exists')) {
                UIUtils.showError('Username or email already exists. Please use different credentials.');
            } else if (error.message && error.message.includes('Validation failed')) {
                // Show more detailed validation error
                const details = error.details ? ': ' + Object.values(error.details).join(', ') : '';
                UIUtils.showError('Validation failed' + details);
            } else if (error.status === 500) {
                // 500 error - backend issue
                UIUtils.showError('Server error occurred. Please contact the system administrator or try again later.');
            } else {
                UIUtils.showError(error.message || 'Failed to create user. Please try again.');
            }
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        // Password validation
        document.getElementById('confirmPassword').addEventListener('input', validatePasswords);
        document.getElementById('password').addEventListener('input', validatePasswords);

        // Form submission
        document.getElementById('userForm').addEventListener('submit', handleSubmit);
    });

})();
