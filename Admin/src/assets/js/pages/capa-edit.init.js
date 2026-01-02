/*
 * HSE Management System - CAPA Edit Page
 * Handle CAPA editing
 */

(function() {
    'use strict';

    let capaId = null;

    function getCapaIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadCapaData() {
        capaId = getCapaIdFromUrl();

        if (!capaId) {
            UIUtils.showError('No CAPA ID provided');
            setTimeout(() => {
                window.location.href = 'corrective-actions.html';
            }, 2000);
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('formContent').style.display = 'none';

            const capa = await ApiUtils.get(HSE_CONFIG.API.CAPAS.BY_ID(capaId));

            document.getElementById('breadcrumbCapaId').textContent = `#${capa.id}`;

            populateForm(capa);

            await loadUsers(capa.assignedTo?.id);
            await loadIncidents(capa.incident?.id);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('formContent').style.display = 'block';

        } catch (error) {
            console.error('Error loading CAPA:', error);
            UIUtils.showError('Failed to load CAPA data');
            setTimeout(() => {
                window.location.href = 'corrective-actions.html';
            }, 2000);
        }
    }

    function populateForm(capa) {
        document.getElementById('title').value = capa.title || '';
        document.getElementById('description').value = capa.description || '';
        document.getElementById('type').value = capa.type || '';
        document.getElementById('priority').value = capa.priority || '';
        document.getElementById('status').value = capa.status || '';
        document.getElementById('rootCause').value = capa.rootCause || '';
        document.getElementById('proposedAction').value = capa.proposedAction || '';
        document.getElementById('implementationPlan').value = capa.implementationPlan || '';
        document.getElementById('verificationMethod').value = capa.verificationMethod || '';
        document.getElementById('actualOutcome').value = capa.actualOutcome || '';
        
        if (capa.dueDate) {
            document.getElementById('dueDate').value = formatDateTimeLocal(capa.dueDate);
        }
        
        if (capa.completionDate) {
            document.getElementById('completionDate').value = formatDateTimeLocal(capa.completionDate);
        }
        
        if (capa.verificationDate) {
            document.getElementById('verificationDate').value = formatDateTimeLocal(capa.verificationDate);
        }
    }

    function formatDateTimeLocal(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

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

    async function loadIncidents(selectedIncidentId = null) {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.INCIDENTS.BASE);
            const incidents = data.content || [];

            const select = document.getElementById('incidentId');
            incidents.forEach(incident => {
                const option = document.createElement('option');
                option.value = incident.id;
                option.textContent = `#${incident.id} - ${incident.title}`;
                if (incident.id === selectedIncidentId) {
                    option.selected = true;
                }
                select.appendChild(option);
            });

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

        Object.keys(capaData).forEach(key => {
            if (capaData[key] === null || capaData[key] === '') {
                delete capaData[key];
            }
        });

        try {
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.showLoading(submitBtn);

            await ApiUtils.put(HSE_CONFIG.API.CAPAS.BY_ID(capaId), capaData);

            UIUtils.showSuccess('CAPA updated successfully!');

            setTimeout(() => {
                window.location.href = `capa-detail.html?id=${capaId}`;
            }, 1500);

        } catch (error) {
            console.error('Error updating CAPA:', error);
            UIUtils.showError(error.message || 'Failed to update CAPA');
            
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.hideLoading(submitBtn);
        }
    }

    function handleCancel() {
        if (capaId) {
            window.location.href = `capa-detail.html?id=${capaId}`;
        } else {
            window.location.href = 'corrective-actions.html';
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadCapaData();

        document.getElementById('capaForm').addEventListener('submit', handleSubmit);
        document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    });

})();
