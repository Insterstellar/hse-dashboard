/*
 * HSE Management System - Environmental Data Create Page
 */

(function() {
    'use strict';

    let users = [];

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

            // Set current user as default
            const currentUser = Auth.getCurrentUser();
            if (currentUser) {
                userSelect.value = currentUser.id;
            }
        } catch (error) {
            console.error('Error loading users:', error);
            UIUtils.showError('Failed to load users');
        }
    }

    function setDefaultDates() {
        const now = new Date();
        document.getElementById('recordedDate').value = now.toISOString().slice(0, 16);
        
        // Default next measurement to 1 month from now
        const nextMeasurement = new Date();
        nextMeasurement.setMonth(nextMeasurement.getMonth() + 1);
        document.getElementById('nextMeasurementDate').value = nextMeasurement.toISOString().slice(0, 16);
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
            UIUtils.showLoading('Creating environmental record...');
            const response = await ApiUtils.post(HSE_CONFIG.API.ENVIRONMENTAL.LIST, formData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Environmental record created successfully');
            
            setTimeout(() => {
                window.location.href = `environmental-data-detail.html?id=${response.id}`;
            }, 1500);

        } catch (error) {
            console.error('Error creating record:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to create record');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        setDefaultDates();
        loadUsers();

        // Form submission
        document.getElementById('recordForm').addEventListener('submit', handleSubmit);
    });

})();
