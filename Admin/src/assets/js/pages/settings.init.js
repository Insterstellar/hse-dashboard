/*
 * HSE Management System - Settings Page
 */

(function() {
    'use strict';

    async function loadSettings() {
        try {
            // Load notification preferences from new backend API
            await loadNotificationPreferences();
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async function loadNotificationPreferences() {
        try {
            const response = await fetch(`${HSE_CONFIG.API.BASE_URL}/api/user-preferences/notifications`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const prefs = await response.json();
                populateNotificationSettings(prefs);
            } else if (response.status === 404) {
                // No preferences saved yet, use defaults (all checked)
                console.log('No saved preferences, using defaults');
            } else {
                console.error('Error loading notification preferences:', response.status);
            }
        } catch (error) {
            console.error('Error loading notification preferences:', error);
        }
    }

    function populateNotificationSettings(prefs) {
        // Map backend field names to UI field names
        if (document.getElementById('notifyIncidentAssign')) {
            document.getElementById('notifyIncidentAssign').checked = prefs.incident_assignment_enabled !== false;
        }
        if (document.getElementById('notifyIncidentStatus')) {
            document.getElementById('notifyIncidentStatus').checked = prefs.incident_status_change_enabled !== false;
        }
        if (document.getElementById('notifyCapaCreate')) {
            document.getElementById('notifyCapaCreate').checked = prefs.capa_assigned_enabled !== false;
        }
        if (document.getElementById('notifyCapaDue')) {
            document.getElementById('notifyCapaDue').checked = prefs.capa_due_date_enabled !== false;
        }
        if (document.getElementById('notifyCapaOverdue')) {
            document.getElementById('notifyCapaOverdue').checked = prefs.capa_overdue_enabled !== false;
        }
        if (document.getElementById('notifyInspectionSchedule')) {
            document.getElementById('notifyInspectionSchedule').checked = prefs.inspection_scheduled_enabled !== false;
        }
        if (document.getElementById('notifyInspectionComplete')) {
            document.getElementById('notifyInspectionComplete').checked = prefs.inspection_completed_enabled !== false;
        }
        if (document.getElementById('notifyTrainingExpiry')) {
            document.getElementById('notifyTrainingExpiry').checked = prefs.training_expiry_enabled !== false;
        }
    }

    async function handleGeneralSettings(event) {
        event.preventDefault();

        const settingsData = {
            systemName: document.getElementById('systemName').value.trim(),
            companyName: document.getElementById('companyName').value.trim(),
            timeZone: document.getElementById('timeZone').value,
            language: document.getElementById('language').value
        };

        try {
            UIUtils.showLoading('Saving settings...');
            await ApiUtils.put(HSE_CONFIG.API.SETTINGS.GENERAL, settingsData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('General settings saved successfully');
        } catch (error) {
            console.error('Error saving general settings:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to save general settings');
        }
    }

    async function handleEmailSettings(event) {
        event.preventDefault();

        const settingsData = {
            host: document.getElementById('emailHost').value.trim(),
            port: parseInt(document.getElementById('emailPort').value),
            encryption: document.getElementById('emailEncryption').value,
            username: document.getElementById('emailUsername').value.trim(),
            password: document.getElementById('emailPassword').value, // Only send if changed
            fromEmail: document.getElementById('emailFrom').value.trim()
        };

        try {
            UIUtils.showLoading('Saving email settings...');
            await ApiUtils.put(HSE_CONFIG.API.SETTINGS.EMAIL, settingsData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Email settings saved successfully');
        } catch (error) {
            console.error('Error saving email settings:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to save email settings');
        }
    }

    async function handleNotificationSettings(event) {
        event.preventDefault();

        // Map UI field names to backend API field names
        const settingsData = {
            incident_assignment_enabled: document.getElementById('notifyIncidentAssign').checked,
            incident_status_change_enabled: document.getElementById('notifyIncidentStatus').checked,
            capa_assigned_enabled: document.getElementById('notifyCapaCreate').checked,
            capa_due_date_enabled: document.getElementById('notifyCapaDue').checked,
            capa_overdue_enabled: document.getElementById('notifyCapaOverdue').checked,
            inspection_scheduled_enabled: document.getElementById('notifyInspectionSchedule').checked,
            inspection_completed_enabled: document.getElementById('notifyInspectionComplete').checked,
            training_expiry_enabled: document.getElementById('notifyTrainingExpiry').checked
        };

        try {
            const submitBtn = event.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            // Show loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';

            // Call new backend API endpoint
            const response = await fetch(`${HSE_CONFIG.API.BASE_URL}/api/user-preferences/notifications`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settingsData)
            });

            if (!response.ok) {
                throw new Error('Failed to save notification preferences');
            }

            const result = await response.json();
            
            // Show success message
            UIUtils.showSuccess('Notification preferences saved successfully');
            
            // Reset button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            
        } catch (error) {
            console.error('Error saving notification settings:', error);
            UIUtils.showError('Failed to save notification preferences: ' + error.message);
            
            // Reset button on error
            const submitBtn = event.target.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bx bx-save align-middle me-1"></i> Save Preferences';
        }
    }

    async function handleSecuritySettings(event) {
        event.preventDefault();

        const settingsData = {
            sessionTimeout: parseInt(document.getElementById('sessionTimeout').value),
            passwordMinLength: parseInt(document.getElementById('passwordMinLength').value),
            passwordComplexity: document.getElementById('requirePasswordComplexity').checked,
            twoFactor: document.getElementById('enableTwoFactor').checked
        };

        try {
            UIUtils.showLoading('Saving security settings...');
            await ApiUtils.put(HSE_CONFIG.API.SETTINGS.SECURITY, settingsData);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Security settings saved successfully');
        } catch (error) {
            console.error('Error saving security settings:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to save security settings');
        }
    }

    window.testEmail = async function() {
        try {
            UIUtils.showLoading('Sending test email...');
            await ApiUtils.post(HSE_CONFIG.API.SETTINGS.TEST_EMAIL);
            UIUtils.hideLoading();
            UIUtils.showSuccess('Test email sent successfully. Please check your inbox.');
        } catch (error) {
            console.error('Error sending test email:', error);
            UIUtils.hideLoading();
            UIUtils.showError('Failed to send test email');
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        loadSettings();

        // Add event listeners only if forms exist
        const generalForm = document.getElementById('generalSettingsForm');
        if (generalForm) {
            generalForm.addEventListener('submit', handleGeneralSettings);
        }

        const emailForm = document.getElementById('emailSettingsForm');
        if (emailForm) {
            emailForm.addEventListener('submit', handleEmailSettings);
        }

        const notificationForm = document.getElementById('notificationSettingsForm');
        if (notificationForm) {
            notificationForm.addEventListener('submit', handleNotificationSettings);
        }

        const securityForm = document.getElementById('securitySettingsForm');
        if (securityForm) {
            securityForm.addEventListener('submit', handleSecuritySettings);
        }
    });

})();
