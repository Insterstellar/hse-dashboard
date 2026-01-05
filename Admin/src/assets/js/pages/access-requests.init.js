/*
 * HSE Management System - Access Requests Page
 */

(function() {
    'use strict';

    let currentPage = 0;
    let detailModal = null;
    let rejectModal = null;
    let currentFilters = {
        search: '',
        status: '',
        role: ''
    };

    async function loadStatistics() {
        try {
            const response = await ApiUtils.get(HSE_CONFIG.API.ACCESS_REQUESTS.STATS);
            
            document.getElementById('totalRequests').textContent = response.total || 0;
            document.getElementById('pendingRequests').textContent = response.pending || 0;
            document.getElementById('approvedRequests').textContent = response.approved || 0;
            document.getElementById('rejectedRequests').textContent = response.rejected || 0;
        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set default values on error
            document.getElementById('totalRequests').textContent = '0';
            document.getElementById('pendingRequests').textContent = '0';
            document.getElementById('approvedRequests').textContent = '0';
            document.getElementById('rejectedRequests').textContent = '0';
        }
    }

    async function loadRequests(page = 0) {
        try {
            const params = new URLSearchParams({
                page: page,
                size: 10,
                sort: 'requestedAt,desc'
            });

            if (currentFilters.search) {
                params.append('search', currentFilters.search);
            }
            if (currentFilters.status) {
                params.append('status', currentFilters.status);
            }
            if (currentFilters.role) {
                params.append('requestedRole', currentFilters.role);
            }

            const response = await ApiUtils.get(`${HSE_CONFIG.API.ACCESS_REQUESTS.BASE}?${params}`);

            currentPage = response.number || 0;

            populateTable(response.content || []);
            updatePagination(response);

        } catch (error) {
            console.error('Error loading requests:', error);
            showEmptyState('Failed to load access requests');
        }
    }

    function populateTable(requests) {
        const tbody = document.getElementById('requestsTableBody');
        
        if (!requests || requests.length === 0) {
            showEmptyState('No access requests found');
            return;
        }

        tbody.innerHTML = requests.map(request => `
            <tr>
                <td>#${request.id}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-xs me-2">
                            <span class="avatar-title rounded-circle bg-primary text-white">
                                ${request.fullName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div>${request.fullName}</div>
                    </div>
                </td>
                <td>${request.email}</td>
                <td>${getRoleBadge(request.requestedRole)}</td>
                <td>${request.department || 'N/A'}</td>
                <td>${UIUtils.formatDate(request.requestedAt, 'short')}</td>
                <td>${getStatusBadge(request.status)}</td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-info" onclick="viewRequest(${request.id})" title="View Details">
                            <i class="bx bx-show"></i>
                        </button>
                        ${request.status === 'PENDING' ? `
                            <button class="btn btn-sm btn-success" onclick="approveRequest(${request.id})" title="Approve">
                                <i class="ri-check-line"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="showRejectModal(${request.id})" title="Reject">
                                <i class="ri-close-line"></i>
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function getRoleBadge(role) {
        const roleColors = {
            'EHS_OFFICER': 'info',
            'SUPERVISOR': 'warning',
            'WORKER': 'secondary'
        };
        const color = roleColors[role] || 'secondary';
        const label = role.replace('_', ' ');
        return `<span class="badge bg-${color}">${label}</span>`;
    }

    function getStatusBadge(status) {
        const statusColors = {
            'PENDING': 'warning',
            'APPROVED': 'success',
            'REJECTED': 'danger'
        };
        const color = statusColors[status] || 'secondary';
        return `<span class="badge bg-${color}">${status}</span>`;
    }

    function showEmptyState(message) {
        document.getElementById('requestsTableBody').innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <i class="ri-user-add-line font-size-48 text-muted d-block mb-2"></i>
                    <p class="text-muted">${message}</p>
                </td>
            </tr>
        `;
    }

    function updatePagination(response) {
        const info = document.getElementById('requestsInfo');
        const pagination = document.getElementById('pagination');
        
        const pageNumber = response.number || 0;
        const pageSize = response.size || 10;
        const totalElements = response.totalElements || 0;
        const contentLength = (response.content || []).length;
        const totalPages = response.totalPages || 0;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        info.textContent = `Showing ${start} to ${end} of ${totalElements} requests`;

        console.log('Access Requests pagination data:', {
            totalPages: totalPages,
            currentPage: pageNumber,
            totalElements: totalElements
        });
        
        if (totalPages > 0) {
            UIUtils.buildPagination(
                'pagination',
                pageNumber,
                totalPages,
                (page) => loadRequests(page)
            );
        } else {
            pagination.innerHTML = '';
        }
    }

    window.applyFilters = function() {
        currentFilters.search = document.getElementById('searchInput').value.trim();
        currentFilters.status = document.getElementById('statusFilter').value;
        currentFilters.role = document.getElementById('roleFilter').value;
        loadRequests(0);
    };

    window.resetFilters = function() {
        document.getElementById('searchInput').value = '';
        document.getElementById('statusFilter').value = '';
        document.getElementById('roleFilter').value = '';
        currentFilters = { search: '', status: '', role: '' };
        loadRequests(0);
    };

    window.viewRequest = async function(requestId) {
        try {
            UIUtils.showLoading('Loading request details...');
            const request = await ApiUtils.get(HSE_CONFIG.API.ACCESS_REQUESTS.BY_ID(requestId));
            UIUtils.hideLoading();
            
            populateDetailModal(request);
            detailModal.show();
        } catch (error) {
            console.error('Error loading request details:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to load request details');
        }
    };

    function populateDetailModal(request) {
        document.getElementById('detailFullName').textContent = request.fullName;
        document.getElementById('detailUsername').textContent = request.username;
        document.getElementById('detailEmail').textContent = request.email;
        document.getElementById('detailPhone').textContent = request.phoneNumber || 'N/A';
        document.getElementById('detailRole').innerHTML = getRoleBadge(request.requestedRole);
        document.getElementById('detailDepartment').textContent = request.department || 'N/A';
        document.getElementById('detailEmployeeId').textContent = request.employeeId || 'N/A';
        document.getElementById('detailRequestedAt').textContent = UIUtils.formatDate(request.requestedAt);
        document.getElementById('detailJustification').textContent = request.justification || 'No justification provided';

        const reviewSection = document.getElementById('reviewSection');
        if (request.status !== 'PENDING') {
            reviewSection.style.display = 'block';
            document.getElementById('detailReviewedBy').textContent = request.reviewedBy ? request.reviewedBy.fullName : 'System';
            document.getElementById('detailReviewedAt').textContent = request.reviewedAt ? UIUtils.formatDate(request.reviewedAt) : 'N/A';
            document.getElementById('detailReviewComments').textContent = request.reviewComments || 'No comments';
        } else {
            reviewSection.style.display = 'none';
        }

        const modalActions = document.getElementById('modalActions');
        if (request.status === 'PENDING') {
            modalActions.innerHTML = `
                <button type="button" class="btn btn-success" onclick="approveRequest(${request.id})">
                    <i class="ri-check-line align-middle me-1"></i> Approve
                </button>
                <button type="button" class="btn btn-danger" onclick="showRejectModal(${request.id})">
                    <i class="ri-close-line align-middle me-1"></i> Reject
                </button>
            `;
        } else {
            modalActions.innerHTML = '';
        }
    }

    window.approveRequest = async function(requestId) {
        const confirmed = await UIUtils.confirm(
            'Approve Access Request',
            'Are you sure you want to approve this access request? A new user account will be created.'
        );

        if (!confirmed) return;

        try {
            UIUtils.showLoading('Approving request...');
            await ApiUtils.post(HSE_CONFIG.API.ACCESS_REQUESTS.APPROVE(requestId));
            UIUtils.hideLoading();
            
            UIUtils.showSuccess('Access request approved successfully');
            
            if (detailModal._isShown) {
                detailModal.hide();
            }
            
            loadStatistics();
            loadRequests(currentPage);
        } catch (error) {
            console.error('Error approving request:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to approve request');
        }
    };

    window.showRejectModal = function(requestId) {
        document.getElementById('rejectRequestId').value = requestId;
        document.getElementById('rejectReason').value = '';
        
        if (detailModal._isShown) {
            detailModal.hide();
        }
        
        rejectModal.show();
    };

    window.confirmReject = async function() {
        const requestId = document.getElementById('rejectRequestId').value;
        const reason = document.getElementById('rejectReason').value.trim();

        if (!reason) {
            UIUtils.showError('Please provide a reason for rejection');
            return;
        }

        try {
            UIUtils.showLoading('Rejecting request...');
            await ApiUtils.post(HSE_CONFIG.API.ACCESS_REQUESTS.REJECT(requestId), {
                reason: reason
            });
            UIUtils.hideLoading();
            
            rejectModal.hide();
            UIUtils.showSuccess('Access request rejected');
            
            loadStatistics();
            loadRequests(currentPage);
        } catch (error) {
            console.error('Error rejecting request:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to reject request');
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        detailModal = new bootstrap.Modal(document.getElementById('requestDetailModal'));
        rejectModal = new bootstrap.Modal(document.getElementById('rejectModal'));
        
        loadStatistics();
        loadRequests();
    });

})();
