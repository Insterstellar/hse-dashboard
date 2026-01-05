/*
 * HSE Management System - Risk Assessments List Page
 * Manages risk assessment listing, filtering, and pagination
 */

(function() {
    'use strict';

    let currentPage = 0;
    const pageSize = 10;
    let currentFilters = {};

    async function loadStatistics() {
        try {
            // Get dashboard stats which includes risk assessment statistics
            console.log('Fetching risk assessment statistics from /api/dashboard/stats...');
            const stats = await ApiUtils.get('/api/dashboard/stats');
            console.log('Dashboard stats received:', stats);
            
            // Extract risk assessment stats from dashboard response
            const riskStats = stats.riskAssessmentStats || {};
            console.log('Risk assessment stats:', riskStats);
            
            document.getElementById('totalAssessments').textContent = riskStats.total || 0;
            document.getElementById('highRisk').textContent = riskStats.highRisk || 0;
            document.getElementById('mediumRisk').textContent = riskStats.mediumRisk || 0;
            document.getElementById('pendingReview').textContent = riskStats.pendingReview || 0;

        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set default values on error
            document.getElementById('totalAssessments').textContent = '0';
            document.getElementById('highRisk').textContent = '0';
            document.getElementById('mediumRisk').textContent = '0';
            document.getElementById('pendingReview').textContent = '0';
        }
    }

    async function loadAssessments(page = 0, filters = {}) {
        try {
            const params = {
                page: page,
                size: pageSize,
                ...filters
            };

            const data = await ApiUtils.get(HSE_CONFIG.API.RISK_ASSESSMENTS.BASE, params);

            populateAssessmentsTable(data.content || []);
            updatePaginationInfo(data);

            console.log('Risk Assessments pagination data:', {
                totalPages: data.totalPages,
                currentPage: data.number,
                totalElements: data.totalElements
            });
            
            if ((data.totalPages || 0) > 0) {
                UIUtils.buildPagination('paginationContainer', data.number || 0, data.totalPages || 1, (newPage) => {
                    loadAssessments(newPage, currentFilters);
                });
            } else {
                document.getElementById('paginationContainer').innerHTML = '';
            }

            currentPage = page;

        } catch (error) {
            console.error('Error loading risk assessments:', error);
            UIUtils.showError('Failed to load risk assessments');
            document.getElementById('assessmentsTableBody').innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-danger">
                        <i class="bx bx-error font-size-24 d-block mb-2"></i>
                        Failed to load risk assessments. Please try again.
                    </td>
                </tr>
            `;
        }
    }

    function populateAssessmentsTable(assessments) {
        const tbody = document.getElementById('assessmentsTableBody');

        if (assessments.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-muted">
                        <i class="bx bx-file font-size-24 d-block mb-2"></i>
                        No risk assessments found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = assessments.map(assessment => {
            const riskScore = assessment.riskScore || 0;
            const riskBadgeClass = riskScore >= 15 ? 'danger' : riskScore >= 9 ? 'warning' : 'success';

            return `
                <tr>
                    <td>
                        <div class="form-check">
                            <input class="form-check-input assessment-checkbox" type="checkbox" value="${assessment.id}">
                        </div>
                    </td>
                    <td>
                        <a href="risk-assessment-detail.html?id=${assessment.id}" class="text-body fw-medium">
                            ${assessment.id}
                        </a>
                    </td>
                    <td>${UIUtils.truncate(assessment.title, 50)}</td>
                    <td>
                        <span class="badge bg-${getCategoryColor(assessment.category)}">
                            ${assessment.category}
                        </span>
                    </td>
                    <td>
                        <span class="badge bg-${UIUtils.getSeverityColor(assessment.riskLevel)}">
                            ${assessment.riskLevel}
                        </span>
                        <small class="text-muted ms-1">(${riskScore})</small>
                    </td>
                    <td>
                        <span class="badge bg-${UIUtils.getStatusColor(assessment.status)}">
                            ${assessment.status.replace('_', ' ')}
                        </span>
                    </td>
                    <td>${assessment.assessor?.fullName || 'Unassigned'}</td>
                    <td>${UIUtils.formatDate(assessment.assessmentDate)}</td>
                    <td>
                        <div class="d-flex gap-2">
                            <button class="btn btn-sm btn-primary" onclick="viewAssessment('${assessment.id}')" title="View">
                                <i class="bx bx-show"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="editAssessment('${assessment.id}')" title="Edit">
                                <i class="bx bx-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteAssessment('${assessment.id}')" title="Delete">
                                <i class="bx bx-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    function getCategoryColor(category) {
        const colors = {
            'SAFETY': 'danger',
            'ENVIRONMENTAL': 'success',
            'HEALTH': 'info',
            'OPERATIONAL': 'primary'
        };
        return colors[category] || 'secondary';
    }

    function updatePaginationInfo(data) {
        const pageNumber = data.number || 0;
        const pageSize = data.size || 10;
        const totalElements = data.totalElements || 0;
        
        const start = pageNumber * pageSize + 1;
        const end = Math.min((pageNumber + 1) * pageSize, totalElements);
        
        document.getElementById('showingStart').textContent = totalElements > 0 ? start : 0;
        document.getElementById('showingEnd').textContent = totalElements > 0 ? end : 0;
        document.getElementById('totalRecords').textContent = totalElements;
    }

    function applyFilters() {
        currentFilters = {
            search: document.getElementById('searchInput').value.trim(),
            status: document.getElementById('filterStatus').value,
            riskLevel: document.getElementById('filterRiskLevel').value,
            category: document.getElementById('filterCategory').value
        };

        Object.keys(currentFilters).forEach(key => {
            if (!currentFilters[key]) {
                delete currentFilters[key];
            }
        });

        loadAssessments(0, currentFilters);
    }

    function resetFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('filterStatus').value = '';
        document.getElementById('filterRiskLevel').value = '';
        document.getElementById('filterCategory').value = '';
        currentFilters = {};
        loadAssessments(0);
    }

    window.viewAssessment = function(id) {
        window.location.href = `risk-assessment-detail.html?id=${id}`;
    };

    window.editAssessment = function(id) {
        window.location.href = `risk-assessment-edit.html?id=${id}`;
    };

    window.deleteAssessment = async function(id) {
        const result = await Swal.fire({
            title: 'Delete Risk Assessment',
            html: '<p class="mb-0">Are you sure you want to delete this risk assessment? This action cannot be undone.</p>',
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

        try {
            await ApiUtils.delete(HSE_CONFIG.API.RISK_ASSESSMENTS.BY_ID(id));
            UIUtils.showSuccess('Risk assessment deleted successfully');
            loadAssessments(currentPage, currentFilters);
            loadStatistics();
        } catch (error) {
            console.error('Error deleting risk assessment:', error);
            UIUtils.showError('Failed to delete risk assessment');
        }
    };

    function setupCheckAll() {
        const checkAll = document.getElementById('checkAll');
        if (checkAll) {
            checkAll.addEventListener('change', function() {
                const checkboxes = document.querySelectorAll('.assessment-checkbox');
                checkboxes.forEach(checkbox => {
                    checkbox.checked = this.checked;
                });
            });
        }
    }

    function setupSearchOnEnter() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    applyFilters();
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('applyFilters').addEventListener('click', applyFilters);
        document.getElementById('resetFilters').addEventListener('click', resetFilters);
        
        setupCheckAll();
        setupSearchOnEnter();

        loadStatistics();
        loadAssessments();
    });

})();
