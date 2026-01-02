/*
 * HSE Management System - CAPA Create Page
 * Handle CAPA creation form
 */

(function() {
    'use strict';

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

    async function loadIncidents() {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.INCIDENTS.BASE);
            const incidents = data.content || [];

            const select = document.getElementById('incidentId');
            incidents.forEach(incident => {
                const option = document.createElement('option');
                option.value = incident.id;
                option.textContent = `#${incident.id} - ${incident.title}`;
                select.appendChild(option);
            });

            // Pre-select incident if provided in URL
            const urlParams = new URLSearchParams(window.location.search);
            const incidentId = urlParams.get('incidentId');
            if (incidentId) {
                select.value = incidentId;
            }

        } catch (error) {
            console.error('Error loading incidents:', error);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('capaForm');

        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const formData = new FormData(form);
        const capaData = {
            title: formData.get('title'),
            description: formData.get('description'),
            type: formData.get('type'),
            priority: formData.get('priority'),
            status: formData.get('status'),
            rootCause: formData.get('rootCause') || null,
            proposedAction: formData.get('proposedAction'),
            implementationPlan: formData.get('implementationPlan') || null,
            verificationMethod: formData.get('verificationMethod') || null,
            actualOutcome: formData.get('actualOutcome') || null,
            completionDate: formData.get('completionDate') || null,
            verificationDate: formData.get('verificationDate') || null,
            dueDate: formData.get('dueDate'),
            assignedToId: formData.get('assignedToId') || null,
            incidentId: formData.get('incidentId') || null
        };

        // Remove null values
        Object.keys(capaData).forEach(key => {
            if (capaData[key] === null || capaData[key] === '') {
                delete capaData[key];
            }
        });

        try {
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.showLoading(submitBtn);

            const response = await ApiUtils.post(HSE_CONFIG.API.CAPAS.BASE, capaData);

            UIUtils.showSuccess('CAPA created successfully!');

            setTimeout(() => {
                window.location.href = `capa-detail.html?id=${response.id}`;
            }, 1500);

        } catch (error) {
            console.error('Error creating CAPA:', error);
            UIUtils.showError(error.message || 'Failed to create CAPA');
            
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.hideLoading(submitBtn);
        }
    }

    function setDefaultDueDate() {
        const now = new Date();
        now.setDate(now.getDate() + 30); // Default 30 days from now
        
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        const dateTimeString = `${year}-${month}-${day}T${hours}:${minutes}`;
        document.getElementById('dueDate').value = dateTimeString;
    }

    document.addEventListener('DOMContentLoaded', function() {
        setDefaultDueDate();
        loadUsers();
        loadIncidents();

        document.getElementById('capaForm').addEventListener('submit', handleSubmit);

        // Set default status to PENDING
        document.getElementById('status').value = 'PENDING';
    });

})();
