/*
 * HSE Management System - Risk Assessment Detail Page
 */

(function() {
    'use strict';

    let assessmentId = null;

    function getIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async function loadDetails() {
        assessmentId = getIdFromUrl();

        if (!assessmentId) {
            showError('No assessment ID provided');
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('content').style.display = 'none';
            document.getElementById('errorState').style.display = 'none';

            const assessment = await ApiUtils.get(HSE_CONFIG.API.RISK_ASSESSMENTS.BY_ID(assessmentId));

            populateDetails(assessment);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('content').style.display = 'block';

        } catch (error) {
            console.error('Error loading assessment:', error);
            showError(error.message || 'Failed to load assessment');
        }
    }

    function populateDetails(assessment) {
        document.getElementById('breadcrumbId').textContent = `#${assessment.id}`;
        document.getElementById('assessmentId').textContent = assessment.id;
        document.getElementById('title').textContent = assessment.title;
        document.getElementById('description').textContent = assessment.description || 'No description';
        document.getElementById('hazardDescription').textContent = assessment.hazardDescription || 'Not specified';

        // Status
        document.getElementById('status').innerHTML = `
            <span class="badge bg-${UIUtils.getStatusColor(assessment.status)} font-size-14">
                ${assessment.status.replace('_', ' ')}
            </span>
        `;

        // Category
        const categoryColors = { 'SAFETY': 'danger', 'ENVIRONMENTAL': 'success', 'HEALTH': 'info', 'OPERATIONAL': 'primary' };
        document.getElementById('category').innerHTML = `
            <span class="badge bg-${categoryColors[assessment.category] || 'secondary'} font-size-14">
                ${assessment.category}
            </span>
        `;

        // Risk Level
        document.getElementById('riskLevel').innerHTML = `
            <span class="badge bg-${UIUtils.getSeverityColor(assessment.riskLevel)} font-size-14">
                ${assessment.riskLevel}
            </span>
        `;

        // Risk Matrix
        document.getElementById('likelihood').textContent = assessment.likelihood || 'N/A';
        document.getElementById('severity').textContent = assessment.severity || 'N/A';
        document.getElementById('riskScore').textContent = assessment.riskScore || 'N/A';

        document.getElementById('existingControls').textContent = assessment.existingControls || 'None specified';
        document.getElementById('recommendedControls').textContent = assessment.recommendedControls || 'None specified';

        document.getElementById('residualLikelihood').textContent = assessment.residualLikelihood || 'N/A';
        document.getElementById('residualSeverity').textContent = assessment.residualSeverity || 'N/A';
        document.getElementById('residualRiskScore').textContent = assessment.residualRiskScore || 'N/A';

        // Assessor
        if (assessment.assessor) {
            document.getElementById('assessorName').textContent = assessment.assessor.fullName;
            document.getElementById('assessorName').classList.remove('text-muted');
        }

        // Dates
        document.getElementById('assessmentDate').textContent = UIUtils.formatDate(assessment.assessmentDate, 'long');
        document.getElementById('reviewDate').textContent = assessment.reviewDate ? UIUtils.formatDate(assessment.reviewDate, 'long') : 'Not reviewed';
        document.getElementById('nextReviewDate').textContent = assessment.nextReviewDate ? UIUtils.formatDate(assessment.nextReviewDate, 'long') : 'Not scheduled';

        document.getElementById('createdAt').textContent = UIUtils.formatDate(assessment.createdAt, 'long');
        document.getElementById('updatedAt').textContent = UIUtils.formatDate(assessment.updatedAt, 'long');

        // Show approve button if pending review
        if (assessment.status === 'PENDING_REVIEW') {
            document.getElementById('approveBtn').style.display = 'inline-block';
        }
    }

    function showError(message) {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('content').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    function editAssessment() {
        if (assessmentId) {
            window.location.href = `risk-assessment-edit.html?id=${assessmentId}`;
        }
    }

    async function deleteAssessment() {
        if (!assessmentId) return;

        const confirmed = await UIUtils.confirm(
            'Delete Assessment',
            'Are you sure you want to delete this risk assessment?'
        );

        if (!confirmed) return;

        try {
            await ApiUtils.delete(HSE_CONFIG.API.RISK_ASSESSMENTS.BY_ID(assessmentId));
            UIUtils.showSuccess('Assessment deleted successfully');
            setTimeout(() => {
                window.location.href = 'risk-assessments.html';
            }, 1500);
        } catch (error) {
            console.error('Error deleting assessment:', error);
            UIUtils.showError('Failed to delete assessment');
        }
    }

    async function approveAssessment() {
        if (!assessmentId) return;

        try {
            await ApiUtils.patch(HSE_CONFIG.API.RISK_ASSESSMENTS.BY_ID(assessmentId), { 
                status: 'APPROVED',
                reviewDate: new Date().toISOString()
            });
            UIUtils.showSuccess('Assessment approved successfully');
            setTimeout(() => location.reload(), 1500);
        } catch (error) {
            console.error('Error approving assessment:', error);
            UIUtils.showError('Failed to approve assessment');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadDetails();

        document.getElementById('editBtn').addEventListener('click', editAssessment);
        document.getElementById('deleteBtn').addEventListener('click', deleteAssessment);
        document.getElementById('approveBtn').addEventListener('click', approveAssessment);
    });

})();
