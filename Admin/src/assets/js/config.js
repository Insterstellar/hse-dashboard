/*
 * HSE Management System - Configuration
 * Contains API endpoints and application settings
 */

const HSE_CONFIG = {
    // API Base URL
   // API_BASE_URL: 'http://localhost:8081',
    API_BASE_URL: 'https://613bc50ec297.ngrok-free.app',
    
    // API Endpoints
    API: {
        AUTH: {
            LOGIN: '/api/auth/login',
            LOGOUT: '/api/auth/logout',
            ME: '/api/auth/me',
            REGISTER: '/api/auth/register'
        },
        DASHBOARD: {
            STATS: '/api/dashboard/stats'
        },
        INCIDENTS: {
            BASE: '/api/incidents',
            BY_ID: (id) => `/api/incidents/${id}`,
            STATUS: (id) => `/api/incidents/${id}/status`
        },
        CORRECTIVE_ACTIONS: {
            BASE: '/api/corrective-actions',
            BY_ID: (id) => `/api/corrective-actions/${id}`,
            COMPLETE: (id) => `/api/corrective-actions/${id}/complete`,
            VERIFY: (id) => `/api/corrective-actions/${id}/verify`,
            STATISTICS: '/api/corrective-actions/statistics'
        },
        INSPECTIONS: {
            BASE: '/api/inspections',
            BY_ID: (id) => `/api/inspections/${id}`,
            COMPLETE: (id) => `/api/inspections/${id}/complete`,
            STATISTICS: '/api/inspections/statistics'
        },
        RISK_ASSESSMENTS: {
            BASE: '/api/risk-assessments',
            BY_ID: (id) => `/api/risk-assessments/${id}`,
            STATISTICS: '/api/risk-assessments/statistics'
        },
        ENVIRONMENTAL_DATA: {
            BASE: '/api/environmental-data',
            BY_ID: (id) => `/api/environmental-data/${id}`,
            STATISTICS: '/api/environmental-data/statistics'
        },
        USERS: {
            BASE: '/api/users',
            LIST: '/api/users',
            STATS: '/api/users/stats',
            BY_ID: (id) => `/api/users/${id}`,
            ACTIVATE: (id) => `/api/users/${id}/activate`,
            DEACTIVATE: (id) => `/api/users/${id}/deactivate`
        },
        ACCESS_REQUESTS: {
            BASE: '/api/access-requests',
            BY_ID: (id) => `/api/access-requests/${id}`,
            STATS: '/api/access-requests/stats',
            APPROVE: (id) => `/api/access-requests/${id}/approve`,
            REJECT: (id) => `/api/access-requests/${id}/reject`
        },
        NOTIFICATIONS: {
            BASE: '/api/notifications',
            UNREAD_COUNT: '/api/notifications/unread-count',
            READ: (id) => `/api/notifications/${id}/read`,
            READ_ALL: '/api/notifications/read-all'
        },
        REPORTS: {
            LIST: '/api/reports',
            BY_ID: (id) => `/api/reports/${id}`,
            GENERATE: '/api/reports/generate',
            DOWNLOAD: (id) => `/api/reports/${id}/download`,
            VIEW: (id) => `/api/reports/${id}/view`
        },
        AUDIT_LOG: {
            BASE: '/api/audit-log',
            BY_ID: (id) => `/api/audit-log/${id}`,
            STATS: '/api/audit-log/stats',
            EXPORT: '/api/audit-log/export'
        },
        CAPAS: {
            BASE: '/api/corrective-actions',
            BY_ID: (id) => `/api/corrective-actions/${id}`,
            STATISTICS: '/api/corrective-actions/statistics'
        },
        ANALYTICS: {
            KPI: '/api/analytics/kpi',
            INCIDENT_TRENDS: '/api/analytics/incident-trends',
            SEVERITY_DISTRIBUTION: '/api/analytics/severity-distribution',
            DEPARTMENT_PERFORMANCE: '/api/analytics/department-performance',
            CAPA_COMPLETION: '/api/analytics/capa-completion',
            RISK_HEATMAP: '/api/analytics/risk-heatmap',
            INSPECTION_SCORES: '/api/analytics/inspection-scores',
            ENVIRONMENTAL_METRICS: '/api/analytics/environmental-metrics',
            TOP_CATEGORIES: '/api/analytics/top-categories',
            HIGH_RISK_AREAS: '/api/analytics/high-risk-areas'
        },
        FILES: {
            UPLOAD: '/api/files/upload',
            UPLOAD_MULTIPLE: '/api/files/upload-multiple',
            BY_ID: (id) => `/api/files/${id}`,
            DELETE: (id) => `/api/files/${id}`,
            DOWNLOAD: (id) => `/api/files/${id}/download`
        },
        SETTINGS: {
            GET: '/api/settings',
            GENERAL: '/api/settings/general',
            EMAIL: '/api/settings/email',
            NOTIFICATIONS: '/api/settings/notifications',
            SECURITY: '/api/settings/security',
            TEST_EMAIL: '/api/settings/test-email'
        }
    },
    
    // User Roles
    ROLES: {
        ADMIN: 'ADMIN',
        EHS_OFFICER: 'EHS_OFFICER',
        SUPERVISOR: 'SUPERVISOR',
        WORKER: 'WORKER'
    },
    
    // Local Storage Keys
    STORAGE_KEYS: {
        JWT_TOKEN: 'jwtToken',
        USER_ID: 'userId',
        USER_NAME: 'userName',
        USER_EMAIL: 'userEmail',
        USER_ROLE: 'userRole'
    },
    
    // Application Settings
    SETTINGS: {
        DEFAULT_PAGE_SIZE: 10,
        TOKEN_REFRESH_INTERVAL: 300000, // 5 minutes
        NOTIFICATION_REFRESH_INTERVAL: 30000 // 30 seconds
    }
};

// Make config available globally
window.HSE_CONFIG = HSE_CONFIG;
