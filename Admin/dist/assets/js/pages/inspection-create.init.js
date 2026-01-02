/*
 * HSE Management System - Inspection Create Page
 * Handle inspection creation form
 */

(function() {
    'use strict';

    async function loadInspectors() {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.USERS.BASE);
            const users = data.content || [];

            const select = document.getElementById('inspectorId');
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.fullName} (${user.email})`;
                select.appendChild(option);
            });

        } catch (error) {
            console.error('Error loading inspectors:', error);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('inspectionForm');

        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const formData = new FormData(form);
        const inspectionData = {
            title: formData.get('title'),
            description: formData.get('description'),
            type: formData.get('type'),
            status: formData.get('status'),
            result: formData.get('result') || null,
            location: formData.get('location'),
            area: formData.get('area') || null,
            findings: formData.get('findings') || null,
            observations: formData.get('observations') || null,
            recommendations: formData.get('recommendations') || null,
            score: formData.get('score') ? parseFloat(formData.get('score')) : null,
            passedChecks: formData.get('passedChecks') ? parseInt(formData.get('passedChecks')) : null,
            totalChecks: formData.get('totalChecks') ? parseInt(formData.get('totalChecks')) : null,
            scheduledDate: formData.get('scheduledDate'),
            completedDate: formData.get('completedDate') || null,
            inspectorId: formData.get('inspectorId')
        };

        // Remove null values
        Object.keys(inspectionData).forEach(key => {
            if (inspectionData[key] === null || inspectionData[key] === '') {
                delete inspectionData[key];
            }
        });

        try {
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.showLoading(submitBtn);

            const response = await ApiUtils.post(HSE_CONFIG.API.INSPECTIONS.BASE, inspectionData);

            UIUtils.showSuccess('Inspection scheduled successfully!');

            setTimeout(() => {
                window.location.href = `inspection-detail.html?id=${response.id}`;
            }, 1500);

        } catch (error) {
            console.error('Error creating inspection:', error);
            UIUtils.showError(error.message || 'Failed to schedule inspection');
            
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.hideLoading(submitBtn);
        }
    }

    function setDefaultScheduledDate() {
        const now = new Date();
        now.setDate(now.getDate() + 7); // Default 7 days from now
        
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = '09';
        const minutes = '00';
        
        const dateTimeString = `${year}-${month}-${day}T${hours}:${minutes}`;
        document.getElementById('scheduledDate').value = dateTimeString;
    }

    document.addEventListener('DOMContentLoaded', function() {
        setDefaultScheduledDate();
        loadInspectors();

        document.getElementById('inspectionForm').addEventListener('submit', handleSubmit);

        // Set default status to SCHEDULED
        document.getElementById('status').value = 'SCHEDULED';
    });

})();
