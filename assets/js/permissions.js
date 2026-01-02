/**
 * Role-Based Access Control (RBAC) Configuration
 * Defines permissions for each user role
 */

const PERMISSIONS = {
    ADMIN: {
        name: 'Administrator',
        pages: [
            // Dashboard
            'index.html',
            'dashboard-sales.html',
            
            // User Management (Admin only)
            'users.html',
            'user-create.html',
            'user-edit.html',
            'user-detail.html',
            
            // Incident Management
            'incidents.html',
            'incident-create.html',
            'incident-edit.html',
            'incident-detail.html',
            
            // Corrective Actions (CAPA)
            'corrective-actions.html',
            'capa-create.html',
            'capa-edit.html',
            'capa-detail.html',
            
            // Inspections
            'inspections.html',
            'inspection-create.html',
            'inspection-edit.html',
            'inspection-detail.html',
            
            // Risk Assessments
            'risk-assessments.html',
            'risk-assessment-create.html',
            'risk-assessment-edit.html',
            'risk-assessment-detail.html',
            
            // Environmental
            'environmental-data.html',
            'environmental-data-create.html',
            'environmental-data-edit.html',
            'environmental-data-detail.html',
            
            // Reports & Analytics
            'reports.html',
            'analytics.html',
            
            // Admin Zone
            'access-requests.html',
            'audit-log.html',
            'settings.html',
            
            // Compliance
            'compliance-calendar.html',
            
            // Documents
            'document-management.html',
            
            // Notifications
            'notifications.html',
            
            // Settings
            'email-settings.html',
            
            // Profile
            'profile.html'
        ],
        actions: {
            users: ['create', 'read', 'update', 'delete', 'activate', 'deactivate'],
            incidents: ['create', 'read', 'update', 'delete', 'approve', 'reject'],
            trainings: ['create', 'read', 'update', 'delete', 'assign'],
            compliance: ['create', 'read', 'update', 'delete'],
            documents: ['create', 'read', 'update', 'delete', 'approve']
        }
    },
    
    EHS_OFFICER: {
        name: 'EHS Officer',
        pages: [
            // Dashboard
            'index.html',
            'dashboard-sales.html',
            
            // Incident Management
            'incidents.html',
            'incident-create.html',
            'incident-edit.html',
            'incident-detail.html',
            
            // Corrective Actions (CAPA)
            'corrective-actions.html',
            'capa-create.html',
            'capa-edit.html',
            'capa-detail.html',
            
            // Inspections
            'inspections.html',
            'inspection-create.html',
            'inspection-edit.html',
            'inspection-detail.html',
            
            // Risk Assessments
            'risk-assessments.html',
            'risk-assessment-create.html',
            'risk-assessment-edit.html',
            'risk-assessment-detail.html',
            
            // Environmental
            'environmental-data.html',
            'environmental-data-create.html',
            'environmental-data-edit.html',
            'environmental-data-detail.html',
            
            // Reports & Analytics
            'reports.html',
            'analytics.html',
            
            // Compliance
            'compliance-calendar.html',
            
            // Documents
            'document-management.html',
            
            // Notifications
            'notifications.html',
            
            // Settings
            'email-settings.html',
            
            // Profile
            'profile.html'
        ],
        actions: {
            incidents: ['create', 'read', 'update', 'delete', 'approve', 'reject'],
            trainings: ['create', 'read', 'update', 'delete', 'assign'],
            compliance: ['create', 'read', 'update', 'delete'],
            documents: ['create', 'read', 'update', 'delete', 'approve']
        }
    },
    
    SUPERVISOR: {
        name: 'Supervisor',
        pages: [
            // Dashboard
            'index.html',
            'dashboard-sales.html',
            
            // Incident Management (View and Submit)
            'incidents.html',
            'incident-create.html',
            'incident-detail.html',
            
            // CAPA Management (View and Submit)
            'corrective-actions.html',
            'capa-create.html',
            'capa-detail.html',
            
            // Inspections (View and Submit)
            'inspections.html',
            'inspection-create.html',
            'inspection-detail.html',
            
            // Risk Assessments (View and Submit)
            'risk-assessments.html',
            'risk-assessment-create.html',
            'risk-assessment-detail.html',
            
            // Reports (View only)
            'reports.html',
            
            // Notifications
            'notifications.html',
            
            // Profile
            'profile.html'
        ],
        actions: {
            incidents: ['create', 'read', 'update'], // Can create and update their own
            trainings: ['read'], // View only
            teamManagement: ['read', 'update'] // Manage their team
        }
    },
    
    WORKER: {
        name: 'Worker',
        pages: [
            // Dashboard
            'index.html',
            'dashboard-sales.html',
            
            // Incident Reporting
            'incidents.html',
            'incident-create.html',
            'incident-detail.html',
            
            // Notifications
            'notifications.html',
            
            // Profile
            'profile.html'
        ],
        actions: {
            incidents: ['create', 'read'], // Can only create and view their own
            trainings: ['read'] // View only
        }
    }
};

/**
 * Check if a role has access to a specific page
 * @param {string} role - User role (ADMIN, EHS_OFFICER, SUPERVISOR, WORKER)
 * @param {string} page - Page filename (e.g., 'users.html')
 * @returns {boolean} - True if role has access
 */
function hasPageAccess(role, page) {
    if (!role || !page) return false;
    
    const rolePermissions = PERMISSIONS[role];
    if (!rolePermissions) return false;
    
    // Extract filename from full path if needed
    const filename = page.split('/').pop();
    
    return rolePermissions.pages.includes(filename);
}

/**
 * Check if a role can perform a specific action
 * @param {string} role - User role
 * @param {string} resource - Resource type (users, incidents, trainings, etc.)
 * @param {string} action - Action (create, read, update, delete, etc.)
 * @returns {boolean} - True if role can perform action
 */
function hasActionPermission(role, resource, action) {
    if (!role || !resource || !action) return false;
    
    const rolePermissions = PERMISSIONS[role];
    if (!rolePermissions || !rolePermissions.actions) return false;
    
    const resourceActions = rolePermissions.actions[resource];
    if (!resourceActions) return false;
    
    return resourceActions.includes(action);
}

/**
 * Get all accessible pages for a role
 * @param {string} role - User role
 * @returns {Array} - Array of accessible page filenames
 */
function getAccessiblePages(role) {
    if (!role) return [];
    
    const rolePermissions = PERMISSIONS[role];
    return rolePermissions ? rolePermissions.pages : [];
}

/**
 * Get role display name
 * @param {string} role - User role
 * @returns {string} - Display name
 */
function getRoleName(role) {
    const rolePermissions = PERMISSIONS[role];
    return rolePermissions ? rolePermissions.name : role;
}

// Make functions available globally
window.PermissionsManager = {
    hasPageAccess,
    hasActionPermission,
    getAccessiblePages,
    getRoleName,
    PERMISSIONS
};
