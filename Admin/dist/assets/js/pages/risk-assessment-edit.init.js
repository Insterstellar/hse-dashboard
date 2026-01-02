/*
 * HSE Management System - Risk Assessment Edit Page
 */

(function() {
    'use strict';

    let assessmentId = null;
    let users = [];

    function getIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    function calculateRiskScore(likelihood, severity) {
        if (!likelihood || !severity) return 0;
        return parseInt(likelihood) * parseInt(severity);
    }

    function getRiskLevel(score) {
        if (score >= 20) return { level: 'CRITICAL', color: 'danger', text: 'Critical' };
        if (score >= 15) return { level: 'HIGH', color: 'danger', text: 'High' };
        if (score >= 10) return { level: 'MEDIUM', color: 'warning', text: 'Medium' };
        if (score >= 5) return { level: 'LOW', color: 'success', text: 'Low' };
        return { level: 'LOW', color: 'success', text: 'Low' };
    }

    function updateRiskCalculation() {
        const likelihood = document.getElementById('likelihood').value;
        const severity = document.getElementById('severity').value;
        const score = calculateRiskScore(likelihood, severity);
        const risk = getRiskLevel(score);

        document.getElementById('riskScore').value = score || '';
        const badge = document.getElementById('riskLevelBadge');
        if (score > 0) {
            badge.innerHTML = `<span class="badge bg-${risk.color}">${risk.text}</span>`;
        } else {
            badge.innerHTML = '';
        }
    }

    function updateResidualRiskCalculation() {
        const likelihood = document.getElementById('residualLikelihood').value;
        const severity = document.getElementById('residualSeverity').value;
        const score = calculateRiskScore(likelihood, severity);
        const risk = getRiskLevel(score);

        document.getElementById('residualRiskScore').value = score || '';
        const badge = document.getElementById('residualRiskLevelBadge');
        if (score > 0) {
            badge.innerHTML = `<span class="badge bg-${risk.color}">${risk.text}</span>`;
        } else {
            badge.innerHTML = '';
        }
    }

    async function loadUsers() {
        try {
            users = await ApiUtils.get(HSE_CONFIG.API.USERS.LIST);
            const assessorSelect = document.getElementById('assessorId');
            
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.fullName} - ${user.role}`;
                assessorSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading users:', error);
            UIUtils.showError('Failed to load users');
        }
    }

    function convertToLocalDateTime(isoString) {
        if (!isoString) return '';
        const date = new Date(isoString);
        const offset = date.getTimezoneOffset() * 60000;
        const localDate = new Date(date.getTime() - offset);
        return localDate.toISOString().slice(0, 16);
    }

    async function loadAssessment() {
        assessmentId = getIdFromUrl();

        if (!assessmentId) {
            UIUtils.showError('No assessment ID provided');
            setTimeout(() => window.location.href = 'risk-assessments.html', 2000);
            return;
        }

        try {
            document.getElementById('loadingState').style.display = 'block';
            document.getElementById('content').style.display = 'none';

            await loadUsers();
            const assessment = await ApiUtils.get(HSE_CONFIG.API.RISK_ASSESSMENTS.BY_ID(assessmentId));

            populateForm(assessment);

            document.getElementById('loadingState').style.display = 'none';
            document.getElementById('content').style.display = 'block';

        } catch (error) {
            console.error('Error loading assessment:', error);
            UIUtils.showError('Failed to load assessment');
            setTimeout(() => window.location.href = 'risk-assessments.html', 2000);
        }
    }

    function populateForm(assessment) {
        document.getElementById('title').value = assessment.title;
        document.getElementById('description').value = assessment.description;
        document.getElementById('category').value = assessment.category;
        document.getElementById('assessmentDate').value = convertToLocalDateTime(assessment.assessmentDate);
        document.getElementById('hazardDescription').value = assessment.hazardDescription || '';
        document.getElementById('existingControls').value = assessment.existingControls || '';

        document.getElementById('likelihood').value = assessment.likelihood || '';
        document.getElementById('severity').value = assessment.severity || '';
        updateRiskCalculation();

        document.getElementById('recommendedControls').value = assessment.recommendedControls;
        
        document.getElementById('residualLikelihood').value = assessment.residualLikelihood || '';
        document.getElementById('residualSeverity').value = assessment.residualSeverity || '';
        updateResidualRiskCalculation();

        if (assessment.assessor) {
            document.getElementById('assessorId').value = assessment.assessor.id;
        }
        
        if (assessment.nextReviewDate) {
            document.getElementById('nextReviewDate').value = convertToLocalDateTime(assessment.nextReviewDate);
        }

        document.getElementById('status').value = assessment.status;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = document.getElementById('assessmentForm');
        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const formData = {
            title: document.getElementById('title').value.trim(),
            description: document.getElementById('description').value.trim(),
            category: document.getElementById('category').value,
            hazardDescription: document.getElementById('hazardDescription').value.trim(),
            existingControls: document.getElementById('existingControls').value.trim() || null,
            likelihood: parseInt(document.getElementById('likelihood').value),
            severity: parseInt(document.getElementById('severity').value),
            riskScore: calculateRiskScore(
                document.getElementById('likelihood').value,
                document.getElementById('severity').value
            ),
            riskLevel: getRiskLevel(
                calculateRiskScore(
                    document.getElementById('likelihood').value,
                    document.getElementById('severity').value
                )
            ).level,
            recommendedControls: document.getElementById('recommendedControls').value.trim(),
            residualLikelihood: parseInt(document.getElementById('residualLikelihood').value),
            residualSeverity: parseInt(document.getElementById('residualSeverity').value),
            residualRiskScore: calculateRiskScore(
                document.getElementById('residualLikelihood').value,
                document.getElementById('residualSeverity').value
            ),
            assessorId: parseInt(document.getElementById('assessorId').value),
            assessmentDate: new Date(document.getElementById('assessmentDate').value).toISOString(),
            nextReviewDate: document.getElementById('nextReviewDate').value 
                ? new Date(document.getElementById('nextReviewDate').value).toISOString() 
                : null,
            status: document.getElementById('status').value
        };

        try {
            UIUtils.showLoading('Updating risk assessment...');
            await ApiUtils.put(HSE_CONFIG.API.RISK_ASSESSMENTS.BY_ID(assessmentId), formData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Risk assessment updated successfully');
            
            setTimeout(() => {
                window.location.href = `risk-assessment-detail.html?id=${assessmentId}`;
            }, 1500);

        } catch (error) {
            console.error('Error updating assessment:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to update assessment');
        }
    }

    function handleCancel() {
        if (assessmentId) {
            window.location.href = `risk-assessment-detail.html?id=${assessmentId}`;
        } else {
            window.location.href = 'risk-assessments.html';
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadAssessment();

        // Risk calculation listeners
        document.getElementById('likelihood').addEventListener('change', updateRiskCalculation);
        document.getElementById('severity').addEventListener('change', updateRiskCalculation);
        document.getElementById('residualLikelihood').addEventListener('change', updateResidualRiskCalculation);
        document.getElementById('residualSeverity').addEventListener('change', updateResidualRiskCalculation);

        // Form submission
        document.getElementById('assessmentForm').addEventListener('submit', handleSubmit);
        document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    });

})();
