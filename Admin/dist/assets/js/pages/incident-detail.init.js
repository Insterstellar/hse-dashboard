/*
 * HSE Management System - Incident Detail Page
 * Display full incident information and related data
 */

(function() {
    'use strict';

    let incidentId = null;
    let currentIncident = null;

    // Get incident ID from URL
    function getIncidentIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    // Load incident details
    async function loadIncidentDetails() {
        incidentId = getIncidentIdFromUrl();

        if (!incidentId) {
            showError('No incident ID provided');
            return;
        }

        try {
            // Show loading state
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('incidentContent').style.display = 'none';
            document.getElementById('errorState').style.display = 'none';

            // Fetch incident data
            const incident = await ApiUtils.get(HSE_CONFIG.API.INCIDENTS.BY_ID(incidentId));
            currentIncident = incident;

            // Populate the page
            populateIncidentDetails(incident);

            // Load related CAPAs
            loadRelatedCapas(incidentId);

            // Show content
            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('incidentContent').style.display = 'block';

        } catch (error) {
            console.error('Error loading incident:', error);
            showError(error.message || 'Failed to load incident details');
        }
    }

    // Populate incident details
    function populateIncidentDetails(incident) {
        // Update breadcrumb
        document.getElementById('breadcrumbIncidentId').textContent = `#${incident.id}`;

        // Basic Information
        document.getElementById('incidentId').textContent = incident.id;
        document.getElementById('incidentTitle').textContent = incident.title;
        document.getElementById('incidentDescription').textContent = incident.description || 'No description provided';
        document.getElementById('incidentLocation').textContent = incident.location || 'Not specified';
        document.getElementById('incidentReportedAt').textContent = UIUtils.formatDate(incident.reportedAt, 'long');

        // Status, Type, Severity badges
        document.getElementById('incidentStatus').innerHTML = `
            <span class="badge bg-${UIUtils.getStatusColor(incident.status)} font-size-14">
                ${incident.status.replace('_', ' ')}
            </span>
        `;
        
        document.getElementById('incidentType').innerHTML = `
            <span class="badge bg-${UIUtils.getTypeColor(incident.type)} font-size-14">
                ${incident.type.replace('_', ' ')}
            </span>
        `;
        
        document.getElementById('incidentSeverity').innerHTML = `
            <span class="badge bg-${UIUtils.getSeverityColor(incident.severity)} font-size-14">
                ${incident.severity}
            </span>
        `;

        // Investigation Details
        document.getElementById('incidentRootCause').textContent = incident.rootCause || 'Not yet determined';
        document.getElementById('incidentImmediateAction').textContent = incident.immediateAction || 'None recorded';
        document.getElementById('investigationStarted').textContent = incident.investigationStartedAt ? 
            UIUtils.formatDate(incident.investigationStartedAt, 'long') : 'Not started';
        document.getElementById('investigationCompleted').textContent = incident.investigationCompletedAt ? 
            UIUtils.formatDate(incident.investigationCompletedAt, 'long') : 'Not completed';

        // Reporter Information
        if (incident.reportedBy) {
            document.getElementById('reportedByName').textContent = incident.reportedBy.fullName || 'Unknown';
            document.getElementById('reportedByEmail').textContent = incident.reportedBy.email || 'N/A';
            document.getElementById('reportedByContact').textContent = incident.reportedBy.contact || 'N/A';
        }

        // Assigned To
        if (incident.assignedTo) {
            document.getElementById('assignedToName').textContent = incident.assignedTo.fullName || 'Unknown';
            document.getElementById('assignedToName').classList.remove('text-muted');
        }

        // Timeline
        document.getElementById('createdAt').textContent = UIUtils.formatDate(incident.createdAt, 'long');
        document.getElementById('updatedAt').textContent = UIUtils.formatDate(incident.updatedAt, 'long');
    }

    // Load related CAPAs
    async function loadRelatedCapas(incidentId) {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.CAPAS.BASE, { incidentId: incidentId });
            const capas = data.content || [];

            if (capas.length === 0) {
                return;
            }

            const container = document.getElementById('relatedCapasContainer');
            container.innerHTML = `
                <div class="table-responsive">
                    <table class="table table-bordered table-hover mb-0">
                        <thead>
                            <tr>
                                <th>CAPA ID</th>
                                <th>Title</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${capas.map(capa => `
                                <tr>
                                    <td><a href="capa-detail.html?id=${capa.id}">${capa.id}</a></td>
                                    <td>${UIUtils.truncate(capa.title, 40)}</td>
                                    <td><span class="badge bg-${UIUtils.getTypeColor(capa.type)}">${capa.type}</span></td>
                                    <td><span class="badge bg-${UIUtils.getStatusColor(capa.status)}">${capa.status}</span></td>
                                    <td>${UIUtils.formatDate(capa.dueDate)}</td>
                                    <td>
                                        <a href="capa-detail.html?id=${capa.id}" class="btn btn-sm btn-primary">
                                            <i class="bx bx-show"></i>
                                        </a>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;

        } catch (error) {
            console.error('Error loading related CAPAs:', error);
        }
    }

    // Show error state
    function showError(message) {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('incidentContent').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    // Edit incident
    function editIncident() {
        if (incidentId) {
            window.location.href = `incident-edit.html?id=${incidentId}`;
        }
    }

    // Delete incident
    async function deleteIncident() {
        if (!incidentId) return;

        const confirmed = await UIUtils.confirm(
            'Delete Incident',
            'Are you sure you want to delete this incident? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.INCIDENTS.BY_ID(incidentId));
            UIUtils.showSuccess('Incident deleted successfully');
            setTimeout(() => {
                window.location.href = 'incidents.html';
            }, 1500);
        } catch (error) {
            console.error('Error deleting incident:', error);
            UIUtils.showError('Failed to delete incident');
        }
    }

    // Create CAPA for this incident
    function createCapa() {
        if (incidentId) {
            window.location.href = `capa-create.html?incidentId=${incidentId}`;
        }
    }

    // Initialize page
    document.addEventListener('DOMContentLoaded', function() {
        // Load incident details
        loadIncidentDetails();

        // Setup button handlers
        document.getElementById('editBtn').addEventListener('click', editIncident);
        document.getElementById('deleteBtn').addEventListener('click', deleteIncident);
        document.getElementById('createCapaBtn').addEventListener('click', createCapa);
    });

})();
