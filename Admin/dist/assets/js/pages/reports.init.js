/*
 * HSE Management System - Reports Page
 */

(function() {
    'use strict';

    let currentPage = 0;
    let reportModal = null;
    let currentReportType = null;

    async function loadReports(page = 0) {
        // Reports are generated on-demand, not stored
        // Show message in table
        const tbody = document.getElementById('reportsTableBody');
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-5">
                    <i class="ri-file-list-3-line font-size-48 text-muted mb-3 d-block"></i>
                    <h5 class="text-muted">Reports are Generated On-Demand</h5>
                    <p class="text-muted mb-0">Use the buttons above to generate and download reports</p>
                </td>
            </tr>
        `;
        
        // Hide pagination
        document.getElementById('pagination').innerHTML = '';
        document.getElementById('reportsInfo').textContent = 'Reports are not stored';
    }

    function populateTable(reports) {
        const tbody = document.getElementById('reportsTableBody');
        
        if (!reports || reports.length === 0) {
            showEmptyState('No reports generated yet');
            return;
        }

        tbody.innerHTML = reports.map(report => `
            <tr>
                <td>${getReportTypeBadge(report.type)}</td>
                <td>
                    <small>${UIUtils.formatDate(report.startDate, 'short')} - ${UIUtils.formatDate(report.endDate, 'short')}</small>
                </td>
                <td>${report.generatedBy ? report.generatedBy.fullName : 'System'}</td>
                <td>${UIUtils.formatDate(report.generatedAt, 'short')}</td>
                <td>${getStatusBadge(report.status)}</td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-success" onclick="downloadReport(${report.id})" 
                            ${report.status !== 'COMPLETED' ? 'disabled' : ''} title="Download">
                            <i class="ri-download-line"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="viewReport(${report.id})" 
                            ${report.status !== 'COMPLETED' ? 'disabled' : ''} title="View">
                            <i class="bx bx-show"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteReport(${report.id})" title="Delete">
                            <i class="bx bx-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function getReportTypeBadge(type) {
        const typeLabels = {
            'INCIDENT': { label: 'Incident', color: 'danger' },
            'CAPA': { label: 'CAPA', color: 'primary' },
            'INSPECTION': { label: 'Inspection', color: 'info' },
            'RISK_ASSESSMENT': { label: 'Risk Assessment', color: 'warning' },
            'ENVIRONMENTAL': { label: 'Environmental', color: 'success' },
            'SUMMARY': { label: 'Summary', color: 'secondary' }
        };
        const typeInfo = typeLabels[type] || { label: type, color: 'secondary' };
        return `<span class="badge bg-${typeInfo.color}">${typeInfo.label}</span>`;
    }

    function getStatusBadge(status) {
        const statusColors = {
            'PENDING': 'warning',
            'PROCESSING': 'info',
            'COMPLETED': 'success',
            'FAILED': 'danger'
        };
        const color = statusColors[status] || 'secondary';
        return `<span class="badge bg-${color}">${status}</span>`;
    }

    function showEmptyState(message) {
        document.getElementById('reportsTableBody').innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    <i class="ri-file-chart-line font-size-48 text-muted d-block mb-2"></i>
                    <p class="text-muted">${message}</p>
                </td>
            </tr>
        `;
    }

    function updatePagination(response) {
        const info = document.getElementById('reportsInfo');
        const pagination = document.getElementById('pagination');
        
        const pageNumber = response.number || 0;
        const pageSize = response.size || 10;
        const totalElements = response.totalElements || 0;
        const contentLength = (response.content || []).length;
        const totalPages = response.totalPages || 0;
        
        const start = contentLength > 0 ? (pageNumber * pageSize) + 1 : 0;
        const end = contentLength > 0 ? start + contentLength - 1 : 0;
        info.textContent = `Showing ${start} to ${end} of ${totalElements} reports`;

        console.log('Reports pagination data:', {
            totalPages: totalPages,
            currentPage: pageNumber,
            totalElements: totalElements
        });
        
        if (totalPages > 0) {
            UIUtils.buildPagination(
                'pagination',
                pageNumber,
                totalPages,
                (page) => loadReports(page)
            );
        } else {
            pagination.innerHTML = '';
        }
    }

    window.showReportModal = function(reportType) {
        currentReportType = reportType;
        
        const typeLabels = {
            'INCIDENT': 'Incident Report',
            'CAPA': 'CAPA Report',
            'INSPECTION': 'Inspection Report',
            'RISK_ASSESSMENT': 'Risk Assessment Report',
            'ENVIRONMENTAL': 'Environmental Report',
            'SUMMARY': 'Summary Report'
        };
        
        document.getElementById('reportModalTitle').textContent = `Generate ${typeLabels[reportType] || 'Report'}`;
        document.getElementById('reportType').value = reportType;
        
        // Set default date range (last 30 days)
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        
        document.getElementById('startDate').value = startDate.toISOString().split('T')[0];
        document.getElementById('endDate').value = endDate.toISOString().split('T')[0];
        
        // Add dynamic filters based on report type
        addDynamicFilters(reportType);
        
        reportModal.show();
    };

    function addDynamicFilters(reportType) {
        const filtersDiv = document.getElementById('additionalFilters');
        filtersDiv.innerHTML = '';

        if (reportType === 'INCIDENT') {
            filtersDiv.innerHTML = `
                <label class="form-label">Severity Filter</label>
                <select class="form-select" id="severityFilter">
                    <option value="">All Severities</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                </select>
            `;
        } else if (reportType === 'ENVIRONMENTAL') {
            filtersDiv.innerHTML = `
                <label class="form-label">Data Type</label>
                <select class="form-select" id="dataTypeFilter">
                    <option value="">All Types</option>
                    <option value="AIR_QUALITY">Air Quality</option>
                    <option value="WATER_QUALITY">Water Quality</option>
                    <option value="NOISE_LEVEL">Noise Level</option>
                    <option value="WASTE_MANAGEMENT">Waste Management</option>
                    <option value="EMISSIONS">Emissions</option>
                    <option value="ENERGY_CONSUMPTION">Energy Consumption</option>
                </select>
            `;
        }
    }

    window.generateReport = async function() {
        const form = document.getElementById('reportForm');
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const reportData = {
            type: document.getElementById('reportType').value,
            startDate: document.getElementById('startDate').value,
            endDate: document.getElementById('endDate').value,
            format: document.getElementById('format').value,
            filters: {}
        };

        // Add type-specific filters
        const severityFilter = document.getElementById('severityFilter');
        if (severityFilter) {
            reportData.filters.severity = severityFilter.value || null;
        }

        const dataTypeFilter = document.getElementById('dataTypeFilter');
        if (dataTypeFilter) {
            reportData.filters.dataType = dataTypeFilter.value || null;
        }

        try {
            // Show loading toast
            UIUtils.showToast('Generating report...', 'info');
            
            // Build correct endpoint based on type and format
            let endpoint;
            const reportType = reportData.type;
            const format = reportData.format.toLowerCase();
            
            if (reportType === 'INCIDENT') {
                endpoint = `/api/reports/incidents/${format}`;
            } else if (reportType === 'CAPA') {
                endpoint = `/api/reports/corrective-actions/${format}`;
            } else if (reportType === 'INSPECTION') {
                endpoint = `/api/reports/inspections/${format}`;
            } else if (reportType === 'RISK_ASSESSMENT') {
                endpoint = `/api/reports/risk-assessments/${format}`;
            } else if (reportType === 'COMPLIANCE') {
                endpoint = `/api/reports/compliance/${format}`;
            } else if (reportType === 'ENVIRONMENTAL') {
                endpoint = `/api/reports/environmental/${format}`;
            } else if (reportType === 'DASHBOARD') {
                endpoint = `/api/reports/dashboard/${format}`;
            } else {
                throw new Error('Invalid report type');
            }
            
            // Build query parameters with ISO datetime format
            const params = {
                startDate: `${reportData.startDate}T00:00:00`,
                endDate: `${reportData.endDate}T23:59:59`
            };
            
            // Add filters as individual query params
            if (reportData.filters.severity) params.severity = reportData.filters.severity;
            if (reportData.filters.status) params.status = reportData.filters.status;
            if (reportData.filters.priority) params.priority = reportData.filters.priority;
            if (reportData.filters.dataType) params.dataType = reportData.filters.dataType;
            
            console.log('Sending report request:', { endpoint, params });
            
            // For file downloads, use window.location to trigger download
            const queryString = new URLSearchParams(params).toString();
            const downloadUrl = `${HSE_CONFIG.API_BASE_URL}${endpoint}?${queryString}`;
            
            console.log('Downloading from:', downloadUrl);
            
            // Add JWT token to request
            const token = localStorage.getItem('jwtToken');
            if (token) {
                // For authenticated downloads, we need to use fetch with blob
                fetch(downloadUrl, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Download failed');
                    }
                    return response.blob();
                })
                .then(blob => {
                    // Create blob URL and trigger download
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${reportType}_Report_${reportData.startDate}_to_${reportData.endDate}.${format}`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                    
                    reportModal.hide();
                    UIUtils.showSuccess('Report downloaded successfully!');
                })
                .catch(error => {
                    console.error('Download error:', error);
                    UIUtils.showError('Failed to download report');
                });
            } else {
                // No token, try direct download
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = '';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                reportModal.hide();
                UIUtils.showSuccess('Report download started!');
            }

        } catch (error) {
            console.error('Error generating report:', error);
            UIUtils.showError(error.message || 'Failed to generate report');
        }
    };

    async function pollReportStatus(reportId) {
        const maxAttempts = 30;
        let attempts = 0;

        const interval = setInterval(async () => {
            attempts++;
            
            try {
                const report = await ApiUtils.get(HSE_CONFIG.API.REPORTS.BY_ID(reportId));
                
                if (report.status === 'COMPLETED') {
                    clearInterval(interval);
                    downloadReport(reportId);
                } else if (report.status === 'FAILED' || attempts >= maxAttempts) {
                    clearInterval(interval);
                    UIUtils.showError('Report generation failed or timed out');
                }
            } catch (error) {
                clearInterval(interval);
                console.error('Error polling report status:', error);
            }
        }, 2000);
    }

    window.downloadReport = async function(reportId) {
        try {
            UIUtils.showLoading('Downloading report...');
            const blob = await ApiUtils.downloadFile(HSE_CONFIG.API.REPORTS.DOWNLOAD(reportId));
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `hse-report-${reportId}-${Date.now()}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            UIUtils.hideLoading();
            UIUtils.showSuccess('Report downloaded successfully');
        } catch (error) {
            console.error('Error downloading report:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to download report');
        }
    };

    window.viewReport = function(reportId) {
        window.open(`${HSE_CONFIG.API.REPORTS.VIEW(reportId)}`, '_blank');
    };

    window.deleteReport = async function(reportId) {
        const confirmed = await UIUtils.confirm(
            'Delete Report',
            'Are you sure you want to delete this report?'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.REPORTS.BY_ID(reportId));
            UIUtils.showSuccess('Report deleted successfully');
            loadReports(currentPage);
        } catch (error) {
            console.error('Error deleting report:', error);
            UIUtils.showError('Failed to delete report');
        }
    };

    // Quick Export Functions for Direct PDF/Excel Downloads
    window.exportIncidentsPDF = async function() {
        try {
            const startDate = document.getElementById('incidentExportStartDate').value;
            const endDate = document.getElementById('incidentExportEndDate').value;
            
            const params = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;
            
            UIUtils.showLoading('Exporting incidents to PDF...');
            await ApiUtils.downloadFile('/api/reports/incidents/pdf', `incidents-report-${Date.now()}.pdf`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Incidents PDF exported successfully');
        } catch (error) {
            console.error('Error exporting incidents PDF:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export incidents PDF');
        }
    };

    window.exportIncidentsExcel = async function() {
        try {
            const startDate = document.getElementById('incidentExportStartDate').value;
            const endDate = document.getElementById('incidentExportEndDate').value;
            
            const params = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;
            
            UIUtils.showLoading('Exporting incidents to Excel...');
            await ApiUtils.downloadFile('/api/reports/incidents/excel', `incidents-report-${Date.now()}.xlsx`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Incidents Excel exported successfully');
        } catch (error) {
            console.error('Error exporting incidents Excel:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export incidents Excel');
        }
    };

    window.exportCAPAPDF = async function() {
        try {
            const status = document.getElementById('capaExportStatus').value;
            const priority = document.getElementById('capaExportPriority').value;
            const date = document.getElementById('capaExportDate').value;
            
            const params = {};
            if (status) params.status = status;
            if (priority) params.priority = priority;
            if (date) {
                params.startDate = date;
                params.endDate = date;
            }
            
            UIUtils.showLoading('Exporting CAPA to PDF...');
            await ApiUtils.downloadFile('/api/reports/corrective-actions/pdf', `capa-report-${Date.now()}.pdf`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('CAPA PDF exported successfully');
        } catch (error) {
            console.error('Error exporting CAPA PDF:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export CAPA PDF');
        }
    };

    window.exportCAPAExcel = async function() {
        try {
            const status = document.getElementById('capaExportStatus').value;
            const priority = document.getElementById('capaExportPriority').value;
            const date = document.getElementById('capaExportDate').value;
            
            const params = {};
            if (status) params.status = status;
            if (priority) params.priority = priority;
            if (date) {
                params.startDate = date;
                params.endDate = date;
            }
            
            UIUtils.showLoading('Exporting CAPA to Excel...');
            await ApiUtils.downloadFile('/api/reports/corrective-actions/excel', `capa-report-${Date.now()}.xlsx`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('CAPA Excel exported successfully');
        } catch (error) {
            console.error('Error exporting CAPA Excel:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export CAPA Excel');
        }
    };

    window.exportRiskPDF = async function() {
        try {
            const status = document.getElementById('riskExportStatus').value;
            const riskLevel = document.getElementById('riskExportLevel').value;
            
            const params = {};
            if (status) params.status = status;
            if (riskLevel) params.riskLevel = riskLevel;
            
            UIUtils.showLoading('Exporting risk assessments to PDF...');
            await ApiUtils.downloadFile('/api/reports/risk-assessments/pdf', `risk-assessments-report-${Date.now()}.pdf`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Risk Assessments PDF exported successfully');
        } catch (error) {
            console.error('Error exporting risk assessments PDF:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export risk assessments PDF');
        }
    };

    window.exportRiskExcel = async function() {
        try {
            const status = document.getElementById('riskExportStatus').value;
            const riskLevel = document.getElementById('riskExportLevel').value;
            
            const params = {};
            if (status) params.status = status;
            if (riskLevel) params.riskLevel = riskLevel;
            
            UIUtils.showLoading('Exporting risk assessments to Excel...');
            await ApiUtils.downloadFile('/api/reports/risk-assessments/excel', `risk-assessments-report-${Date.now()}.xlsx`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Risk Assessments Excel exported successfully');
        } catch (error) {
            console.error('Error exporting risk assessments Excel:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export risk assessments Excel');
        }
    };

    window.exportInspectionsPDF = async function() {
        try {
            const status = document.getElementById('inspectionExportStatus').value;
            const type = document.getElementById('inspectionExportType').value;
            
            const params = {};
            if (status) params.status = status;
            if (type) params.type = type;
            
            UIUtils.showLoading('Exporting inspections to PDF...');
            await ApiUtils.downloadFile('/api/reports/inspections/pdf', `inspections-report-${Date.now()}.pdf`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Inspections PDF exported successfully');
        } catch (error) {
            console.error('Error exporting inspections PDF:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export inspections PDF');
        }
    };

    window.exportInspectionsExcel = async function() {
        try {
            const status = document.getElementById('inspectionExportStatus').value;
            const type = document.getElementById('inspectionExportType').value;
            
            const params = {};
            if (status) params.status = status;
            if (type) params.type = type;
            
            UIUtils.showLoading('Exporting inspections to Excel...');
            await ApiUtils.downloadFile('/api/reports/inspections/excel', `inspections-report-${Date.now()}.xlsx`, params);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Inspections Excel exported successfully');
        } catch (error) {
            console.error('Error exporting inspections Excel:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to export inspections Excel');
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        reportModal = new bootstrap.Modal(document.getElementById('reportModal'));
        loadReports();
        
        // Set default dates for quick export (last 30 days)
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const incidentStartDate = document.getElementById('incidentExportStartDate');
        const incidentEndDate = document.getElementById('incidentExportEndDate');
        
        if (incidentStartDate && incidentEndDate) {
            incidentStartDate.value = thirtyDaysAgo.toISOString().split('T')[0];
            incidentEndDate.value = today.toISOString().split('T')[0];
        }
    });

})();
