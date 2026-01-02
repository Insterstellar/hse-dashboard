/**
 * Training Records Page
 * Manages employee training records and expiry tracking
 */

const API_BASE_URL = HSE_CONFIG.API.BASE_URL;
let trainingTable;
let trainingTypes = [];
let employees = [];

document.addEventListener('DOMContentLoaded', function() {
    initPage();
});

async function initPage() {
    await Promise.all([
        loadTrainingStats(),
        loadTrainingTypes(),
        loadEmployees()
    ]);
    
    initDataTable();
    initEventListeners();
}

/**
 * Load training statistics
 */
async function loadTrainingStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/training/records`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            
            // Calculate stats
            let activeCount = 0;
            let expiringSoonCount = 0;
            let expiredCount = 0;
            
            data.content.forEach(record => {
                if (record.status === 'ACTIVE') activeCount++;
                else if (record.status === 'EXPIRING_SOON') expiringSoonCount++;
                else if (record.status === 'EXPIRED') expiredCount++;
            });
            
            document.getElementById('activeCount').textContent = activeCount;
            document.getElementById('expiringSoonCount').textContent = expiringSoonCount;
            document.getElementById('expiredCount').textContent = expiredCount;
            document.getElementById('totalCount').textContent = data.totalElements || 0;
        }
    } catch (error) {
        console.error('Error loading training stats:', error);
    }
}

/**
 * Load training types for filter and form
 */
async function loadTrainingTypes() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/training/types`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });

        if (response.ok) {
            trainingTypes = await response.json();
            
            // Populate filter dropdown
            const filterSelect = document.getElementById('filterTrainingType');
            trainingTypes.forEach(type => {
                const option = document.createElement('option');
                option.value = type.id;
                option.textContent = `${type.name} (${type.validity_period_months} months)`;
                filterSelect.appendChild(option);
            });
            
            // Populate form dropdown
            const formSelect = document.getElementById('trainingTypeSelect');
            trainingTypes.forEach(type => {
                const option = document.createElement('option');
                option.value = type.id;
                option.textContent = `${type.name} (Valid for ${type.validity_period_months} months)`;
                formSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading training types:', error);
    }
}

/**
 * Load employees for filter and form
 */
async function loadEmployees() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            employees = data.content || data;
            
            // Populate filter dropdown
            const filterSelect = document.getElementById('filterEmployee');
            employees.forEach(emp => {
                const option = document.createElement('option');
                option.value = emp.id;
                option.textContent = `${emp.name} (${emp.email})`;
                filterSelect.appendChild(option);
            });
            
            // Populate form dropdown
            const formSelect = document.getElementById('employeeSelect');
            employees.forEach(emp => {
                const option = document.createElement('option');
                option.value = emp.id;
                option.textContent = `${emp.name} (${emp.email})`;
                formSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading employees:', error);
    }
}

/**
 * Initialize DataTable
 */
function initDataTable() {
    trainingTable = $('#trainingTable').DataTable({
        responsive: true,
        processing: true,
        serverSide: false,
        ajax: {
            url: `${API_BASE_URL}/api/training/records`,
            type: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            },
            dataSrc: function(response) {
                return response.content || response;
            },
            error: function(xhr, error, thrown) {
                console.error('DataTable error:', error, thrown);
                UIUtils.showError('Failed to load training records');
            }
        },
        columns: [
            { 
                data: 'id',
                render: function(data, type, row) {
                    return `<a href="training-detail.html?id=${data}">${data}</a>`;
                }
            },
            { 
                data: 'user_name',
                defaultContent: 'N/A'
            },
            { 
                data: 'training_type_name',
                defaultContent: 'N/A'
            },
            { 
                data: 'completion_date',
                render: function(data) {
                    return data ? formatDate(data) : 'N/A';
                }
            },
            { 
                data: 'expiry_date',
                render: function(data) {
                    return data ? formatDate(data) : 'N/A';
                }
            },
            { 
                data: 'days_until_expiry',
                render: function(data, type, row) {
                    if (row.status === 'EXPIRED') {
                        return `<span class="badge bg-danger">Expired</span>`;
                    } else if (data <= 30) {
                        return `<span class="badge bg-warning">${data} days</span>`;
                    } else {
                        return `<span class="badge bg-success">${data} days</span>`;
                    }
                }
            },
            { 
                data: 'status',
                render: function(data) {
                    const statusColors = {
                        'ACTIVE': 'success',
                        'EXPIRING_SOON': 'warning',
                        'EXPIRED': 'danger'
                    };
                    const color = statusColors[data] || 'secondary';
                    return `<span class="badge bg-${color}">${data}</span>`;
                }
            },
            { 
                data: null,
                orderable: false,
                render: function(data, type, row) {
                    let actions = `
                        <div class="btn-group">
                            <a href="training-detail.html?id=${row.id}" class="btn btn-sm btn-primary" title="View">
                                <i class="bx bx-show"></i>
                            </a>
                    `;
                    
                    if (row.status === 'EXPIRED' || row.status === 'EXPIRING_SOON') {
                        actions += `
                            <button class="btn btn-sm btn-success" onclick="renewTraining(${row.id})" title="Renew">
                                <i class="bx bx-refresh"></i>
                            </button>
                        `;
                    }
                    
                    actions += `
                            <button class="btn btn-sm btn-danger" onclick="deleteTraining(${row.id})" title="Delete">
                                <i class="bx bx-trash"></i>
                            </button>
                        </div>
                    `;
                    
                    return actions;
                }
            }
        ],
        order: [[4, 'asc']], // Sort by expiry date
        language: {
            emptyTable: "No training records found",
            loadingRecords: "Loading training records..."
        }
    });
}

/**
 * Initialize event listeners
 */
function initEventListeners() {
    document.getElementById('applyFilters').addEventListener('click', applyFilters);
}

/**
 * Apply filters
 */
function applyFilters() {
    const status = document.getElementById('filterStatus').value;
    const trainingType = document.getElementById('filterTrainingType').value;
    const employee = document.getElementById('filterEmployee').value;
    
    let url = `${API_BASE_URL}/api/training/records?`;
    
    if (status) url += `status=${status}&`;
    if (trainingType) url += `trainingTypeId=${trainingType}&`;
    if (employee) url += `userId=${employee}&`;
    
    trainingTable.ajax.url(url).load();
}

/**
 * Open add training modal
 */
window.openAddTrainingModal = function() {
    document.getElementById('addTrainingForm').reset();
    const modal = new bootstrap.Modal(document.getElementById('addTrainingModal'));
    modal.show();
};

/**
 * Submit training record
 */
window.submitTrainingRecord = async function() {
    const form = document.getElementById('addTrainingForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const data = {
        user_id: parseInt(document.getElementById('employeeSelect').value),
        training_type_id: parseInt(document.getElementById('trainingTypeSelect').value),
        completion_date: document.getElementById('completionDate').value,
        certificate_url: document.getElementById('certificateUrl').value || null
    };
    
    try {
        UIUtils.showLoading('Saving training record...');
        
        const response = await fetch(`${API_BASE_URL}/api/training/records`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save training record');
        }
        
        UIUtils.hideLoading();
        UIUtils.showSuccess('Training record saved successfully');
        
        // Close modal and reload table
        bootstrap.Modal.getInstance(document.getElementById('addTrainingModal')).hide();
        trainingTable.ajax.reload();
        loadTrainingStats();
        
    } catch (error) {
        console.error('Error saving training record:', error);
        UIUtils.hideLoading();
        UIUtils.showError('Failed to save training record: ' + error.message);
    }
};

/**
 * Renew training
 */
window.renewTraining = async function(id) {
    if (!confirm('Are you sure you want to renew this training? This will reset the completion date to today.')) {
        return;
    }
    
    try {
        UIUtils.showLoading('Renewing training...');
        
        const response = await fetch(`${API_BASE_URL}/api/training/records/${id}/renew`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to renew training');
        }
        
        UIUtils.hideLoading();
        UIUtils.showSuccess('Training renewed successfully');
        trainingTable.ajax.reload();
        loadTrainingStats();
        
    } catch (error) {
        console.error('Error renewing training:', error);
        UIUtils.hideLoading();
        UIUtils.showError('Failed to renew training: ' + error.message);
    }
};

/**
 * Delete training record
 */
window.deleteTraining = async function(id) {
    if (!confirm('Are you sure you want to delete this training record? This action cannot be undone.')) {
        return;
    }
    
    try {
        UIUtils.showLoading('Deleting training record...');
        
        const response = await fetch(`${API_BASE_URL}/api/training/records/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete training record');
        }
        
        UIUtils.hideLoading();
        UIUtils.showSuccess('Training record deleted successfully');
        trainingTable.ajax.reload();
        loadTrainingStats();
        
    } catch (error) {
        console.error('Error deleting training record:', error);
        UIUtils.hideLoading();
        UIUtils.showError('Failed to delete training record: ' + error.message);
    }
};

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}
