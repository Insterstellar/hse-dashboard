/**
 * Sidebar Manager - Controls menu visibility based on user role
 */

(function() {
    'use strict';

    /**
     * Menu item configuration with role restrictions
     */
    const MENU_ITEMS = {
        // Dashboard - All roles
        'index.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        'dashboard.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        'dashboard-sales.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        
        // User Management - Admin only
        'users.html': ['ADMIN'],
        'user-create.html': ['ADMIN'],
        'user-edit.html': ['ADMIN'],
        'user-detail.html': ['ADMIN'],
        
        // Incident Management
        'incidents.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        'incident-create.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        'incident-edit.html': ['ADMIN', 'EHS_OFFICER'],
        'incident-detail.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        
        // Corrective Actions (CAPA)
        'corrective-actions.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'capa-create.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'capa-edit.html': ['ADMIN', 'EHS_OFFICER'],
        'capa-detail.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        
        // Inspections
        'inspections.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'inspection-create.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'inspection-edit.html': ['ADMIN', 'EHS_OFFICER'],
        'inspection-detail.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        
        // Risk Assessments
        'risk-assessments.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'risk-assessment-create.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'risk-assessment-edit.html': ['ADMIN', 'EHS_OFFICER'],
        'risk-assessment-detail.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        
        // Environmental
        'environmental-data.html': ['ADMIN', 'EHS_OFFICER'],
        'environmental-data-create.html': ['ADMIN', 'EHS_OFFICER'],
        'environmental-data-edit.html': ['ADMIN', 'EHS_OFFICER'],
        'environmental-data-detail.html': ['ADMIN', 'EHS_OFFICER'],
        
        // Reports & Analytics
        'reports.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'],
        'analytics.html': ['ADMIN', 'EHS_OFFICER'],
        
        // Admin Zone - Admin only
        'access-requests.html': ['ADMIN'],
        'audit-log.html': ['ADMIN'],
        'settings.html': ['ADMIN'],
        
        // Compliance & Documents
        'compliance-calendar.html': ['ADMIN', 'EHS_OFFICER'],
        'document-management.html': ['ADMIN', 'EHS_OFFICER'],
        
        // Notifications - All roles
        'notifications.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'],
        
        // Settings
        'email-settings.html': ['ADMIN', 'EHS_OFFICER'],
        
        // Profile - All roles
        'profile.html': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER']
    };

    /**
     * Menu sections with role restrictions
     */
    const MENU_SECTIONS = {
        'ADMIN ZONE': ['ADMIN'],
        'ENVIRONMENTAL': ['ADMIN', 'EHS_OFFICER'],
        'ANALYTICS & REPORTS': ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR']
    };

    /**
     * Initialize sidebar based on user role
     */
    function initSidebar() {
        const userRole = localStorage.getItem('userRole');
        
        if (!userRole) {
            // Don't show warning on auth pages
            const currentPage = window.location.pathname.split('/').pop();
            const authPages = ['auth-login.html', 'auth-register.html', 'auth-recoverpw.html', 
                             'auth-confirm-mail.html', 'auth-email-verification.html',
                             'pages-404.html', 'pages-500.html', 'pages-maintenance.html'];
            
            if (!authPages.includes(currentPage)) {
                console.warn('User role not found - session may have expired');
                // Redirect to login if not on auth page and AuthGuard is available
                if (typeof AuthGuard !== 'undefined') {
                    AuthGuard.redirectToLogin('Session expired');
                }
            }
            return;
        }

        // Filter menu items and sections
        filterMenuItems(userRole);
        filterMenuSections(userRole);
        
        // Make sidebar visible after filtering
        const sidebar = document.getElementById('sidebar-menu');
        if (sidebar) {
            sidebar.style.visibility = 'visible';
        }
    }
    
    /**
     * Hide sidebar initially to prevent flash of unauthorized items
     */
    function hideSidebarInitially() {
        const sidebar = document.getElementById('sidebar-menu');
        if (sidebar) {
            sidebar.style.visibility = 'hidden';
        }
    }

    /**
     * Filter menu items based on role
     */
    function filterMenuItems(userRole) {
        const menuItems = document.querySelectorAll('#side-menu > li:not(.menu-title)');
        
        menuItems.forEach(item => {
            const link = item.querySelector('a[href]');
            if (!link) return;

            const href = link.getAttribute('href');
            
            // Skip javascript: void links and external links
            if (!href || href.startsWith('javascript:') || href.startsWith('http')) {
                return;
            }

            // Extract filename
            const filename = href.split('/').pop().split('?')[0];
            
            // Check if this menu item has role restrictions
            const allowedRoles = MENU_ITEMS[filename];
            
            if (allowedRoles) {
                // Hide if user role not in allowed roles
                if (!allowedRoles.includes(userRole)) {
                    item.style.display = 'none';
                    item.setAttribute('data-role-hidden', 'true');
                } else {
                    item.style.display = '';
                    item.removeAttribute('data-role-hidden');
                }
            }
        });
    }

    /**
     * Filter menu sections (titles) based on role
     */
    function filterMenuSections(userRole) {
        const menuTitles = document.querySelectorAll('#side-menu > li.menu-title');
        
        menuTitles.forEach(title => {
            const titleText = title.textContent.trim();
            const allowedRoles = MENU_SECTIONS[titleText];
            
            if (allowedRoles && !allowedRoles.includes(userRole)) {
                // Hide section title
                title.style.display = 'none';
                
                // Hide all items under this section until next menu-title
                let nextElement = title.nextElementSibling;
                while (nextElement && !nextElement.classList.contains('menu-title')) {
                    if (!nextElement.hasAttribute('data-role-hidden')) {
                        nextElement.style.display = 'none';
                    }
                    nextElement = nextElement.nextElementSibling;
                }
            } else if (allowedRoles) {
                // Show section title
                title.style.display = '';
            }
        });
    }

    /**
     * Check if current page is accessible for user role
     */
    function validateCurrentPage() {
        const userRole = localStorage.getItem('userRole');
        const currentPage = window.location.pathname.split('/').pop();
        
        const allowedRoles = MENU_ITEMS[currentPage];
        
        // If page has restrictions and user doesn't have access
        if (allowedRoles && !allowedRoles.includes(userRole)) {
            console.warn(`Access denied: ${userRole} cannot access ${currentPage}`);
            return false;
        }
        
        return true;
    }

    // Hide sidebar immediately to prevent flash
    hideSidebarInitially();
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSidebar);
    } else {
        initSidebar();
    }

    // Export functions
    window.SidebarManager = {
        initSidebar,
        filterMenuItems,
        validateCurrentPage,
        hideSidebarInitially
    };

})();
