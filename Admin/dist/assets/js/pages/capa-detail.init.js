/*
 * HSE Management System - CAPA Detail Page
 * Display full CAPA information
 */

(function() {
    'use strict';

    let capaId = null;
    let currentCapa = null;

    function getCapaIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadCapaDetails() {
        capaId = getCapaIdFromUrl();

        if (!capaId) {
            showError('No CAPA ID provided');
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('capaContent').style.display = 'none';
            document.getElementById('errorState').style.display = 'none';

            const capa = await ApiUtils.get(HSE_CONFIG.API.CAPAS.BY_ID(capaId));
            currentCapa = capa;

            populateCapaDetails(capa);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('capaContent').style.display = 'block';

        } catch (error) {
            console.error('Error loading CAPA:', error);
            showError(error.message || 'Failed to load CAPA details');
        }
    }

    function populateCapaDetails(capa) {
        document.getElementById('breadcrumbCapaId').textContent = `#${capa.id}`;

        // Basic Information
        document.getElementById('capaId').textContent = capa.id;
        document.getElementById('capaTitle').textContent = capa.title;
        document.getElementById('capaDescription').textContent = capa.description || 'No description provided';
        document.getElementById('capaRootCause').textContent = capa.rootCause || 'Not specified';
        document.getElementById('proposedAction').textContent = capa.proposedAction || 'Not specified';

        // Type badge
        document.getElementById('capaType').innerHTML = `
            <span class="badge bg-${capa.type === 'CORRECTIVE' ? 'warning' : 'info'} font-size-14">
                ${capa.type}
            </span>
        `;

        // Status badge
        document.getElementById('capaStatus').innerHTML = `
            <span class="badge bg-${UIUtils.getStatusColor(capa.status)} font-size-14">
                ${capa.status.replace('_', ' ')}
            </span>
        `;

        // Priority badge
        document.getElementById('capaPriority').innerHTML = `
            <span class="badge bg-${UIUtils.getSeverityColor(capa.priority)} font-size-14">
                ${capa.priority}
            </span>
        `;

        // Related Incident
        if (capa.incident) {
            document.getElementById('relatedIncident').innerHTML = `
                <a href="incident-detail.html?id=${capa.incident.id}">#${capa.incident.id} - ${UIUtils.truncate(capa.incident.title, 30)}</a>
            `;
        } else {
            document.getElementById('relatedIncident').textContent = 'None';
        }

        // Implementation Details
        document.getElementById('implementationPlan').textContent = capa.implementationPlan || 'Not yet defined';
        document.getElementById('verificationMethod').textContent = capa.verificationMethod || 'Not specified';
        document.getElementById('actualOutcome').textContent = capa.actualOutcome || 'Pending completion';
        
        document.getElementById('completionDate').textContent = capa.completionDate ? 
            UIUtils.formatDate(capa.completionDate, 'long') : 'Not completed';
        document.getElementById('verificationDate').textContent = capa.verificationDate ? 
            UIUtils.formatDate(capa.verificationDate, 'long') : 'Not verified';

        // Assignment
        if (capa.assignedTo) {
            document.getElementById('assignedToName').textContent = capa.assignedTo.fullName || 'Unknown';
            document.getElementById('assignedToName').classList.remove('text-muted');
        }
        
        document.getElementById('dueDate').textContent = UIUtils.formatDate(capa.dueDate, 'long');
        
        // Check if overdue
        const isOverdue = new Date(capa.dueDate) < new Date() && capa.status !== 'COMPLETED' && capa.status !== 'CLOSED';
        if (isOverdue) {
            document.getElementById('dueDate').innerHTML += ' <span class="badge bg-danger ms-2">OVERDUE</span>';
        }

        // Timeline
        document.getElementById('createdAt').textContent = UIUtils.formatDate(capa.createdAt, 'long');
        document.getElementById('updatedAt').textContent = UIUtils.formatDate(capa.updatedAt, 'long');
        document.getElementById('createdByName').textContent = capa.createdBy?.fullName || 'Unknown';

        // Progress
        const progress = calculateProgress(capa.status);
        document.getElementById('progressPercentage').textContent = `${progress}%`;
        document.getElementById('progressBar').style.width = `${progress}%`;
        
        // Update progress bar color based on status
        const progressBar = document.getElementById('progressBar');
        progressBar.className = 'progress-bar';
        if (progress === 100) {
            progressBar.classList.add('bg-success');
        } else if (progress >= 50) {
            progressBar.classList.add('bg-warning');
        } else {
            progressBar.classList.add('bg-info');
        }

        // Show verify button if status is COMPLETED
        if (capa.status === 'COMPLETED') {
            document.getElementById('verifyBtn').style.display = 'inline-block';
        }
    }

    function calculateProgress(status) {
        const progressMap = {
            'PENDING': 0,
            'IN_PROGRESS': 50,
            'COMPLETED': 75,
            'VERIFIED': 100,
            'CLOSED': 100
        };
        return progressMap[status] || 0;
    }

    function showError(message) {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('capaContent').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    function editCapa() {
        if (capaId) {
            window.location.href = `capa-edit.html?id=${capaId}`;
        }
    }

    async function deleteCapa() {
        if (!capaId) return;

        const confirmed = await UIUtils.confirm(
            'Delete CAPA',
            'Are you sure you want to delete this CAPA? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.CAPAS.BY_ID(capaId));
            UIUtils.showSuccess('CAPA deleted successfully');
            setTimeout(() => {
                window.location.href = 'corrective-actions.html';
            }, 1500);
        } catch (error) {
            console.error('Error deleting CAPA:', error);
            UIUtils.showError('Failed to delete CAPA');
        }
    }

    async function verifyCapa() {
        if (!capaId) return;

        try {
            const updateData = { status: 'VERIFIED', verificationDate: new Date().toISOString() };
            await ApiUtils.patch(HSE_CONFIG.API.CAPAS.BY_ID(capaId), updateData);
            
            UIUtils.showSuccess('CAPA verified successfully');
            setTimeout(() => {
                location.reload();
            }, 1500);
        } catch (error) {
            console.error('Error verifying CAPA:', error);
            UIUtils.showError('Failed to verify CAPA');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadCapaDetails();

        document.getElementById('editBtn').addEventListener('click', editCapa);
        document.getElementById('deleteBtn').addEventListener('click', deleteCapa);
        document.getElementById('verifyBtn').addEventListener('click', verifyCapa);
    });

})();
