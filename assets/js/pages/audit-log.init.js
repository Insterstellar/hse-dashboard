/*
 * HSE Management System - Audit Log Page
 */

(function() {
    'use strict';

    let currentPage = 0;
    let detailModal = null;
    let currentFilters = {
        search: '',
        action: '',
        entity: '',
        startDate: '',
        endDate: ''
    };

    async function loadStatistics() {
        try {
            const response = await ApiUtils.get(HSE_CONFIG.API.AUDIT_LOG.STATS);
            
            document.getElementById('totalActivities').textContent = response.total || 0;
            document.getElementById('todayActivities').textContent = response.today || 0;
            document.getElementById('uniqueUsers').textContent = response.uniqueUsers || 0;
            document.getElementById('criticalActions').textContent = response.critical || 0;
        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set default values on error
            document.getElementById('totalActivities').textContent = '0';
            document.getElementById('todayActivities').textContent = '0';
            document.getElementById('uniqueUsers').textContent = '0';
            document.getElementById('criticalActions').textContent = '0';
        }
    }

    async function loadAuditLogs(page = 0) {
        try {
            const params = new URLSearchParams({
                page: page,
                size: 20,
                sort: 'timestamp,desc'
            });

            if (currentFilters.search) {
                params.append('search', currentFilters.search);
            }
            if (currentFilters.action) {
                params.append('action', currentFilters.action);
            }
            if (currentFilters.entity) {
                params.append('entityType', currentFilters.entity);
            }
            if (currentFilters.startDate) {
                params.append('startDate', currentFilters.startDate);
            }
            if (currentFilters.endDate) {
                params.append('endDate', currentFilters.endDate);
            }

            const response = await ApiUtils.get(`${HSE_CONFIG.API.AUDIT_LOG.BASE}?${params}`);

            currentPage = response.number || 0;

            populateTable(response.content || []);
            updatePagination(response);

        } catch (error) {
            console.error('Error loading audit logs:', error);
            const tbody = document.getElementById('auditTableBody');
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Failed to load audit logs. Backend endpoint may not be implemented yet.</td></tr>';
            }
        }
    }

    function populateTable(logs) {
        const tbody = document.getElementById('auditTableBody');
        
        if (!logs || logs.length === 0) {
            showEmptyState('No audit logs found');
            return;
        }

        tbody.innerHTML = logs.map(log => `
            <tr style="cursor: pointer;" onclick="viewDetails(${log.id})">
                <td>${UIUtils.formatDate(log.timestamp)}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-xs me-2">
                            <span class="avatar-title rounded-circle bg-primary text-white">
                                ${log.user ? log.user.fullName.charAt(0).toUpperCase() : 'S'}
                            </span>
                        </div>
                        <div>${log.user ? log.user.fullName : 'System'}</div>
                    </div>
                </td>
                <td>${getActionBadge(log.action)}</td>
                <td><span class="badge bg-secondary">${log.entityType.replace('_', ' ')}</span></td>
                <td>${log.entityId || 'N/A'}</td>
                <td><small>${log.ipAddress || 'N/A'}</small></td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="event.stopPropagation(); viewDetails(${log.id})" title="View Details">
                        <i class="bx bx-show"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    function getActionBadge(action) {
        const actionColors = {
            'CREATE': 'success',
            'UPDATE': 'info',
            'DELETE': 'danger',
            'LOGIN': 'primary',
            'LOGOUT': 'secondary',
            'APPROVE': 'success',
            'REJECT': 'danger',
            'VIEW': 'info',
            'EXPORT': 'warning'
        };
        const color = actionColors[action] || 'secondary';
        return `<span class="badge bg-${color}">${action}</span>`;
    }

    function showEmptyState(message) {
        document.getElementById('auditTableBody').innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    <i class="ri-history-line font-size-48 text-muted d-block mb-2"></i>
                    <p class="text-muted">${message}</p>
                </td>
            </tr>
        `;
    }

    function updatePagination(response) {
        const info = document.getElementById('auditInfo');
        const pagination = document.getElementById('pagination');
        
        const pageNumber = response.number || 0;
        const pageSize = response.size || 10;
        const totalElements = response.totalElements || 0;
        const contentLength = (response.content || []).length;
        const totalPages = response.totalPages || 0;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        info.textContent = `Showing ${start} to ${end} of ${totalElements} entries`;

        console.log('Audit Log pagination data:', {
            totalPages: totalPages,
            currentPage: pageNumber,
            totalElements: totalElements
        });
        
        if (totalPages > 0) {
            UIUtils.buildPagination(
                'pagination',
                pageNumber,
                totalPages,
                (page) => loadAuditLogs(page)
            );
        } else {
            pagination.innerHTML = '';
        }
    }

    window.applyFilters = function() {
        currentFilters.search = document.getElementById('searchInput').value.trim();
        currentFilters.action = document.getElementById('actionFilter').value;
        currentFilters.entity = document.getElementById('entityFilter').value;
        currentFilters.startDate = document.getElementById('startDate').value;
        currentFilters.endDate = document.getElementById('endDate').value;
        loadAuditLogs(0);
    };

    window.resetFilters = function() {
        document.getElementById('searchInput').value = '';
        document.getElementById('actionFilter').value = '';
        document.getElementById('entityFilter').value = '';
        document.getElementById('startDate').value = '';
        document.getElementById('endDate').value = '';
        currentFilters = { search: '', action: '', entity: '', startDate: '', endDate: '' };
        loadAuditLogs(0);
    };

    window.viewDetails = async function(logId) {
        try {
            UIUtils.showLoading('Loading activity details...');
            const log = await ApiUtils.get(HSE_CONFIG.API.AUDIT_LOG.BY_ID(logId));
            UIUtils.hideLoading();
            
            populateDetailModal(log);
            detailModal.show();
        } catch (error) {
            console.error('Error loading audit log details:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to load activity details');
        }
    };

    function populateDetailModal(log) {
        document.getElementById('detailTimestamp').textContent = UIUtils.formatDate(log.timestamp);
        document.getElementById('detailUser').textContent = log.user ? log.user.fullName : 'System';
        document.getElementById('detailAction').innerHTML = getActionBadge(log.action);
        document.getElementById('detailEntity').innerHTML = `<span class="badge bg-secondary">${log.entityType.replace('_', ' ')}</span>`;
        document.getElementById('detailEntityId').textContent = log.entityId || 'N/A';
        document.getElementById('detailIpAddress').textContent = log.ipAddress || 'N/A';
        document.getElementById('detailUserAgent').textContent = log.userAgent || 'N/A';
        document.getElementById('detailMethod').textContent = log.requestMethod || 'N/A';
        document.getElementById('detailEndpoint').textContent = log.requestUrl || 'N/A';
        document.getElementById('detailStatusCode').textContent = log.statusCode || 'N/A';
        document.getElementById('detailDescription').textContent = log.description || 'No description available';

        const changesSection = document.getElementById('changesSection');
        if (log.changes && Object.keys(log.changes).length > 0) {
            changesSection.style.display = 'block';
            document.getElementById('detailChanges').textContent = JSON.stringify(log.changes, null, 2);
        } else {
            changesSection.style.display = 'none';
        }
    }

    window.exportAuditLog = async function() {
        try {
            UIUtils.showLoading('Generating export...');
            
            const params = new URLSearchParams();
            if (currentFilters.search) params.append('search', currentFilters.search);
            if (currentFilters.action) params.append('action', currentFilters.action);
            if (currentFilters.entity) params.append('entityType', currentFilters.entity);
            if (currentFilters.startDate) params.append('startDate', currentFilters.startDate);
            if (currentFilters.endDate) params.append('endDate', currentFilters.endDate);

            const blob = await ApiUtils.downloadFile(`${HSE_CONFIG.API.AUDIT_LOG.EXPORT}?${params}`);
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `audit-log-${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            UIUtils.hideLoading();
            UIUtils.showSuccess('Audit log exported successfully');
        } catch (error) {
            console.error('Error exporting audit log:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export audit log');
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        detailModal = new bootstrap.Modal(document.getElementById('auditDetailModal'));
        
        loadStatistics();
        loadAuditLogs();
    });

})();
