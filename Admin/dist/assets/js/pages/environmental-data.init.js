/*
 * HSE Management System - Environmental Data List Page
 */

(function() {
    'use strict';

    let currentPage = 0;
    let totalPages = 0;
    let filters = {
        search: '',
        type: '',
        compliant: ''
    };

    async function loadStatistics() {
        try {
            // Get dashboard stats which includes environmental statistics
            console.log('Fetching environmental statistics from /api/dashboard/stats...');
            const stats = await ApiUtils.get('/api/dashboard/stats');
            console.log('Dashboard stats received:', stats);
            
            // Extract environmental stats from dashboard response
            const envStats = stats.environmentalStats || {};
            console.log('Environmental stats:', envStats);
            
            document.getElementById('totalRecords').textContent = envStats.totalRecords || 0;
            document.getElementById('airQualityCount').textContent = envStats.airQualityCount || 0;
            document.getElementById('waterQualityCount').textContent = envStats.waterQualityCount || 0;
            document.getElementById('nonCompliantCount').textContent = envStats.nonCompliantCount || 0;
        } catch (error) {
            console.error('Error loading statistics:', error);
            // Set default values on error
            document.getElementById('totalRecords').textContent = '0';
            document.getElementById('airQualityCount').textContent = '0';
            document.getElementById('waterQualityCount').textContent = '0';
            document.getElementById('nonCompliantCount').textContent = '0';
        }
    }

    async function loadEnvironmentalData(page = 0) {
        try {
            const params = {
                page: page,
                size: 10,
                sort: 'recordedDate,desc'
            };

            if (filters.search) params.search = filters.search;
            if (filters.type) params.type = filters.type;
            if (filters.compliant) params.compliant = filters.compliant;

            const response = await ApiUtils.get(HSE_CONFIG.API.ENVIRONMENTAL_DATA.BASE, params);

            currentPage = response.number || 0;
            totalPages = response.totalPages || 0;

            populateTable(response.content || []);
            updatePagination(response);

        } catch (error) {
            console.error('Error loading environmental data:', error);
            showEmptyState('Failed to load environmental data');
        }
    }

    function populateTable(data) {
        const tbody = document.getElementById('dataTableBody');
        
        if (!data || data.length === 0) {
            showEmptyState('No environmental records found');
            return;
        }

        tbody.innerHTML = data.map(record => `
            <tr>
                <td>#${record.id}</td>
                <td>${getTypeBadge(record.type)}</td>
                <td>${record.parameter}</td>
                <td><strong>${record.value}</strong></td>
                <td>${record.unit}</td>
                <td>${getComplianceBadge(record.compliant)}</td>
                <td>${record.recordedBy ? record.recordedBy.fullName : 'N/A'}</td>
                <td>${UIUtils.formatDate(record.recordedDate, 'short')}</td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-info" onclick="viewRecord(${record.id})">
                            <i class="bx bx-show"></i>
                        </button>
                        <button class="btn btn-sm btn-primary role-admin role-ehs-officer" onclick="editRecord(${record.id})">
                            <i class="bx bx-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger role-admin" onclick="deleteRecord(${record.id})">
                            <i class="bx bx-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function getTypeBadge(type) {
        const typeColors = {
            'AIR_QUALITY': 'info',
            'WATER_QUALITY': 'primary',
            'NOISE_LEVEL': 'warning',
            'WASTE_MANAGEMENT': 'secondary',
            'EMISSIONS': 'danger',
            'ENERGY_CONSUMPTION': 'success'
        };
        const color = typeColors[type] || 'secondary';
        return `<span class="badge bg-${color}">${type.replace('_', ' ')}</span>`;
    }

    function getComplianceBadge(compliant) {
        if (compliant) {
            return '<span class="badge bg-success">Compliant</span>';
        } else {
            return '<span class="badge bg-danger">Non-Compliant</span>';
        }
    }

    function showEmptyState(message) {
        document.getElementById('dataTableBody').innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-4">
                    <i class="ri-database-line font-size-48 text-muted d-block mb-2"></i>
                    <p class="text-muted">${message}</p>
                </td>
            </tr>
        `;
    }

    function updatePagination(response) {
        const info = document.getElementById('recordsInfo');
        const pagination = document.getElementById('pagination');
        
        const pageNumber = response.number || 0;
        const pageSize = response.size || 10;
        const totalElements = response.totalElements || 0;
        const contentLength = (response.content || []).length;
        const totalPages = response.totalPages || 0;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        info.textContent = `Showing ${start} to ${end} of ${totalElements} records`;

        console.log('Environmental Data pagination data:', {
            totalPages: totalPages,
            currentPage: pageNumber,
            totalElements: totalElements
        });
        
        if (totalPages > 0) {
            UIUtils.buildPagination(
                'pagination',
                pageNumber,
                totalPages,
                (page) => loadEnvironmentalData(page)
            );
        } else {
            pagination.innerHTML = '';
        }
    }

    function applyFilters() {
        filters.search = document.getElementById('searchInput').value.trim();
        filters.type = document.getElementById('typeFilter').value;
        filters.compliant = document.getElementById('complianceFilter').value;
        loadEnvironmentalData(0);
    }

    function resetFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('typeFilter').value = '';
        document.getElementById('complianceFilter').value = '';
        filters = { search: '', type: '', compliant: '' };
        loadEnvironmentalData(0);
    }

    window.viewRecord = function(id) {
        window.location.href = `environmental-data-detail.html?id=${id}`;
    };

    window.editRecord = function(id) {
        window.location.href = `environmental-data-edit.html?id=${id}`;
    };

    window.deleteRecord = async function(id) {
        const confirmed = await UIUtils.confirm(
            'Delete Record',
            'Are you sure you want to delete this environmental record?'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.ENVIRONMENTAL.BY_ID(id));
            UIUtils.showSuccess('Record deleted successfully');
            loadStatistics();
            loadEnvironmentalData(currentPage);
        } catch (error) {
            console.error('Error deleting record:', error);
            UIUtils.showError('Failed to delete record');
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        loadStatistics();
        loadEnvironmentalData();

        document.getElementById('applyFilters').addEventListener('click', applyFilters);
        document.getElementById('resetFilters').addEventListener('click', resetFilters);

        document.getElementById('searchInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') applyFilters();
        });
    });

})();
