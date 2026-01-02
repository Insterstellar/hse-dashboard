/**
 * Email Settings Page
 * Displays email configuration (read-only for non-admins, editable for admins)
 */

const API_BASE_URL = 'http://localhost:8081';

// Load settings on page load
document.addEventListener('DOMContentLoaded', () => {
    displayEmailSettings();
});

/**
 * Display email settings based on user role
 */
async function displayEmailSettings() {
    const userRole = localStorage.getItem('userRole');
    const token = getAuthToken();
    
    // Check if user is logged in
    if (!token) {
        document.getElementById('emailSettingsContainer').innerHTML = `
            <div class="alert alert-warning">
                <i class="bx bx-error-circle"></i> <strong>Authentication Required</strong>
                <p class="mb-2">You need to log in to view email settings.</p>
                <a href="auth-login.html" class="btn btn-sm btn-primary">
                    <i class="bx bx-log-in"></i> Go to Login
                </a>
            </div>
        `;
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/settings/email`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        // Handle different response statuses
        if (response.status === 404) {
            document.getElementById('emailSettingsContainer').innerHTML = `
                <div class="alert alert-warning">
                    <i class="bx bx-error-circle"></i> <strong>Email Settings Endpoint Not Implemented</strong>
                    <p class="mb-2 mt-2">The backend endpoint <code>GET /api/settings/email</code> is not available.</p>
                    <p class="mb-0"><strong>Required Backend Endpoints:</strong></p>
                    <ul class="mb-0">
                        <li><code>GET /api/settings/email</code> - Fetch email configuration</li>
                        <li><code>POST /api/settings/email</code> - Save email configuration</li>
                        <li><code>POST /api/settings/email/test</code> - Test email connection</li>
                    </ul>
                </div>
            `;
            return;
        }
        
        if (response.status === 401) {
            document.getElementById('emailSettingsContainer').innerHTML = `
                <div class="alert alert-warning">
                    <i class="bx bx-error-circle"></i> Your session has expired. Please log in again.
                    <br><a href="auth-login.html" class="btn btn-sm btn-primary mt-2">Go to Login</a>
                </div>
            `;
            return;
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Email settings API error:', response.status, errorText);
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
        
        const settings = await response.json();
        console.log('Email settings received:', settings);
        
        // Check if user is admin to show edit controls
        const isAdmin = userRole === 'ADMIN';
        
        // Display settings in UI
        displayEmailConfigInfo(settings, isAdmin);
        
    } catch (error) {
        console.error('Error loading email settings:', error);
        
        // Check if it's a network error (backend not running)
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            document.getElementById('emailSettingsContainer').innerHTML = `
                <div class="alert alert-danger">
                    <i class="bx bx-error-circle"></i> <strong>Backend API not available</strong>
                    <p class="mb-2">Cannot connect to backend server at <code>${API_BASE_URL}</code></p>
                    <p class="mb-0">Please ensure the backend server is running.</p>
                </div>
            `;
        } else {
            document.getElementById('emailSettingsContainer').innerHTML = `
                <div class="alert alert-danger">
                    <i class="bx bx-error-circle"></i> <strong>Failed to load email configuration</strong>
                    <p class="mb-0"><small>${error.message}</small></p>
                </div>
            `;
        }
    }
}

/**
 * Display demo email settings when backend is not available
 */
function displayDemoEmailSettings(isAdmin) {
    const demoSettings = {
        smtp_host: 'smtp.gmail.com',
        smtp_port: 587,
        smtp_username: 'demo@company.com',
        smtp_encryption: 'TLS',
        from_email: 'noreply@hseapp.com',
        admin_email: 'admin@hseapp.com',
        is_configured: true,
        last_updated: '2025-12-12T10:30:00'
    };
    
    displayEmailConfigInfo(demoSettings, isAdmin);
    
    // Add demo notice at the top
    const container = document.getElementById('emailSettingsContainer');
    const demoNotice = document.createElement('div');
    demoNotice.className = 'alert alert-info mb-3';
    demoNotice.innerHTML = `
        <i class="bx bx-info-circle"></i> <strong>Demo Mode</strong> - 
        This is sample data. Connect to backend API at <code>${API_BASE_URL}</code> for real data.
    `;
    container.insertBefore(demoNotice, container.firstChild);
}

/**
 * Display email configuration information
 */
function displayEmailConfigInfo(settings, isEditable) {
    const container = document.getElementById('emailSettingsContainer');
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <h4 class="mb-0">
                    <i class="bx bx-envelope"></i> Email Configuration
                </h4>
                ${isEditable ? `
                    <button class="btn btn-primary" onclick="editEmailSettings()">
                        <i class="bx bx-edit"></i> Edit Settings
                    </button>
                ` : `
                    <span class="badge bg-info">
                        <i class="bx bx-show"></i> View Only
                    </span>
                `}
            </div>
            <div class="card-body">
                <div class="email-config-status mb-4">
                    ${settings.is_configured ? `
                        <div class="alert alert-success">
                            <i class="bx bx-check-circle"></i> Email is configured and active
                        </div>
                    ` : `
                        <div class="alert alert-warning">
                            <i class="bx bx-error-circle"></i> Email not configured
                            ${isEditable ? ' - Click Edit to configure' : ' - Contact admin to configure'}
                        </div>
                    `}
                </div>
                
                <div class="row g-4">
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-server"></i> SMTP Host</label>
                            <div class="setting-value">${settings.smtp_host || 'Not configured'}</div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-network-chart"></i> SMTP Port</label>
                            <div class="setting-value">${settings.smtp_port || 'Not configured'}</div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-user"></i> Username</label>
                            <div class="setting-value">${settings.smtp_username || 'Not configured'}</div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-lock"></i> Password</label>
                            <div class="setting-value">
                                ${settings.is_configured ? '••••••••••••' : 'Not configured'}
                            </div>
                            <small class="text-muted">Password hidden for security</small>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-shield"></i> Encryption</label>
                            <div class="setting-value">
                                <span class="badge bg-${settings.smtp_encryption === 'TLS' ? 'success' : 'info'}">
                                    ${settings.smtp_encryption || 'Not configured'}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-envelope"></i> From Email</label>
                            <div class="setting-value">${settings.from_email || 'Not configured'}</div>
                            <small class="text-muted">Sender address in emails</small>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="setting-item">
                            <label><i class="bx bx-shield-alt-2"></i> Admin Email</label>
                            <div class="setting-value">${settings.admin_email || 'Not configured'}</div>
                            <small class="text-muted">Receives critical alerts</small>
                        </div>
                    </div>
                    
                    ${settings.last_updated ? `
                        <div class="col-md-6">
                            <div class="setting-item">
                                <label><i class="bx bx-time"></i> Last Updated</label>
                                <div class="setting-value">${formatDateTime(settings.last_updated)}</div>
                            </div>
                        </div>
                    ` : ''}
                </div>
                
                ${isEditable && settings.is_configured ? `
                    <div class="mt-4">
                        <button class="btn btn-secondary" onclick="testEmailConnection()">
                            <i class="bx bx-test-tube"></i> Test Connection
                        </button>
                    </div>
                ` : ''}
                
                ${!isEditable && settings.is_configured ? `
                    <div class="alert alert-info mt-4">
                        <i class="bx bx-info-circle"></i> 
                        <strong>Note:</strong> You can view the current email configuration. 
                        Only administrators can modify these settings. 
                        Contact your system administrator if changes are needed.
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

/**
 * Open edit modal and load current settings
 */
function editEmailSettings() {
    // Load current settings into form
    loadEmailSettingsForEdit();
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('editEmailModal'));
    modal.show();
}

/**
 * Load email settings into edit form
 */
async function loadEmailSettingsForEdit() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/settings/email`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        const settings = await response.json();
        
        // Populate form
        document.getElementById('smtp_host').value = settings.smtp_host || '';
        document.getElementById('smtp_port').value = settings.smtp_port || 587;
        document.getElementById('smtp_username').value = settings.smtp_username || '';
        document.getElementById('smtp_encryption').value = settings.smtp_encryption || 'TLS';
        document.getElementById('from_email').value = settings.from_email || 'noreply@hseapp.com';
        document.getElementById('admin_email').value = settings.admin_email || 'admin@hseapp.com';
        // Password is left blank intentionally
    } catch (error) {
        console.error('Error loading settings for edit:', error);
        showToast('Failed to load settings', 'error');
    }
}

/**
 * Save email settings (Admin only)
 */
async function saveEmailSettings() {
    const form = document.getElementById('emailSettingsForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const settings = {
        smtp_host: document.getElementById('smtp_host').value,
        smtp_port: parseInt(document.getElementById('smtp_port').value),
        smtp_username: document.getElementById('smtp_username').value,
        smtp_password: document.getElementById('smtp_password').value || null,
        smtp_encryption: document.getElementById('smtp_encryption').value,
        from_email: document.getElementById('from_email').value,
        admin_email: document.getElementById('admin_email').value
    };
    
    try {
        console.log('Saving email settings:', { ...settings, smtp_password: '***' });
        
        const response = await fetch(`${API_BASE_URL}/api/settings/email`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(settings)
        });
        
        console.log('Save settings response status:', response.status);
        
        if (response.ok) {
            const result = await response.json();
            console.log('Settings saved successfully:', result);
            showToast('✅ Email settings saved successfully!', 'success');
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('editEmailModal')).hide();
            
            // Reload settings display
            displayEmailSettings();
        } else {
            const errorText = await response.text();
            console.error('Failed to save settings:', response.status, errorText);
            
            let errorMessage = 'Failed to save settings';
            try {
                const errorObj = JSON.parse(errorText);
                errorMessage = errorObj.message || errorObj.error || 'Unknown error';
            } catch (e) {
                errorMessage = errorText || 'Unknown error';
            }
            
            if (response.status === 500) {
                showToast('❌ Backend error: ' + errorMessage + '\n\nCheck backend logs for details.', 'error');
            } else {
                showToast('❌ ' + errorMessage, 'error');
            }
        }
    } catch (error) {
        console.error('Error saving settings:', error);
        if (error.message.includes('Failed to fetch')) {
            showToast('❌ Cannot reach backend. Is it running on port 8081?', 'error');
        } else {
            showToast('❌ Failed to save settings: ' + error.message, 'error');
        }
    }
}

/**
 * Test email connection (Admin only)
 * Tests the currently saved settings on the backend
 */
async function testEmailConnection() {
    const btn = event.target;
    const originalHTML = btn.innerHTML;
    
    // Show loading state on button
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Testing...';
    
    try {
        console.log('Testing email connection to:', `${API_BASE_URL}/api/settings/email/test`);
        
        // Add timeout to prevent hanging forever
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
        
        // Test the currently saved settings (backend will use stored config)
        const response = await fetch(`${API_BASE_URL}/api/settings/email/test`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            },
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        console.log('Test email response status:', response.status);
        
        if (response.ok) {
            const result = await response.json();
            console.log('Test email result:', result);
            btn.innerHTML = '<i class="bx bx-check-circle"></i> Success!';
            btn.classList.remove('btn-secondary');
            btn.classList.add('btn-success');
            
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.classList.remove('btn-success');
                btn.classList.add('btn-secondary');
                btn.disabled = false;
            }, 5000);
        } else {
            const errorText = await response.text();
            console.error('Test email failed:', response.status, errorText);
            
            let errorMessage = 'Unknown error';
            try {
                const errorObj = JSON.parse(errorText);
                errorMessage = errorObj.message || errorObj.error || 'Connection test failed';
            } catch (e) {
                errorMessage = errorText || 'Connection test failed';
            }
            
            if (response.status === 400 && errorMessage.includes('No settings')) {
                btn.innerHTML = '<i class="bx bx-info-circle"></i> Not Configured';
                btn.classList.remove('btn-secondary');
                btn.classList.add('btn-warning');
                
                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.classList.remove('btn-warning');
                    btn.classList.add('btn-secondary');
                    btn.disabled = false;
                }, 5000);
            } else {
                btn.innerHTML = '<i class="bx bx-x-circle"></i> Failed';
                btn.classList.remove('btn-secondary');
                btn.classList.add('btn-danger');
                
                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.classList.remove('btn-danger');
                    btn.classList.add('btn-secondary');
                    btn.disabled = false;
                }, 5000);
            }
        }
    } catch (error) {
        console.error('Error testing connection:', error);
        
        if (error.name === 'AbortError') {
            btn.innerHTML = '<i class="bx bx-time"></i> Timeout';
        } else if (error.message.includes('Failed to fetch')) {
            btn.innerHTML = '<i class="bx bx-error"></i> Backend Down';
        } else {
            btn.innerHTML = '<i class="bx bx-x-circle"></i> Error';
        }
        
        btn.classList.remove('btn-secondary');
        btn.classList.add('btn-danger');
        
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.classList.remove('btn-danger');
            btn.classList.add('btn-secondary');
            btn.disabled = false;
        }, 5000);
    }
}

/**
 * Get authentication token
 */
function getAuthToken() {
    return localStorage.getItem('jwtToken');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    // Using SweetAlert2 toast
    const iconType = type === 'success' ? 'success' : type === 'error' ? 'error' : 'info';
    
    Swal.fire({
        icon: iconType,
        title: type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info',
        text: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
    });
}

/**
 * Format date/time
 */
function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
