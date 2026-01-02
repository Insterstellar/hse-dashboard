/*
 * HSE Management System - Inspection Detail Page
 * Display full inspection information
 */

(function() {
    'use strict';

    let inspectionId = null;

    function getInspectionIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadInspectionDetails() {
        inspectionId = getInspectionIdFromUrl();

        if (!inspectionId) {
            showError('No inspection ID provided');
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('inspectionContent').style.display = 'none';
            document.getElementById('errorState').style.display = 'none';

            const inspection = await ApiUtils.get(HSE_CONFIG.API.INSPECTIONS.BY_ID(inspectionId));

            populateInspectionDetails(inspection);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('inspectionContent').style.display = 'block';

        } catch (error) {
            console.error('Error loading inspection:', error);
            showError(error.message || 'Failed to load inspection details');
        }
    }

    function populateInspectionDetails(inspection) {
        document.getElementById('breadcrumbInspectionId').textContent = `#${inspection.id}`;

        // Basic Information
        document.getElementById('inspectionId').textContent = inspection.id;
        document.getElementById('inspectionTitle').textContent = inspection.title;
        document.getElementById('inspectionDescription').textContent = inspection.description || 'No description provided';
        document.getElementById('inspectionLocation').textContent = inspection.location || 'Not specified';
        document.getElementById('inspectionArea').textContent = inspection.area || 'Not specified';

        // Status badge
        document.getElementById('inspectionStatus').innerHTML = `
            <span class="badge bg-${UIUtils.getStatusColor(inspection.status)} font-size-14">
                ${inspection.status.replace('_', ' ')}
            </span>
        `;

        // Type badge
        const typeColors = {
            'ROUTINE': 'info',
            'ANNUAL': 'primary',
            'SPECIAL': 'warning',
            'AUDIT': 'dark'
        };
        document.getElementById('inspectionType').innerHTML = `
            <span class="badge bg-${typeColors[inspection.type] || 'secondary'} font-size-14">
                ${inspection.type}
            </span>
        `;

        // Result badge
        if (inspection.result) {
            const resultColors = {
                'PASS': 'success',
                'FAIL': 'danger',
                'CONDITIONAL': 'warning'
            };
            document.getElementById('inspectionResult').innerHTML = `
                <span class="badge bg-${resultColors[inspection.result]} font-size-14">
                    ${inspection.result}
                </span>
            `;
        } else {
            document.getElementById('inspectionResult').innerHTML = '<span class="text-muted">Pending</span>';
        }

        // Findings & Observations
        document.getElementById('inspectionFindings').textContent = inspection.findings || 'No findings recorded';
        document.getElementById('inspectionObservations').textContent = inspection.observations || 'No observations recorded';
        document.getElementById('inspectionRecommendations').textContent = inspection.recommendations || 'No recommendations';
        
        document.getElementById('inspectionScore').textContent = inspection.score !== null && inspection.score !== undefined ? 
            `${inspection.score}%` : 'Not scored';
        
        document.getElementById('passedChecks').textContent = inspection.passedChecks !== null && inspection.passedChecks !== undefined ? 
            `${inspection.passedChecks} / ${inspection.totalChecks || 0}` : 'N/A';

        // Inspector
        if (inspection.inspector) {
            document.getElementById('inspectorName').textContent = inspection.inspector.fullName || 'Unknown';
            document.getElementById('inspectorName').classList.remove('text-muted');
        }

        // Schedule
        document.getElementById('scheduledDate').textContent = UIUtils.formatDate(inspection.scheduledDate, 'long');
        document.getElementById('completedDate').textContent = inspection.completedDate ? 
            UIUtils.formatDate(inspection.completedDate, 'long') : 'Not completed';
        
        // Calculate duration if both dates exist
        if (inspection.scheduledDate && inspection.completedDate) {
            const start = new Date(inspection.scheduledDate);
            const end = new Date(inspection.completedDate);
            const hours = Math.round((end - start) / (1000 * 60 * 60));
            document.getElementById('duration').textContent = `${hours} hours`;
        } else {
            document.getElementById('duration').textContent = 'N/A';
        }

        // Timeline
        document.getElementById('createdAt').textContent = UIUtils.formatDate(inspection.createdAt, 'long');
        document.getElementById('updatedAt').textContent = UIUtils.formatDate(inspection.updatedAt, 'long');
    }

    function showError(message) {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('inspectionContent').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    function editInspection() {
        if (inspectionId) {
            window.location.href = `inspection-edit.html?id=${inspectionId}`;
        }
    }

    async function deleteInspection() {
        if (!inspectionId) return;

        const confirmed = await UIUtils.confirm(
            'Delete Inspection',
            'Are you sure you want to delete this inspection? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.INSPECTIONS.BY_ID(inspectionId));
            UIUtils.showSuccess('Inspection deleted successfully');
            setTimeout(() => {
                window.location.href = 'inspections.html';
            }, 1500);
        } catch (error) {
            console.error('Error deleting inspection:', error);
            UIUtils.showError('Failed to delete inspection');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadInspectionDetails();

        document.getElementById('editBtn').addEventListener('click', editInspection);
        document.getElementById('deleteBtn').addEventListener('click', deleteInspection);
    });

})();
