/*
 * HSE Management System - Notifications Manager
 * Handles real-time notifications in the topbar
 */

(function() {
    'use strict';

    let notificationCheckInterval = null;

    async function loadNotifications() {
        try {
            const response = await ApiUtils.get(HSE_CONFIG.API.NOTIFICATIONS.BASE, { 
                page: 0, 
                size: 5,
                sort: 'createdAt,desc'
            });

            updateNotificationBadge(response.unreadCount || 0);
            displayNotifications(response.content || []);

        } catch (error) {
            // Gracefully handle notification load failures
            // Don't break the UI if backend is temporarily unavailable
            console.warn('Unable to load notifications (backend may be unavailable):', error.message);
            // Show 0 notifications instead of breaking
            updateNotificationBadge(0);
            displayNotifications([]);
        }
    }

    function updateNotificationBadge(count) {
        const badge = document.getElementById('notificationBadge');
        if (badge) {
            if (count > 0) {
                badge.textContent = count > 99 ? '99+' : count;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    function displayNotifications(notifications) {
        const container = document.getElementById('notificationsList');
        
        if (!notifications || notifications.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4">
                    <i class="ri-notification-off-line font-size-48 text-muted d-block mb-2"></i>
                    <p class="text-muted">No notifications</p>
                </div>
            `;
            return;
        }

        container.innerHTML = notifications.map(notif => {
            const isUnread = !notif.read;
            return `
                <a href="javascript:void(0);" class="text-reset notification-item ${isUnread ? 'bg-light' : ''}" 
                   onclick="handleNotificationClick(${notif.id}, '${notif.link || '#'}')">
                    <div class="d-flex">
                        <div class="flex-shrink-0 avatar-sm me-3">
                            <span class="avatar-title ${getNotificationColor(notif.type)} rounded-circle font-size-18">
                                <i class="${getNotificationIcon(notif.type)}"></i>
                            </span>
                        </div>
                        <div class="flex-grow-1">
                            <p class="text-muted font-size-11 mb-0 float-end">${UIUtils.formatDate(notif.createdAt, 'relative')}</p>
                            <h6 class="mb-1 ${isUnread ? 'fw-bold' : ''}">${notif.title}</h6>
                            <div>
                                <p class="mb-0 font-size-13 text-muted">${notif.message}</p>
                            </div>
                        </div>
                    </div>
                </a>
            `;
        }).join('');
    }

    function getNotificationIcon(type) {
        const icons = {
            'INCIDENT': 'bx bx-alarm-warning',
            'CAPA': 'bx bx-task',
            'INSPECTION': 'bx bx-file-list',
            'RISK_ASSESSMENT': 'bx bx-shield-check',
            'ENVIRONMENTAL': 'bx bx-leaf',
            'USER': 'bx bx-user',
            'SYSTEM': 'bx bx-bell',
            'REMINDER': 'bx bx-time'
        };
        return icons[type] || 'bx bx-bell';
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

    window.handleNotificationClick = async function(notificationId, link) {
        try {
            // Mark as read
            await ApiUtils.put(HSE_CONFIG.API.NOTIFICATIONS.READ(notificationId));
            
            // Reload notifications to update badge
            loadNotifications();
            
            // Navigate if link exists
            if (link && link !== '#') {
                window.location.href = link;
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    window.markAllAsRead = async function() {
        try {
            await ApiUtils.put(HSE_CONFIG.API.NOTIFICATIONS.READ_ALL);
            UIUtils.showSuccess('All notifications marked as read');
            loadNotifications();
        } catch (error) {
            console.error('Error marking all as read:', error);
            UIUtils.showError('Failed to mark notifications as read');
        }
    };

    function startNotificationPolling() {
        // Load immediately
        loadNotifications();
        
        // Then poll every 30 seconds
        notificationCheckInterval = setInterval(() => {
            loadNotifications();
        }, HSE_CONFIG.SETTINGS.NOTIFICATION_REFRESH_INTERVAL || 30000);
    }

    function stopNotificationPolling() {
        if (notificationCheckInterval) {
            clearInterval(notificationCheckInterval);
            notificationCheckInterval = null;
        }
    }

    // Initialize when DOM is ready (only if authenticated)
    function initializeNotifications() {
        // Only start polling if user is authenticated
        if (typeof Auth !== 'undefined' && Auth.isAuthenticated()) {
            startNotificationPolling();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeNotifications);
    } else {
        initializeNotifications();
    }

    // Clean up on page unload
    window.addEventListener('beforeunload', stopNotificationPolling);

    // Make functions available globally
    window.NotificationsManager = {
        load: loadNotifications,
        start: startNotificationPolling,
        stop: stopNotificationPolling
    };

})();
