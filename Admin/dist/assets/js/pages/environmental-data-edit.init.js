/*
 * HSE Management System - Environmental Data Edit Page
 */

(function() {
    'use strict';

    let recordId = null;
    let users = [];

    function getIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadUsers() {
        try {
            users = await ApiUtils.get(HSE_CONFIG.API.USERS.LIST);
            const userSelect = document.getElementById('recordedById');
            
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.fullName} - ${user.role}`;
                userSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading users:', error);
            UIUtils.showError('Failed to load users');
        }
    }

    function convertToLocalDateTime(isoString) {
        if (!isoString) return '';
        const date = new Date(isoString);
        const offset = date.getTimezoneOffset() * 60000;
        const localDate = new Date(date.getTime() - offset);
        return localDate.toISOString().slice(0, 16);
    }

    async function loadRecord() {
        recordId = getIdFromUrl();

        if (!recordId) {
            UIUtils.showError('No record ID provided');
            setTimeout(() => window.location.href = 'environmental-data.html', 2000);
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('content').style.display = 'none';

            await loadUsers();
            const record = await ApiUtils.get(HSE_CONFIG.API.ENVIRONMENTAL.BY_ID(recordId));

            populateForm(record);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('content').style.display = 'block';

        } catch (error) {
            console.error('Error loading record:', error);
            UIUtils.showError('Failed to load record');
            setTimeout(() => window.location.href = 'environmental-data.html', 2000);
        }
    }

    function populateForm(record) {
        document.getElementById('type').value = record.type;
        document.getElementById('parameter').value = record.parameter;
        document.getElementById('recordedDate').value = convertToLocalDateTime(record.recordedDate);
        document.getElementById('description').value = record.description || '';
        
        document.getElementById('value').value = record.value;
        document.getElementById('unit').value = record.unit;
        document.getElementById('thresholdValue').value = record.thresholdValue || '';
        document.getElementById('thresholdUnit').value = record.thresholdUnit || '';
        document.getElementById('recordingMethod').value = record.recordingMethod || 'MANUAL';
        document.getElementById('compliant').value = record.compliant.toString();
        document.getElementById('remarks').value = record.remarks || '';

        document.getElementById('latitude').value = record.latitude || '';
        document.getElementById('longitude').value = record.longitude || '';

        if (record.recordedBy) {
            document.getElementById('recordedById').value = record.recordedBy.id;
        }

        if (record.nextMeasurementDate) {
            document.getElementById('nextMeasurementDate').value = convertToLocalDateTime(record.nextMeasurementDate);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('recordForm');
        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const formData = {
            type: document.getElementById('type').value,
            parameter: document.getElementById('parameter').value.trim(),
            description: document.getElementById('description').value.trim() || null,
            value: parseFloat(document.getElementById('value').value),
            unit: document.getElementById('unit').value.trim(),
            thresholdValue: document.getElementById('thresholdValue').value 
                ? parseFloat(document.getElementById('thresholdValue').value) 
                : null,
            thresholdUnit: document.getElementById('thresholdUnit').value.trim() || null,
            recordingMethod: document.getElementById('recordingMethod').value,
            compliant: document.getElementById('compliant').value === 'true',
            remarks: document.getElementById('remarks').value.trim() || null,
            latitude: document.getElementById('latitude').value 
                ? parseFloat(document.getElementById('latitude').value) 
                : null,
            longitude: document.getElementById('longitude').value 
                ? parseFloat(document.getElementById('longitude').value) 
                : null,
            recordedById: parseInt(document.getElementById('recordedById').value),
            recordedDate: new Date(document.getElementById('recordedDate').value).toISOString(),
            nextMeasurementDate: document.getElementById('nextMeasurementDate').value 
                ? new Date(document.getElementById('nextMeasurementDate').value).toISOString() 
                : null
        };

        try {
            UIUtils.showLoading('Updating environmental record...');
            await ApiUtils.put(HSE_CONFIG.API.ENVIRONMENTAL.BY_ID(recordId), formData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Environmental record updated successfully');
            
            setTimeout(() => {
                window.location.href = `environmental-data-detail.html?id=${recordId}`;
            }, 1500);

        } catch (error) {
            console.error('Error updating record:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to update record');
        }
    }

    function handleCancel() {
        if (recordId) {
            window.location.href = `environmental-data-detail.html?id=${recordId}`;
        } else {
            window.location.href = 'environmental-data.html';
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadRecord();

        // Form submission
        document.getElementById('recordForm').addEventListener('submit', handleSubmit);
        document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    });

})();
