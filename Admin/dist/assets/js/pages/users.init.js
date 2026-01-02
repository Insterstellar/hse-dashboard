/*
 * HSE Management System - User Management List Page
 */

(function() {
    'use strict';

    let currentPage = 0;
    let totalPages = 0;
    let filters = {
        search: '',
        role: '',
        active: ''
    };

    async function loadStatistics(allUsers = null) {
        try {
            // If we don't have all users yet, fetch them without pagination
            if (!allUsers) {
                const response = await ApiUtils.get(HSE_CONFIG.API.USERS.LIST, {
                    page: 0,
                    size: 10000 // Get all users for stats
                });
                allUsers = response.content || [];
            }

            // Calculate statistics from user list
            const totalUsers = allUsers.length;
            const activeUsers = allUsers.filter(user => user.isActive || user.active).length;
            const adminCount = allUsers.filter(user => user.role === 'ADMIN').length;
            const ehsCount = allUsers.filter(user => user.role === 'EHS_OFFICER').length;

            document.getElementById('totalUsers').textContent = totalUsers;
            document.getElementById('activeUsers').textContent = activeUsers;
            document.getElementById('adminCount').textContent = adminCount;
            document.getElementById('ehsCount').textContent = ehsCount;
        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set placeholder values on error
            document.getElementById('totalUsers').textContent = '-';
            document.getElementById('activeUsers').textContent = '-';
            document.getElementById('adminCount').textContent = '-';
            document.getElementById('ehsCount').textContent = '-';
        }
    }

    async function loadUsers(page = 0) {
        try {
            const params = {
                page: page,
                size: 10,
                sort: 'createdAt,desc'
            };

            if (filters.search) params.search = filters.search;
            if (filters.role) params.role = filters.role;
            if (filters.active !== '') params.active = filters.active;

            const response = await ApiUtils.get(HSE_CONFIG.API.USERS.LIST, params);

            currentPage = response.number || 0;
            totalPages = response.totalPages || 0;

            populateTable(response.content || []);
            updatePagination(response);

        } catch (error) {
            console.error('Error loading users:', error);
            showEmptyState('Failed to load users');
        }
    }

    function populateTable(users) {
        const tbody = document.getElementById('usersTableBody');
        
        if (!users || users.length === 0) {
            showEmptyState('No users found');
            return;
        }

        tbody.innerHTML = users.map(user => `
            <tr>
                <td>#${user.id}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-xs me-2">
                            <span class="avatar-title rounded-circle bg-soft-primary text-primary">
                                ${(user.name || user.fullName || 'U').charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div>
                            <h6 class="mb-0 font-size-14">${user.name || user.fullName || 'Unknown'}</h6>
                        </div>
                    </div>
                </td>
                <td>${user.email}</td>
                <td>${getRoleBadge(user.role)}</td>
                <td>${user.department || 'N/A'}</td>
                <td>${getStatusBadge(user.isActive !== undefined ? user.isActive : user.active)}</td>
                <td>${user.lastLogin ? UIUtils.formatDate(user.lastLogin, 'short') : 'Never'}</td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-info" onclick="viewUser('${user.id}')" title="View">
                            <i class="bx bx-show"></i>
                        </button>
                        ${checkPermission('users', 'update') ? `
                        <button class="btn btn-sm btn-primary" onclick="editUser('${user.id}')" title="Edit">
                            <i class="bx bx-edit"></i>
                        </button>
                        ` : ''}
                        ${checkPermission('users', 'activate') ? `
                        <button class="btn btn-sm btn-${(user.isActive !== undefined ? user.isActive : user.active) ? 'warning' : 'success'}" 
                            onclick="toggleUserStatus('${user.id}', ${user.isActive !== undefined ? user.isActive : user.active})" 
                            title="${(user.isActive !== undefined ? user.isActive : user.active) ? 'Deactivate' : 'Activate'}">
                            <i class="bx ${(user.isActive !== undefined ? user.isActive : user.active) ? 'bx-user-x' : 'bx-user-check'}"></i>
                        </button>
                        ` : ''}
                        ${checkPermission('users', 'delete') ? `
                        <button class="btn btn-sm btn-danger" onclick="deleteUser('${user.id}')" title="Delete">
                            <i class="bx bx-trash"></i>
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function getRoleBadge(role) {
        const roleColors = {
            'ADMIN': 'danger',
            'EHS_OFFICER': 'info',
            'SUPERVISOR': 'warning',
            'WORKER': 'secondary'
        };
        const color = roleColors[role] || 'secondary';
        return `<span class="badge bg-${color}">${role.replace('_', ' ')}</span>`;
    }

    function getStatusBadge(active) {
        return active 
            ? '<span class="badge bg-success">Active</span>' 
            : '<span class="badge bg-secondary">Inactive</span>';
    }

    function showEmptyState(message) {
        document.getElementById('usersTableBody').innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <i class="bx bx-user font-size-48 text-muted d-block mb-2"></i>
                    <p class="text-muted">${message}</p>
                </td>
            </tr>
        `;
    }

    function updatePagination(response) {
        const info = document.getElementById('usersInfo');
        
        const pageNumber = response.number || 0;
        const pageSize = response.size || 10;
        const totalElements = response.totalElements || 0;
        const contentLength = (response.content || []).length;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        
        info.textContent = `Showing ${start} to ${end} of ${totalElements} users`;

        // buildPagination modifies the container directly, doesn't return a value
        UIUtils.buildPagination(
            'pagination',
            pageNumber,
            response.totalPages || 0,
            (page) => loadUsers(page)
        );
    }

    function applyFilters() {
        filters.search = document.getElementById('searchInput').value.trim();
        filters.role = document.getElementById('roleFilter').value;
        filters.active = document.getElementById('statusFilter').value;
        loadUsers(0);
    }

    function resetFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('roleFilter').value = '';
        document.getElementById('statusFilter').value = '';
        filters = { search: '', role: '', active: '' };
        loadUsers(0);
    }

    window.viewUser = function(id) {
        window.location.href = `user-detail.html?id=${id}`;
    };

    window.editUser = function(id) {
        window.location.href = `user-edit.html?id=${id}`;
    };

    window.toggleUserStatus = async function(id, currentStatus) {
        const action = currentStatus ? 'deactivate' : 'activate';
        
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

        try {
            const endpoint = currentStatus 
                ? HSE_CONFIG.API.USERS.DEACTIVATE(id) 
                : HSE_CONFIG.API.USERS.ACTIVATE(id);
            
            await ApiUtils.patch(endpoint, {});
            UIUtils.showSuccess(`User ${action}d successfully`);
            loadStatistics();
            loadUsers(currentPage);
        } catch (error) {
            console.error(`Error ${action}ing user:`, error);
            UIUtils.showError(`Failed to ${action} user. ${error.message || 'Please try again.'}`);
        }
    };

    window.deleteUser = async function(id) {
        const result = await Swal.fire({
            title: 'Delete User',
            html: '<p class="mb-0">Are you sure you want to delete this user? This action cannot be undone.</p>',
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

        // Show loading state
        const deleteBtn = event.target.closest('button');
        if (deleteBtn) {
            deleteBtn.disabled = true;
            deleteBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
        }

        ApiUtils.delete(HSE_CONFIG.API.USERS.BY_ID(id))
            .then(() => {
                UIUtils.showSuccess('User deleted successfully');
                loadStatistics();
                loadUsers(currentPage);
            })
            .catch(error => {
                console.error('Error deleting user:', error);
                UIUtils.showError(error.message || 'Failed to delete user');
                if (deleteBtn) {
                    deleteBtn.disabled = false;
                    deleteBtn.innerHTML = '<i class="bx bx-trash"></i>';
                }
            });
    };

    /**
     * Initialize permissions for page elements
     */
    function initPermissions() {
        const userRole = localStorage.getItem('userRole');
        
        // Check if user has permission to create users
        const addUserBtn = document.getElementById('addUserBtn');
        if (addUserBtn && !checkPermission('users', 'create')) {
            addUserBtn.style.display = 'none';
        }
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
        loadStatistics();
        loadUsers();

        document.getElementById('applyFilters').addEventListener('click', applyFilters);
        document.getElementById('resetFilters').addEventListener('click', resetFilters);

        document.getElementById('searchInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') applyFilters();
        });
    });

})();
