/*
 * HSE Management System - Notifications Page
 */

(function() {
    'use strict';

    let currentPage = 0;
    let currentFilters = {
        type: '',
        status: ''
    };

    async function loadNotifications(page = 0) {
        try {
            const params = new URLSearchParams({
                page: page,
                size: 20,
                sort: 'createdAt,desc'
            });

            if (currentFilters.type) {
                params.append('type', currentFilters.type);
            }
            if (currentFilters.status === 'unread') {
                params.append('read', 'false');
            } else if (currentFilters.status === 'read') {
                params.append('read', 'true');
            }

            const response = await ApiUtils.get(`${HSE_CONFIG.API.NOTIFICATIONS.BASE}?${params}`);
            currentPage = response.number || 0;

            displayNotifications(response.content || []);
            updatePagination(response);

        } catch (error) {
            console.error('Error loading notifications:', error);
            showEmptyState('Failed to load notifications');
        }
    }

    function displayNotifications(notifications) {
        const container = document.getElementById('notificationsContainer');
        
        if (!notifications || notifications.length === 0) {
            showEmptyState('No notifications found');
            return;
        }

        container.innerHTML = notifications.map(notif => {
            const isUnread = !notif.read;
            return `
                <div class="notification-card ${isUnread ? 'unread' : ''} p-3 mb-2 border rounded" 
                     style="cursor: pointer; ${isUnread ? 'background-color: #f8f9fa;' : ''}"
                     onclick="handleNotificationClick(${notif.id}, '${notif.link || '#'}')">
                    <div class="d-flex align-items-start">
                        <div class="flex-shrink-0 me-3">
                            <div class="avatar-sm">
                                <span class="avatar-title ${getNotificationColor(notif.type)} rounded-circle">
                                    <i class="${getNotificationIcon(notif.type)} font-size-18"></i>
                                </span>
                            </div>
                        </div>
                        <div class="flex-grow-1">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 class="mb-1 ${isUnread ? 'fw-bold' : ''}">${notif.title}</h6>
                                    <p class="text-muted mb-2">${notif.message}</p>
                                    <small class="text-muted">
                                        <i class="ri-time-line align-middle"></i> 
                                        ${UIUtils.formatDate(notif.createdAt, 'relative')}
                                    </small>
                                </div>
                                <div>
                                    ${getTypeBadge(notif.type)}
                                    ${isUnread ? '<span class="badge bg-primary ms-1">New</span>' : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function getNotificationIcon(type) {
        const icons = {
            'INCIDENT': 'ri-alarm-warning-line',
            'CAPA': 'ri-task-line',
            'INSPECTION': 'ri-file-list-3-line',
            'RISK_ASSESSMENT': 'ri-shield-check-line',
            'ENVIRONMENTAL': 'ri-leaf-line',
            'USER': 'ri-user-line',
            'SYSTEM': 'ri-notification-line',
            'REMINDER': 'ri-time-line'
        };
        return icons[type] || 'ri-notification-line';
    }

    function getNotificationColor(type) {
        const colors = {
            'INCIDENT': 'bg-danger',
            'CAPA': 'bg-primary',
            'INSPECTION': 'bg-info',
            'RISK_ASSESSMENT': 'bg-warning',
            'ENVIRONMENTAL': 'bg-success',
            'USER': 'bg-secondary',
            'SYSTEM': 'bg-dark',
            'REMINDER': 'bg-warning'
        };
        return colors[type] || 'bg-primary';
    }

    function getTypeBadge(type) {
        const color = getNotificationColor(type).replace('bg-', '');
        return `<span class="badge bg-${color}">${type.replace('_', ' ')}</span>`;
    }

    function showEmptyState(message) {
        document.getElementById('notificationsContainer').innerHTML = `
            <div class="text-center py-5">
                <i class="ri-notification-off-line font-size-48 text-muted d-block mb-2"></i>
                <p class="text-muted">${message}</p>
            </div>
        `;
    }

    function updatePagination(response) {
        const info = document.getElementById('notificationsInfo');
        const pagination = document.getElementById('pagination');
        
        const pageNumber = response.number || 0;
        const pageSize = response.size || 10;
        const totalElements = response.totalElements || 0;
        const contentLength = (response.content || []).length;
        const totalPages = response.totalPages || 0;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        info.textContent = `Showing ${start} to ${end} of ${totalElements} notifications`;

        console.log('Notifications pagination data:', {
            totalPages: totalPages,
            currentPage: pageNumber,
            totalElements: totalElements
        });
        
        if (totalPages > 0) {
            UIUtils.buildPagination(
                'pagination',
                pageNumber,
                totalPages,
                (page) => loadNotifications(page)
            );
        } else {
            pagination.innerHTML = '';
        }
    }

    window.applyFilters = function() {
        currentFilters.type = document.getElementById('typeFilter').value;
        currentFilters.status = document.getElementById('statusFilter').value;
        loadNotifications(0);
    };

    window.handleNotificationClick = async function(notificationId, link) {
        try {
            await ApiUtils.put(HSE_CONFIG.API.NOTIFICATIONS.READ(notificationId));
            
            if (link && link !== '#') {
                window.location.href = link;
            } else {
                loadNotifications(currentPage);
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    window.markAllAsRead = async function() {
        try {
            UIUtils.showLoading('Marking all as read...');
            await ApiUtils.put(HSE_CONFIG.API.NOTIFICATIONS.READ_ALL);
            UIUtils.hideLoading();
            UIUtils.showSuccess('All notifications marked as read');
            loadNotifications(currentPage);
        } catch (error) {
            console.error('Error marking all as read:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to mark notifications as read');
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        loadNotifications();
    });

})();
