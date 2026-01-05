/*
 * HSE Management System - Corrective Actions List Page
 * Manages CAPA listing, filtering, and pagination
 */

(function() {
    'use strict';

    let currentPage = 0;
    const pageSize = 10;
    let currentFilters = {};

    // Load statistics
    async function loadStatistics() {
        try {
            const stats = await ApiUtils.get(HSE_CONFIG.API.CORRECTIVE_ACTIONS.STATISTICS);
            
            document.getElementById('totalCapas').textContent = stats.total || 0;
            document.getElementById('pendingCapas').textContent = stats.pending || 0;
            document.getElementById('overdueCapas').textContent = stats.overdue || 0;
            document.getElementById('completedCapas').textContent = stats.completed || 0;

        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set default values on error
            document.getElementById('totalCapas').textContent = '0';
            document.getElementById('pendingCapas').textContent = '0';
            document.getElementById('overdueCapas').textContent = '0';
            document.getElementById('completedCapas').textContent = '0';
        }
    }

    // Load CAPAs
    async function loadCapas(page = 0, filters = {}) {
        try {
            const params = {
                page: page,
                size: pageSize,
                ...filters
            };

            const data = await ApiUtils.get(HSE_CONFIG.API.CAPAS.BASE, params);

            populateCapasTable(data.content || []);
            updatePaginationInfo(data);

            console.log('CAPA pagination data:', {
                totalPages: data.totalPages,
                currentPage: data.number,
                totalElements: data.totalElements
            });
            
            if ((data.totalPages || 0) > 0) {
                UIUtils.buildPagination('paginationContainer', data.number || 0, data.totalPages || 1, (newPage) => {
                    loadCapas(newPage, currentFilters);
                });
            } else {
                document.getElementById('paginationContainer').innerHTML = '';
            }

            currentPage = page;

        } catch (error) {
            console.error('Error loading CAPAs:', error);
            console.error('API endpoint:', HSE_CONFIG.API.CAPAS.BASE);
            
            let errorMessage = 'Failed to load CAPAs. Please try again.';
            if (error.message && error.message.includes('404')) {
                errorMessage = 'Backend endpoint not found: GET /api/corrective-actions';
            } else if (error.message && error.message.includes('500')) {
                errorMessage = 'Backend error. Check backend console for details.';
            } else if (error.message && error.message.includes('Failed to fetch')) {
                errorMessage = 'Cannot connect to backend. Is it running?';
            }
            
            UIUtils.showError('Failed to load CAPAs');
            document.getElementById('capasTableBody').innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-danger">
                        <i class="bx bx-error font-size-24 d-block mb-2"></i>
                        ${errorMessage}
                    </td>
                </tr>
            `;
        }
    }

    // Populate CAPAs table
    function populateCapasTable(capas) {
        const tbody = document.getElementById('capasTableBody');

        if (capas.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-muted">
                        <i class="bx bx-file font-size-24 d-block mb-2"></i>
                        No CAPAs found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = capas.map(capa => {
            const isOverdue = new Date(capa.dueDate) < new Date() && capa.status !== 'COMPLETED' && capa.status !== 'CLOSED';
            
            return `
                <tr ${isOverdue ? 'class="table-danger"' : ''}>
                    <td>
                        <div class="form-check">
                            <input class="form-check-input capa-checkbox" type="checkbox" value="${capa.id}">
                        </div>
                    </td>
                    <td>
                        <a href="capa-detail.html?id=${capa.id}" class="text-body fw-medium">
                            ${capa.id}
                        </a>
                    </td>
                    <td>${UIUtils.truncate(capa.title, 50)}</td>
                    <td>
                        <span class="badge bg-${capa.type === 'CORRECTIVE' ? 'warning' : 'info'}">
                            ${capa.type}
                        </span>
                    </td>
                    <td>
                        <span class="badge bg-${UIUtils.getSeverityColor(capa.priority)}">
                            ${capa.priority}
                        </span>
                    </td>
                    <td>
                        <span class="badge bg-${UIUtils.getStatusColor(capa.status)}">
                            ${capa.status.replace('_', ' ')}
                        </span>
                        ${isOverdue ? '<span class="badge bg-danger ms-1">OVERDUE</span>' : ''}
                    </td>
                    <td>${capa.assignedTo?.fullName || 'Unassigned'}</td>
                    <td>
                        ${UIUtils.formatDate(capa.dueDate)}
                        ${isOverdue ? '<i class="ri-error-warning-fill text-danger ms-1"></i>' : ''}
                    </td>
                    <td>
                        <div class="d-flex gap-2">
                            <button class="btn btn-sm btn-primary" onclick="viewCapa('${capa.id}')" title="View">
                                <i class="bx bx-show"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="editCapa('${capa.id}')" title="Edit">
                                <i class="bx bx-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteCapa('${capa.id}')" title="Delete">
                                <i class="bx bx-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Update pagination info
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

    // Apply filters
    function applyFilters() {
        currentFilters = {
            search: document.getElementById('searchInput').value.trim(),
            status: document.getElementById('filterStatus').value,
            type: document.getElementById('filterType').value,
            priority: document.getElementById('filterPriority').value
        };

        Object.keys(currentFilters).forEach(key => {
            if (!currentFilters[key]) {
                delete currentFilters[key];
            }
        });

        loadCapas(0, currentFilters);
    }

    // Reset filters
    function resetFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('filterStatus').value = '';
        document.getElementById('filterType').value = '';
        document.getElementById('filterPriority').value = '';
        currentFilters = {};
        loadCapas(0);
    }

    // View CAPA
    window.viewCapa = function(id) {
        window.location.href = `capa-detail.html?id=${id}`;
    };

    // Edit CAPA
    window.editCapa = function(id) {
        window.location.href = `capa-edit.html?id=${id}`;
    };

    // Delete CAPA
    window.deleteCapa = async function(id) {
        const result = await Swal.fire({
            title: 'Delete CAPA',
            html: '<p class="mb-0">Are you sure you want to delete this CAPA? This action cannot be undone.</p>',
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
            await ApiUtils.delete(HSE_CONFIG.API.CAPAS.BY_ID(id));
            UIUtils.showSuccess('CAPA deleted successfully');
            loadCapas(currentPage, currentFilters);
            loadStatistics();
        } catch (error) {
            console.error('Error deleting CAPA:', error);
            UIUtils.showError('Failed to delete CAPA');
        }
    };

    // Check all checkboxes
    function setupCheckAll() {
        const checkAll = document.getElementById('checkAll');
        if (checkAll) {
            checkAll.addEventListener('change', function() {
                const checkboxes = document.querySelectorAll('.capa-checkbox');
                checkboxes.forEach(checkbox => {
                    checkbox.checked = this.checked;
                });
            });
        }
    }

    // Search on Enter key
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

    // Initialize page
    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('applyFilters').addEventListener('click', applyFilters);
        document.getElementById('resetFilters').addEventListener('click', resetFilters);
        
        setupCheckAll();
        setupSearchOnEnter();

        loadStatistics();
        loadCapas();
    });

})();
