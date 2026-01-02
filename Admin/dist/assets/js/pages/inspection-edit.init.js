/*
 * HSE Management System - Inspection Edit Page
 * Handle inspection editing
 */

(function() {
    'use strict';

    let inspectionId = null;

    function getInspectionIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadInspectionData() {
        inspectionId = getInspectionIdFromUrl();

        if (!inspectionId) {
            UIUtils.showError('No inspection ID provided');
            setTimeout(() => {
                window.location.href = 'inspections.html';
            }, 2000);
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('formContent').style.display = 'none';

            const inspection = await ApiUtils.get(HSE_CONFIG.API.INSPECTIONS.BY_ID(inspectionId));

            document.getElementById('breadcrumbInspectionId').textContent = `#${inspection.id}`;

            populateForm(inspection);

            await loadInspectors(inspection.inspector?.id);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('formContent').style.display = 'block';

        } catch (error) {
            console.error('Error loading inspection:', error);
            UIUtils.showError('Failed to load inspection data');
            setTimeout(() => {
                window.location.href = 'inspections.html';
            }, 2000);
        }
    }

    function populateForm(inspection) {
        document.getElementById('title').value = inspection.title || '';
        document.getElementById('description').value = inspection.description || '';
        document.getElementById('type').value = inspection.type || '';
        document.getElementById('status').value = inspection.status || '';
        document.getElementById('result').value = inspection.result || '';
        document.getElementById('location').value = inspection.location || '';
        document.getElementById('area').value = inspection.area || '';
        document.getElementById('findings').value = inspection.findings || '';
        document.getElementById('observations').value = inspection.observations || '';
        document.getElementById('recommendations').value = inspection.recommendations || '';
        document.getElementById('score').value = inspection.score ?? '';
        document.getElementById('passedChecks').value = inspection.passedChecks ?? '';
        document.getElementById('totalChecks').value = inspection.totalChecks ?? '';
        
        if (inspection.scheduledDate) {
            document.getElementById('scheduledDate').value = formatDateTimeLocal(inspection.scheduledDate);
        }
        
        if (inspection.completedDate) {
            document.getElementById('completedDate').value = formatDateTimeLocal(inspection.completedDate);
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

    async function loadInspectors(selectedInspectorId = null) {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.USERS.BASE);
            const users = data.content || [];

            const select = document.getElementById('inspectorId');
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.fullName} (${user.email})`;
                if (user.id === selectedInspectorId) {
                    option.selected = true;
                }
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

        Object.keys(inspectionData).forEach(key => {
            if (inspectionData[key] === null || inspectionData[key] === '') {
                delete inspectionData[key];
            }
        });

        try {
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.showLoading(submitBtn);

            await ApiUtils.put(HSE_CONFIG.API.INSPECTIONS.BY_ID(inspectionId), inspectionData);

            UIUtils.showSuccess('Inspection updated successfully!');

            setTimeout(() => {
                window.location.href = `inspection-detail.html?id=${inspectionId}`;
            }, 1500);

        } catch (error) {
            console.error('Error updating inspection:', error);
            UIUtils.showError(error.message || 'Failed to update inspection');
            
            const submitBtn = document.getElementById('submitBtn');
            UIUtils.hideLoading(submitBtn);
        }
    }

    function handleCancel() {
        if (inspectionId) {
            window.location.href = `inspection-detail.html?id=${inspectionId}`;
        } else {
            window.location.href = 'inspections.html';
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadInspectionData();

        document.getElementById('inspectionForm').addEventListener('submit', handleSubmit);
        document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    });

})();
