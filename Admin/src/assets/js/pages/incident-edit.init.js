/*
 * HSE Management System - Incident Edit Page
 * Handle incident editing
 */

(function() {
    'use strict';

    let incidentId = null;

    // Get incident ID from URL
    function getIncidentIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    // Load incident data
    async function loadIncidentData() {
        incidentId = getIncidentIdFromUrl();

        if (!incidentId) {
            UIUtils.showError('No incident ID provided');
            setTimeout(() => {
                window.location.href = 'incidents.html';
            }, 2000);
            return;
        }

        try {
            // Show loading state
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('formContent').style.display = 'none';

            // Fetch incident data
            const incident = await ApiUtils.get(HSE_CONFIG.API.INCIDENTS.BY_ID(incidentId));

            // Update breadcrumb
            document.getElementById('breadcrumbIncidentId').textContent = `#${incident.id}`;

            // Populate form
            populateForm(incident);

            // Load users
            await loadUsers(incident.assignedTo?.id);

            // Show form
            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('formContent').style.display = 'block';

        } catch (error) {
            console.error('Error loading incident:', error);
            UIUtils.showError('Failed to load incident data');
            setTimeout(() => {
                window.location.href = 'incidents.html';
            }, 2000);
        }
    }

    // Populate form with incident data
    function populateForm(incident) {
        document.getElementById('title').value = incident.title || '';
        document.getElementById('description').value = incident.description || '';
        document.getElementById('type').value = incident.type || '';
        document.getElementById('severity').value = incident.severity || '';
        document.getElementById('status').value = incident.status || '';
        document.getElementById('location').value = incident.location || '';
        
        // Convert dates to datetime-local format
        if (incident.reportedAt) {
            document.getElementById('reportedAt').value = formatDateTimeLocal(incident.reportedAt);
        }
        
        document.getElementById('immediateAction').value = incident.immediateAction || '';
        document.getElementById('rootCause').value = incident.rootCause || '';
        
        if (incident.investigationStartedAt) {
            document.getElementById('investigationStartedAt').value = formatDateTimeLocal(incident.investigationStartedAt);
        }
        
        if (incident.investigationCompletedAt) {
            document.getElementById('investigationCompletedAt').value = formatDateTimeLocal(incident.investigationCompletedAt);
        }
    }

    // Format date for datetime-local input
    function formatDateTimeLocal(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    // Load users for assignment dropdown
    async function loadUsers(selectedUserId = null) {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.USERS.BASE);
            const users = data.content || [];

            const select = document.getElementById('assignedToId');
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.fullName} (${user.email})`;
                if (user.id === selectedUserId) {
                    option.selected = true;
                }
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

        // Remove null/empty values
        Object.keys(incidentData).forEach(key => {
            if (incidentData[key] === null || incidentData[key] === '') {
                delete incidentData[key];
            }
        });

        try {
            // Show loading state
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.showLoading(submitBtn);

            // Update incident
            await ApiUtils.put(HSE_CONFIG.API.INCIDENTS.BY_ID(incidentId), incidentData);

            // Show success message
            UIUtils.showSuccess('Incident updated successfully!');

            // Redirect to incident detail page
            setTimeout(() => {
                window.location.href = `incident-detail.html?id=${incidentId}`;
            }, 1500);

        } catch (error) {
            console.error('Error updating incident:', error);
            UIUtils.showError(error.message || 'Failed to update incident');
            
            // Hide loading state
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.hideLoading(submitBtn);
        }
    }

    // Handle cancel
    function handleCancel() {
        if (incidentId) {
            window.location.href = `incident-detail.html?id=${incidentId}`;
        } else {
            window.location.href = 'incidents.html';
        }
    }

    // Initialize page
    document.addEventListener('DOMContentLoaded', function() {
        // Load incident data
        loadIncidentData();

        // Setup form submission
        document.getElementById('incidentForm').addEventListener('submit', handleSubmit);
        
        // Setup cancel button
        document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    });

})();
