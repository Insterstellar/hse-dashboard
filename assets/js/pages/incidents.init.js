/*
 * HSE Management System - Incidents List Page
 * Manages incident listing, filtering, and pagination
 */

(function() {
    'use strict';

    let currentPage = 0;
    const pageSize = 10;
    let currentFilters = {};

    // Load incidents
    async function loadIncidents(page = 0, filters = {}) {
        try {
            // Build query parameters
            const params = {
                page: page,
                size: pageSize,
                ...filters
            };

            const data = await ApiUtils.get(HSE_CONFIG.API.INCIDENTS.BASE, params);

            // Populate table
            populateIncidentsTable(data.content || []);

            // Update pagination
            updatePaginationInfo(data);

            // Build pagination controls
            console.log('Incidents pagination data:', {
                totalPages: data.totalPages,
                currentPage: data.number,
                totalElements: data.totalElements
            });
            
            if ((data.totalPages || 0) > 0) {
                UIUtils.buildPagination('paginationContainer', data.number || 0, data.totalPages || 1, (newPage) => {
                    loadIncidents(newPage, currentFilters);
                });
            } else {
                document.getElementById('paginationContainer').innerHTML = '';
            }

            currentPage = page;

        } catch (error) {
            console.error('Error loading incidents:', error);
            UIUtils.showError('Failed to load incidents');
            document.getElementById('incidentsTableBody').innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-danger">
                        <i class="bx bx-error font-size-24 d-block mb-2"></i>
                        Failed to load incidents. Please try again.
                    </td>
                </tr>
            `;
        }
    }

    // Populate incidents table
    function populateIncidentsTable(incidents) {
        const tbody = document.getElementById('incidentsTableBody');

        if (incidents.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-5 text-muted">
                        <i class="bx bx-file font-size-24 d-block mb-2"></i>
                        No incidents found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = incidents.map(incident => `
            <tr>
                <td>
                    <div class="form-check">
                        <input class="form-check-input incident-checkbox" type="checkbox" value="${incident.id}">
                    </div>
                </td>
                <td>
                    <a href="incident-detail.html?id=${incident.id}" class="text-body fw-medium">
                        ${incident.id}
                    </a>
                </td>
                <td>${UIUtils.truncate(incident.title, 50)}</td>
                <td>
                    <span class="badge bg-${UIUtils.getTypeColor(incident.type)}">
                        ${incident.type.replace('_', ' ')}
                    </span>
                </td>
                <td>
                    <span class="badge bg-${UIUtils.getSeverityColor(incident.severity)}">
                        ${incident.severity}
                    </span>
                </td>
                <td>
                    <span class="badge bg-${UIUtils.getStatusColor(incident.status)}">
                        ${incident.status.replace('_', ' ')}
                    </span>
                </td>
                <td>${incident.location || 'N/A'}</td>
                <td>${UIUtils.formatDate(incident.reportedAt)}</td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-primary" onclick="viewIncident('${incident.id}')" title="View">
                            <i class="bx bx-show"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="editIncident('${incident.id}')" title="Edit">
                            <i class="bx bx-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteIncident('${incident.id}')" title="Delete">
                            <i class="bx bx-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Update pagination info
    function updatePaginationInfo(data) {
        const pageNumber = data.number || 0;
        const pageSize = data.size || 10;
        const totalElements = data.totalElements || 0;
        const contentLength = (data.content || []).length;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        
        document.getElementById('showingStart').textContent = start;
        document.getElementById('showingEnd').textContent = end;
        document.getElementById('totalRecords').textContent = totalElements;
    }

    // Apply filters
    function applyFilters() {
        const btn = document.getElementById('applyFilters');
        if (!btn) return;
        
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Applying...';
        
        currentFilters = {
            search: document.getElementById('searchInput').value.trim(),
            status: document.getElementById('filterStatus').value,
            severity: document.getElementById('filterSeverity').value,
            type: document.getElementById('filterType').value
        };

        // Remove empty filters
        Object.keys(currentFilters).forEach(key => {
            if (!currentFilters[key]) {
                delete currentFilters[key];
            }
        });

        loadIncidents(0, currentFilters).finally(() => {
            btn.disabled = false;
            btn.innerHTML = originalText;
        });
    }
    function resetFilters() {
        const btn = document.getElementById('resetFilters');
        if (!btn) return;
        
        const originalHTML = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
        
        const searchInput = document.getElementById('searchInput');
        const filterStatus = document.getElementById('filterStatus');
        const filterSeverity = document.getElementById('filterSeverity');
        const filterType = document.getElementById('filterType');
        
        if (searchInput) searchInput.value = '';
        if (filterStatus) filterStatus.value = '';
        if (filterSeverity) filterSeverity.value = '';
        if (filterType) filterType.value = '';
        currentFilters = {};
        
        loadIncidents(0).finally(() => {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        });
    }

    // View incident
    window.viewIncident = function(id) {
        window.location.href = `incident-detail.html?id=${id}`;
    };

    // Edit incident
    window.editIncident = function(id) {
        window.location.href = `incident-edit.html?id=${id}`;
    };

    // Delete incident
    window.deleteIncident = async function(id) {
        const result = await Swal.fire({
            title: 'Delete Incident',
            html: '<p class="mb-0">Are you sure you want to delete this incident? This action cannot be undone.</p>',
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
            await ApiUtils.delete(HSE_CONFIG.API.INCIDENTS.BY_ID(id));
            UIUtils.showSuccess('Incident deleted successfully');
            loadIncidents(currentPage, currentFilters);
        } catch (error) {
            console.error('Error deleting incident:', error);
            UIUtils.showError('Failed to delete incident');
        }
    };

    // Check all checkboxes
    function setupCheckAll() {
        const checkAll = document.getElementById('checkAll');
        if (checkAll) {
            checkAll.addEventListener('change', function() {
                const checkboxes = document.querySelectorAll('.incident-checkbox');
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
        // Setup event listeners
        document.getElementById('applyFilters').addEventListener('click', applyFilters);
        document.getElementById('resetFilters').addEventListener('click', resetFilters);
        
        setupCheckAll();
        setupSearchOnEnter();

        // Load initial data
        loadIncidents();
    });

})();
