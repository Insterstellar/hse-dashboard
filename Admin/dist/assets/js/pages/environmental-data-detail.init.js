/*
 * HSE Management System - Environmental Data Detail Page
 */

(function() {
    'use strict';

    let recordId = null;

    function getIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadDetails() {
        recordId = getIdFromUrl();

        if (!recordId) {
            showError('No record ID provided');
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('content').style.display = 'none';
            document.getElementById('errorState').style.display = 'none';

            const record = await ApiUtils.get(HSE_CONFIG.API.ENVIRONMENTAL.BY_ID(recordId));

            populateDetails(record);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('content').style.display = 'block';

        } catch (error) {
            console.error('Error loading record:', error);
            showError(error.message || 'Failed to load record');
        }
    }

    function populateDetails(record) {
        document.getElementById('breadcrumbId').textContent = `#${record.id}`;
        document.getElementById('recordId').textContent = record.id;
        document.getElementById('parameter').textContent = record.parameter;
        document.getElementById('description').textContent = record.description || 'No description';

        // Type badge
        const typeColors = {
            'AIR_QUALITY': 'info',
            'WATER_QUALITY': 'primary',
            'NOISE_LEVEL': 'warning',
            'WASTE_MANAGEMENT': 'secondary',
            'EMISSIONS': 'danger',
            'ENERGY_CONSUMPTION': 'success'
        };
        const typeColor = typeColors[record.type] || 'secondary';
        document.getElementById('type').innerHTML = `
            <span class="badge bg-${typeColor} font-size-14">
                ${record.type.replace('_', ' ')}
            </span>
        `;

        // Compliance
        document.getElementById('compliance').innerHTML = record.compliant
            ? '<span class="badge bg-success font-size-14">Compliant</span>'
            : '<span class="badge bg-danger font-size-14">Non-Compliant</span>';

        // Measurement data
        document.getElementById('value').textContent = record.value;
        document.getElementById('unit').textContent = record.unit;
        document.getElementById('recordingMethod').textContent = record.recordingMethod || 'Manual';
        document.getElementById('thresholdValue').textContent = record.thresholdValue || 'N/A';
        document.getElementById('thresholdUnit').textContent = record.thresholdUnit || 'N/A';

        // Remarks
        if (record.remarks) {
            document.getElementById('remarksSection').style.display = 'block';
            document.getElementById('remarks').textContent = record.remarks;
        }

        // Location
        document.getElementById('latitude').textContent = record.latitude || 'Not specified';
        document.getElementById('longitude').textContent = record.longitude || 'Not specified';

        // Recorded by
        if (record.recordedBy) {
            document.getElementById('recordedByName').textContent = record.recordedBy.fullName;
            document.getElementById('recordedByName').classList.remove('text-muted');
        }

        // Dates
        document.getElementById('recordedDate').textContent = UIUtils.formatDate(record.recordedDate, 'long');
        document.getElementById('nextMeasurementDate').textContent = record.nextMeasurementDate 
            ? UIUtils.formatDate(record.nextMeasurementDate, 'long') 
            : 'Not scheduled';

        document.getElementById('createdAt').textContent = UIUtils.formatDate(record.createdAt, 'long');
        document.getElementById('updatedAt').textContent = UIUtils.formatDate(record.updatedAt, 'long');
    }

    function showError(message) {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('content').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    function editRecord() {
        if (recordId) {
            window.location.href = `environmental-data-edit.html?id=${recordId}`;
        }
    }

    async function deleteRecord() {
        if (!recordId) return;

        const confirmed = await UIUtils.confirm(
            'Delete Record',
            'Are you sure you want to delete this environmental record?'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.ENVIRONMENTAL.BY_ID(recordId));
            UIUtils.showSuccess('Record deleted successfully');
            setTimeout(() => {
                window.location.href = 'environmental-data.html';
            }, 1500);
        } catch (error) {
            console.error('Error deleting record:', error);
            UIUtils.showError('Failed to delete record');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadDetails();

        document.getElementById('editBtn').addEventListener('click', editRecord);
        document.getElementById('deleteBtn').addEventListener('click', deleteRecord);
    });

})();
