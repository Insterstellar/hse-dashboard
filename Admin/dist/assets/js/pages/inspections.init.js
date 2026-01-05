/*
 * HSE Management System - Inspections List Page
 * Manages inspection listing, filtering, and pagination
 */

(function() {
    'use strict';

    let currentPage = 0;
    const pageSize = 10;
    let currentFilters = {};

    async function loadStatistics() {
        try {
            // Get dashboard stats which includes inspection statistics
            console.log('Fetching inspection statistics from /api/dashboard/stats...');
            const stats = await ApiUtils.get('/api/dashboard/stats');
            console.log('Dashboard stats received:', stats);
            
            // Extract inspection stats from dashboard response
            const inspectionStats = stats.inspectionStats || {};
            console.log('Inspection stats:', inspectionStats);
            
            document.getElementById('totalInspections').textContent = inspectionStats.total || 0;
            document.getElementById('scheduledInspections').textContent = inspectionStats.scheduled || 0;
            document.getElementById('inProgressInspections').textContent = inspectionStats.inProgress || 0;
            document.getElementById('completedInspections').textContent = inspectionStats.completed || 0;

        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set default values on error
            document.getElementById('totalInspections').textContent = '0';
            document.getElementById('scheduledInspections').textContent = '0';
            document.getElementById('inProgressInspections').textContent = '0';
            document.getElementById('completedInspections').textContent = '0';
        }
    }

    async function loadInspections(page = 0, filters = {}) {
        try {
            const params = {
                page: page,
                size: pageSize,
                ...filters
            };

            const data = await ApiUtils.get(HSE_CONFIG.API.INSPECTIONS.BASE, params);

            populateInspectionsTable(data.content || []);
            updatePaginationInfo(data);

            console.log('Inspections pagination data:', {
                totalPages: data.totalPages,
                currentPage: data.number,
                totalElements: data.totalElements
            });
            
            if ((data.totalPages || 0) > 0) {
                UIUtils.buildPagination('paginationContainer', data.number || 0, data.totalPages || 1, (newPage) => {
                    loadInspections(newPage, currentFilters);
                });
            } else {
                document.getElementById('paginationContainer').innerHTML = '';
            }

            currentPage = page;

        } catch (error) {
            console.error('Error loading inspections:', error);
            UIUtils.showError('Failed to load inspections');
            document.getElementById('inspectionsTableBody').innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-danger">
                        <i class="bx bx-error font-size-24 d-block mb-2"></i>
                        Failed to load inspections. Please try again.
                    </td>
                </tr>
            `;
        }
    }

    function populateInspectionsTable(inspections) {
        const tbody = document.getElementById('inspectionsTableBody');

        if (inspections.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-muted">
                        <i class="bx bx-file font-size-24 d-block mb-2"></i>
                        No inspections found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = inspections.map(inspection => {
            const resultBadge = inspection.result ? `
                <span class="badge bg-${getResultColor(inspection.result)}">
                    ${inspection.result}
                </span>
            ` : '<span class="text-muted">Pending</span>';

            return `
                <tr>
                    <td>
                        <div class="form-check">
                            <input class="form-check-input inspection-checkbox" type="checkbox" value="${inspection.id}">
                        </div>
                    </td>
                    <td>
                        <a href="inspection-detail.html?id=${inspection.id}" class="text-body fw-medium">
                            ${inspection.id}
                        </a>
                    </td>
                    <td>${UIUtils.truncate(inspection.title, 50)}</td>
                    <td>
                        <span class="badge bg-${getTypeColor(inspection.type)}">
                            ${inspection.type}
                        </span>
                    </td>
                    <td>
                        <span class="badge bg-${UIUtils.getStatusColor(inspection.status)}">
                            ${inspection.status.replace('_', ' ')}
                        </span>
                    </td>
                    <td>${resultBadge}</td>
                    <td>${inspection.inspector?.fullName || 'Unassigned'}</td>
                    <td>${UIUtils.formatDate(inspection.scheduledDate)}</td>
                    <td>
                        <div class="d-flex gap-2">
                            <button class="btn btn-sm btn-primary" onclick="viewInspection('${inspection.id}')" title="View">
                                <i class="bx bx-show"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="editInspection('${inspection.id}')" title="Edit">
                                <i class="bx bx-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteInspection('${inspection.id}')" title="Delete">
                                <i class="bx bx-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    function getTypeColor(type) {
        const colors = {
            'ROUTINE': 'info',
            'ANNUAL': 'primary',
            'SPECIAL': 'warning',
            'AUDIT': 'dark'
        };
        return colors[type] || 'secondary';
    }

    function getResultColor(result) {
        const colors = {
            'PASS': 'success',
            'FAIL': 'danger',
            'CONDITIONAL': 'warning'
        };
        return colors[result] || 'secondary';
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
            type: document.getElementById('filterType').value,
            result: document.getElementById('filterResult').value
        };

        Object.keys(currentFilters).forEach(key => {
            if (!currentFilters[key]) {
                delete currentFilters[key];
            }
        });

        loadInspections(0, currentFilters);
    }

    function resetFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('filterStatus').value = '';
        document.getElementById('filterType').value = '';
        document.getElementById('filterResult').value = '';
        currentFilters = {};
        loadInspections(0);
    }

    window.viewInspection = function(id) {
        window.location.href = `inspection-detail.html?id=${id}`;
    };

    window.editInspection = function(id) {
        window.location.href = `inspection-edit.html?id=${id}`;
    };

    window.deleteInspection = async function(id) {
        const result = await Swal.fire({
            title: 'Delete Inspection',
            html: '<p class="mb-0">Are you sure you want to delete this inspection? This action cannot be undone.</p>',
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
            await ApiUtils.delete(HSE_CONFIG.API.INSPECTIONS.BY_ID(id));
            UIUtils.showSuccess('Inspection deleted successfully');
            loadInspections(currentPage, currentFilters);
            loadStatistics();
        } catch (error) {
            console.error('Error deleting inspection:', error);
            UIUtils.showError('Failed to delete inspection');
        }
    };

    function setupCheckAll() {
        const checkAll = document.getElementById('checkAll');
        if (checkAll) {
            checkAll.addEventListener('change', function() {
                const checkboxes = document.querySelectorAll('.inspection-checkbox');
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
        loadInspections();
    });

})();
