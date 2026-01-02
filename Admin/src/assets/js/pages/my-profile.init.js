/*
 * HSE Management System - Profile Page
 */

(function() {
    'use strict';

    let currentUserId = null;

    async function loadProfile() {
        try {
            UIUtils.showLoading('Loading profile...');
            const userId = localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.USER_ID);
            currentUserId = userId;

            const user = await ApiUtils.get(HSE_CONFIG.API.USERS.BY_ID(userId));
            UIUtils.hideLoading();

            populateProfile(user);
            populateForm(user);

        } catch (error) {
            console.error('Error loading profile:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to load profile');
        }
    }

    function populateProfile(user) {
        const initial = user.fullName.charAt(0).toUpperCase();
        document.getElementById('profileAvatar').textContent = initial;
        document.getElementById('profileFullName').textContent = user.fullName;
        document.getElementById('profileEmail').textContent = user.email;
        document.getElementById('profileRole').textContent = user.role.replace('_', ' ');
        document.getElementById('profileStatus').textContent = user.active ? 'Active' : 'Inactive';
        document.getElementById('profileStatus').className = `badge ${user.active ? 'bg-success' : 'bg-danger'} ms-1`;
        document.getElementById('profileUsername').textContent = user.username;
        document.getElementById('profileEmployeeId').textContent = user.employeeId || 'N/A';
        document.getElementById('profileDepartment').textContent = user.department || 'N/A';
        document.getElementById('profilePhone').textContent = user.phoneNumber || 'N/A';
        document.getElementById('profileCreatedAt').textContent = UIUtils.formatDate(user.createdAt, 'short');
        document.getElementById('loginCount').textContent = user.loginCount || 0;
        document.getElementById('lastLoginDate').textContent = user.lastLogin ? UIUtils.formatDate(user.lastLogin, 'relative') : 'Never';
    }

    function populateForm(user) {
        document.getElementById('fullName').value = user.fullName || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('phoneNumber').value = user.phoneNumber || '';
        document.getElementById('department').value = user.department || '';
        document.getElementById('employeeId').value = user.employeeId || '';
    }

    async function handleProfileUpdate(event) {
        event.preventDefault();
        
        const form = event.target;
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const profileData = {
            fullName: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim(),
            department: document.getElementById('department').value.trim(),
            employeeId: document.getElementById('employeeId').value.trim()
        };

        try {
            UIUtils.showLoading('Updating profile...');
            await ApiUtils.put(HSE_CONFIG.API.USERS.BY_ID(currentUserId), profileData);
            UIUtils.hideLoading();
            
            UIUtils.showSuccess('Profile updated successfully');
            
            // Update localStorage
            localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.USER_NAME, profileData.fullName);
            localStorage.setItem(HSE_CONFIG.STORAGE_KEYS.USER_EMAIL, profileData.email);
            
            // Reload profile
            loadProfile();
            
            // Update UI elements that show user info
            const userNameElements = document.querySelectorAll('.user-name-text');
            userNameElements.forEach(el => el.textContent = profileData.fullName);
            
            const userEmailElements = document.querySelectorAll('.user-email-text');
            userEmailElements.forEach(el => el.textContent = profileData.email);

        } catch (error) {
            console.error('Error updating profile:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to update profile');
        }
    }

    async function handlePasswordChange(event) {
        event.preventDefault();
        
        const form = event.target;
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword !== confirmPassword) {
            document.getElementById('confirmPassword').setCustomValidity('Passwords do not match');
            form.classList.add('was-validated');
            return;
        }

        const passwordData = {
            currentPassword: currentPassword,
            newPassword: newPassword
        };

        try {
            UIUtils.showLoading('Changing password...');
            await ApiUtils.put(`${HSE_CONFIG.API.USERS.BY_ID(currentUserId)}/change-password`, passwordData);
            UIUtils.hideLoading();
            
            UIUtils.showSuccess('Password changed successfully');
            
            // Clear form
            form.reset();
            form.classList.remove('was-validated');

        } catch (error) {
            console.error('Error changing password:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to change password');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        // Load profile data
        loadProfile();

        // Profile form
        const profileForm = document.getElementById('profileForm');
        profileForm.addEventListener('submit', handleProfileUpdate);

        // Password form
        const passwordForm = document.getElementById('passwordForm');
        passwordForm.addEventListener('submit', handlePasswordChange);

        // Password matching validation
        const newPassword = document.getElementById('newPassword');
        const confirmPassword = document.getElementById('confirmPassword');
        
        const validatePasswords = () => {
            if (newPassword.value !== confirmPassword.value) {
                confirmPassword.setCustomValidity('Passwords do not match');
            } else {
                confirmPassword.setCustomValidity('');
            }
        };

        newPassword.addEventListener('input', validatePasswords);
        confirmPassword.addEventListener('input', validatePasswords);
    });

})();
