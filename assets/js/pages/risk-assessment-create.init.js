/*
 * HSE Management System - Risk Assessment Create Page
 */

(function() {
    'use strict';

    let users = [];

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

    function setDefaultDates() {
        const now = new Date();
        document.getElementById('assessmentDate').value = now.toISOString().slice(0, 16);
        
        // Default next review to 3 months from now
        const nextReview = new Date();
        nextReview.setMonth(nextReview.getMonth() + 3);
        document.getElementById('nextReviewDate').value = nextReview.toISOString().slice(0, 16);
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
            UIUtils.showLoading('Creating risk assessment...');
            const response = await ApiUtils.post(HSE_CONFIG.API.RISK_ASSESSMENTS.LIST, formData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Risk assessment created successfully');
            
            setTimeout(() => {
                window.location.href = `risk-assessment-detail.html?id=${response.id}`;
            }, 1500);

        } catch (error) {
            console.error('Error creating assessment:', error);
            UIUtils.hideLoading();
            UIUtils.showError(error.message || 'Failed to create assessment');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        setDefaultDates();
        loadUsers();

        // Risk calculation listeners
        document.getElementById('likelihood').addEventListener('change', updateRiskCalculation);
        document.getElementById('severity').addEventListener('change', updateRiskCalculation);
        document.getElementById('residualLikelihood').addEventListener('change', updateResidualRiskCalculation);
        document.getElementById('residualSeverity').addEventListener('change', updateResidualRiskCalculation);

        // Form submission
        document.getElementById('assessmentForm').addEventListener('submit', handleSubmit);
    });

})();
