/*
 * HSE Management System - User Edit Page
 */

(function() {
    'use strict';

    let userId = null;

    function getIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadUser() {
        userId = getIdFromUrl();

        if (!userId) {
            UIUtils.showError('No user ID provided');
            setTimeout(() => window.location.href = 'users.html', 2000);
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('content').style.display = 'none';

            const user = await ApiUtils.get(HSE_CONFIG.API.USERS.BY_ID(userId));

            populateForm(user);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('content').style.display = 'block';

        } catch (error) {
            console.error('Error loading user:', error);
            UIUtils.showError('Failed to load user');
            setTimeout(() => window.location.href = 'users.html', 2000);
        }
    }

    function populateForm(user) {
        document.getElementById('fullName').value = user.name || user.fullName || '';
        document.getElementById('username').value = user.username || user.email || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('phoneNumber').value = user.phoneNumber || '';
        document.getElementById('role').value = user.role || '';
        document.getElementById('department').value = user.department || '';
        document.getElementById('employeeId').value = user.employeeId || '';
        document.getElementById('active').checked = user.isActive !== undefined ? user.isActive : user.active;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('userForm');
        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const formData = {
            name: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim() || null,
            role: document.getElementById('role').value,
            department: document.getElementById('department').value.trim() || null,
            employeeId: document.getElementById('employeeId').value.trim() || null,
            active: document.getElementById('active').checked
        };

        const submitBtn = form.querySelector('button[type="submit"]');

        try {
            UIUtils.showLoading(submitBtn);
            await ApiUtils.put(HSE_CONFIG.API.USERS.BY_ID(userId), formData);
            UIUtils.hideLoading(submitBtn);
            UIUtils.showSuccess('User updated successfully');
            
            setTimeout(() => {
                window.location.href = `user-detail.html?id=${userId}`;
            }, 1500);

        } catch (error) {
            console.error('Error updating user:', error);
            UIUtils.hideLoading(submitBtn);
            UIUtils.showError(error.message || 'Failed to update user');
        }
    }

    function handleCancel() {
        if (userId) {
            window.location.href = `user-detail.html?id=${userId}`;
        } else {
            window.location.href = 'users.html';
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadUser();

        // Form submission
        document.getElementById('userForm').addEventListener('submit', handleSubmit);
        document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    });

})();
