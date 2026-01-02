/*
 * HSE Management System - Incident Create Page
 * Handle incident creation form
 */

(function() {
    'use strict';

    // Load users for assignment dropdown
    async function loadUsers() {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.USERS.BASE);
            const users = data.content || [];

            const select = document.getElementById('assignedToId');
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.fullName} (${user.email})`;
                select.appendChild(option);
            });

        } catch (error) {
            console.error('Error loading users:', error);
        }
    }

    // Handle form submission
    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('incidentForm');

        // Validate form
        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        // Prepare form data
        const formData = new FormData(form);
        const incidentData = {
            title: formData.get('title'),
            description: formData.get('description'),
            type: formData.get('type'),
            severity: formData.get('severity'),
            status: formData.get('status'),
            location: formData.get('location'),
            reportedAt: formData.get('reportedAt'),
            immediateAction: formData.get('immediateAction') || null,
            rootCause: formData.get('rootCause') || null,
            investigationStartedAt: formData.get('investigationStartedAt') || null,
            investigationCompletedAt: formData.get('investigationCompletedAt') || null,
            assignedToId: formData.get('assignedToId') || null
        };

        // Remove null values
        Object.keys(incidentData).forEach(key => {
            if (incidentData[key] === null || incidentData[key] === '') {
                delete incidentData[key];
            }
        });

        try {
            // Show loading state
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.showLoading(submitBtn);

            // Submit incident
            const response = await ApiUtils.post(HSE_CONFIG.API.INCIDENTS.BASE, incidentData);

            // Show success message
            UIUtils.showSuccess('Incident reported successfully!');

            // Redirect to incident detail page
            setTimeout(() => {
                window.location.href = `incident-detail.html?id=${response.id}`;
            }, 1500);

        } catch (error) {
            console.error('Error creating incident:', error);
            UIUtils.showError(error.message || 'Failed to report incident');
            
            // Hide loading state
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.hideLoading(submitBtn);
        }
    }

    // Set default date/time to now
    function setDefaultDateTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        const dateTimeString = `${year}-${month}-${day}T${hours}:${minutes}`;
        document.getElementById('reportedAt').value = dateTimeString;
    }

    // Initialize page
    document.addEventListener('DOMContentLoaded', function() {
        // Set default date/time
        setDefaultDateTime();

        // Load users for assignment
        loadUsers();

        // Setup form submission
        document.getElementById('incidentForm').addEventListener('submit', handleSubmit);

        // Set default status to OPEN
        document.getElementById('status').value = 'OPEN';
    });

})();
