/*
 * HSE Management System - User Detail Page
 */

(function() {
    'use strict';

    let userId = null;
    let currentUser = null;

    function getIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadDetails() {
        userId = getIdFromUrl();

        if (!userId) {
            showError('No user ID provided');
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('content').style.display = 'none';
            document.getElementById('errorState').style.display = 'none';

            currentUser = await ApiUtils.get(HSE_CONFIG.API.USERS.BY_ID(userId));
            
            console.log('User data received:', JSON.stringify(currentUser, null, 2));

            populateDetails(currentUser);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('content').style.display = 'block';

        } catch (error) {
            console.error('Error loading user:', error);
            showError(error.message || 'Failed to load user');
        }
    }

    function populateDetails(user) {
        const displayName = user.name || user.fullName || 'Unknown User';
        
        document.getElementById('breadcrumbId').textContent = `#${user.id}`;
        document.getElementById('userId').textContent = user.id;
        document.getElementById('username').textContent = user.username || 'N/A';
        document.getElementById('userName').textContent = displayName;
        document.getElementById('userEmail').textContent = user.email;
        document.getElementById('fullName').textContent = displayName;
        document.getElementById('employeeId').textContent = user.employeeId || 'N/A';
        document.getElementById('phoneNumber').textContent = user.phoneNumber || 'Not provided';
        document.getElementById('department').textContent = user.department || 'Not assigned';

        // Avatar
        document.getElementById('userAvatar').textContent = displayName.charAt(0).toUpperCase();

        // Role badge
        const roleColors = {
            'ADMIN': 'danger',
            'EHS_OFFICER': 'info',
            'SUPERVISOR': 'warning',
            'WORKER': 'secondary'
        };
        const roleColor = roleColors[user.role] || 'secondary';
        document.getElementById('userRole').innerHTML = `
            <span class="badge bg-${roleColor} font-size-14">
                ${user.role.replace('_', ' ')}
            </span>
        `;

        // Status
        document.getElementById('userStatus').innerHTML = user.isActive
            ? '<span class="badge bg-success font-size-14">Active</span>'
            : '<span class="badge bg-secondary font-size-14">Inactive</span>';

        // Update toggle button
        document.getElementById('statusBtnText').textContent = user.isActive ? 'Deactivate' : 'Activate';
        const toggleBtn = document.getElementById('toggleStatusBtn');
        toggleBtn.className = user.isActive ? 'btn btn-warning' : 'btn btn-success';
        toggleBtn.querySelector('i').className = user.isActive 
            ? 'ri-user-unfollow-line align-middle me-1' 
            : 'ri-user-follow-line align-middle me-1';

        // Activity
        document.getElementById('lastLogin').textContent = user.lastLogin 
            ? UIUtils.formatDate(user.lastLogin, 'long') 
            : 'Never logged in';
        document.getElementById('loginCount').textContent = user.loginCount || '0';
        document.getElementById('createdAt').textContent = UIUtils.formatDate(user.createdAt, 'long');
        document.getElementById('updatedAt').textContent = UIUtils.formatDate(user.updatedAt, 'long');
    }

    function showError(message) {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('content').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    function editUser() {
        if (userId) {
            window.location.href = `user-edit.html?id=${userId}`;
        }
    }

    async function toggleUserStatus() {
        if (!currentUser) return;

        const action = currentUser.active ? 'deactivate' : 'activate';
        
        const result = await Swal.fire({
            title: `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
            html: `<p class="mb-0">Are you sure you want to ${action} this user?</p>`,
            icon: 'question',
            iconColor: '#556ee6',
            showCancelButton: true,
            confirmButtonColor: '#556ee6',
            cancelButtonColor: '#74788d',
            confirmButtonText: '<i class="bx bx-check me-1"></i> Yes',
            cancelButtonText: '<i class="bx bx-x me-1"></i> Cancel',
            customClass: {
                confirmButton: 'btn btn-primary btn-lg px-4',
                cancelButton: 'btn btn-secondary btn-lg px-4'
            },
            reverseButtons: true
        });
        
        if (!result.isConfirmed) {
            return;
        }

        ApiUtils.patch(HSE_CONFIG.API.USERS.BY_ID(userId), { active: !currentUser.active })
            .then(() => {
                UIUtils.showSuccess(`User ${action}d successfully`);
                setTimeout(() => location.reload(), 1500);
            })
            .catch(error => {
                console.error(`Error ${action}ing user:`, error);
                UIUtils.showError(error.message || `Failed to ${action} user`);
            });
    }

    async function deleteUser() {
        if (!userId) return;

        const displayName = currentUser.name || currentUser.fullName || 'this user';
        const result = await Swal.fire({
            title: 'Delete User',
            html: `<p class="mb-0">Are you sure you want to delete <strong>${displayName}</strong>? This action cannot be undone.</p>`,
            icon: 'warning',
            iconColor: '#f46a6a',
            showCancelButton: true,
            confirmButtonColor: '#f46a6a',
            cancelButtonColor: '#74788d',
            confirmButtonText: '<i class="bx bx-trash me-1"></i> Yes, Delete',
            cancelButtonText: '<i class="bx bx-x me-1"></i> Cancel',
            customClass: {
                confirmButton: 'btn btn-danger btn-lg px-4',
                cancelButton: 'btn btn-secondary btn-lg px-4'
            },
            reverseButtons: true
        });
        
        if (!result.isConfirmed) {
            return;
        }

        ApiUtils.delete(HSE_CONFIG.API.USERS.BY_ID(userId))
            .then(() => {
                UIUtils.showSuccess('User deleted successfully');
                setTimeout(() => {
                    window.location.href = 'users.html';
                }, 1500);
            })
            .catch(error => {
                console.error('Error deleting user:', error);
                UIUtils.showError(error.message || 'Failed to delete user');
            });
    }

    async function resetPassword() {
        if (!currentUser) return;

        const result = await Swal.fire({
            title: 'Send Password Reset',
            html: `<p class="mb-0">Send password reset email to <strong>${currentUser.email}</strong>?</p>`,
            icon: 'question',
            iconColor: '#556ee6',
            showCancelButton: true,
            confirmButtonColor: '#556ee6',
            cancelButtonColor: '#74788d',
            confirmButtonText: '<i class="bx bx-envelope me-1"></i> Send Email',
            cancelButtonText: '<i class="bx bx-x me-1"></i> Cancel',
            customClass: {
                confirmButton: 'btn btn-primary btn-lg px-4',
                cancelButton: 'btn btn-secondary btn-lg px-4'
            },
            reverseButtons: true
        });
        
        if (!result.isConfirmed) {
            return;
        }

        ApiUtils.post(HSE_CONFIG.API.USERS.RESET_PASSWORD(userId), {})
            .then(() => {
                UIUtils.showSuccess('Password reset email sent successfully');
            })
            .catch(error => {
                console.error('Error resetting password:', error);
                UIUtils.showError(error.message || 'Failed to send password reset email');
            });
    }

    /**
     * Initialize permissions for page elements
     */
    function initPermissions() {
        const buttons = document.querySelectorAll('[data-permission]');
        
        buttons.forEach(button => {
            const permission = button.getAttribute('data-permission');
            const [resource, action] = permission.split('.');
            
            if (!checkPermission(resource, action)) {
                button.style.display = 'none';
            }
        });
    }

    /**
     * Check if user has permission for an action
     */
    function checkPermission(resource, action) {
        const userRole = localStorage.getItem('userRole');
        
        if (typeof window.PermissionsManager === 'undefined') {
            console.warn('PermissionsManager not loaded');
            return false;
        }
        
        return window.PermissionsManager.hasActionPermission(userRole, resource, action);
    }

    document.addEventListener('DOMContentLoaded', function() {
        initPermissions();
        loadDetails();

        document.getElementById('editBtn').addEventListener('click', editUser);
        document.getElementById('toggleStatusBtn').addEventListener('click', toggleUserStatus);
        document.getElementById('deleteBtn').addEventListener('click', deleteUser);
        document.getElementById('resetPasswordBtn').addEventListener('click', resetPassword);
    });

})();
