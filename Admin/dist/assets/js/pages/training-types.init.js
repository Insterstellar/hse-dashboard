/**
 * Training Types Management Page
 * Manages training course catalog
 */

const API_BASE_URL = HSE_CONFIG.API.BASE_URL;
let trainingTypesTable;
let editingTypeId = null;

document.addEventListener('DOMContentLoaded', function() {
    initPage();
});

async function initPage() {
    initDataTable();
}

/**
 * Initialize DataTable
 */
function initDataTable() {
    trainingTypesTable = $('#trainingTypesTable').DataTable({
        responsive: true,
        processing: true,
        serverSide: false,
        ajax: {
            url: `${API_BASE_URL}/api/training/types`,
            type: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            },
            dataSrc: function(response) {
                return response;
            },
            error: function(xhr, error, thrown) {
                console.error('DataTable error:', error, thrown);
                UIUtils.showError('Failed to load training types');
            }
        },
        columns: [
            { 
                data: 'name',
                render: function(data, type, row) {
                    return `<strong>${data}</strong>`;
                }
            },
            { 
                data: 'description',
                render: function(data) {
                    return data || 'No description';
                }
            },
            { 
                data: 'validity_period_months',
                render: function(data) {
                    return `${data} months`;
                }
            },
            { 
                data: 'is_mandatory',
                render: function(data) {
                    if (data) {
                        return '<span class="badge bg-danger">Mandatory</span>';
                    } else {
                        return '<span class="badge bg-secondary">Optional</span>';
                    }
                }
            },
            { 
                data: 'category',
                render: function(data) {
                    if (!data) return '<span class="badge bg-light text-dark">Uncategorized</span>';
                    
                    const categoryColors = {
                        'SAFETY': 'danger',
                        'HEALTH': 'success',
                        'ENVIRONMENTAL': 'info',
                        'COMPLIANCE': 'warning',
                        'TECHNICAL': 'primary',
                        'OTHER': 'secondary'
                    };
                    const color = categoryColors[data] || 'secondary';
                    return `<span class="badge bg-${color}">${data}</span>`;
                }
            },
            { 
                data: null,
                orderable: false,
                render: function(data, type, row) {
                    return `
                        <div class="btn-group">
                            <button class="btn btn-sm btn-primary" onclick="editTrainingType('${row.id}')" title="Edit">
                                <i class="bx bx-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteTrainingType('${row.id}')" title="Delete">
                                <i class="bx bx-trash"></i>
                            </button>
                        </div>
                    `;
                }
            }
        ],
        order: [[0, 'asc']], // Sort by name
        language: {
            emptyTable: "No training types found",
            loadingRecords: "Loading training types..."
        }
    });
}

/**
 * Open add training type modal
 */
window.openAddTypeModal = function() {
    editingTypeId = null;
    document.getElementById('trainingTypeModalLabel').textContent = 'Add Training Type';
    document.getElementById('trainingTypeForm').reset();
    document.getElementById('trainingTypeForm').classList.remove('was-validated');
    document.getElementById('trainingTypeId').value = '';
    
    const modal = new bootstrap.Modal(document.getElementById('trainingTypeModal'));
    modal.show();
};

/**
 * Edit training type
 */
window.editTrainingType = async function(id) {
    editingTypeId = id;
    
    try {
        UIUtils.showLoading('Loading training type...');
        
        const response = await fetch(`${API_BASE_URL}/api/training/types/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load training type');
        }
        
        const data = await response.json();
        
        // Populate form
        document.getElementById('trainingTypeModalLabel').textContent = 'Edit Training Type';
        document.getElementById('trainingTypeId').value = data.id;
        document.getElementById('typeName').value = data.name;
        document.getElementById('typeDescription').value = data.description || '';
        document.getElementById('validityMonths').value = data.validity_period_months;
        document.getElementById('category').value = data.category || '';
        document.getElementById('isMandatory').checked = data.is_mandatory;
        
        UIUtils.hideLoading();
        
        const modal = new bootstrap.Modal(document.getElementById('trainingTypeModal'));
        modal.show();
        
    } catch (error) {
        console.error('Error loading training type:', error);
        UIUtils.hideLoading();
        UIUtils.showError('Failed to load training type: ' + error.message);
    }
};

/**
 * Save training type
 */
window.saveTrainingType = async function() {
    const form = document.getElementById('trainingTypeForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const data = {
        name: document.getElementById('typeName').value.trim(),
        description: document.getElementById('typeDescription').value.trim(),
        validity_period_months: parseInt(document.getElementById('validityMonths').value),
        category: document.getElementById('category').value || null,
        is_mandatory: document.getElementById('isMandatory').checked
    };
    
    const id = document.getElementById('trainingTypeId').value;
    const isEdit = !!id;
    
    try {
        UIUtils.showLoading(isEdit ? 'Updating training type...' : 'Creating training type...');
        
        const url = isEdit 
            ? `${API_BASE_URL}/api/training/types/${id}`
            : `${API_BASE_URL}/api/training/types`;
        
        const response = await fetch(url, {
            method: isEdit ? 'PUT' : 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to save training type');
        }
        
        UIUtils.hideLoading();
        UIUtils.showSuccess(isEdit ? 'Training type updated successfully' : 'Training type created successfully');
        
        // Close modal and reload table
        bootstrap.Modal.getInstance(document.getElementById('trainingTypeModal')).hide();
        trainingTypesTable.ajax.reload();
        
    } catch (error) {
        console.error('Error saving training type:', error);
        UIUtils.hideLoading();
        UIUtils.showError('Failed to save training type: ' + error.message);
    }
};

/**
 * Delete training type
 */
window.deleteTrainingType = async function(id) {
    if (!confirm('Are you sure you want to delete this training type? This will also delete all associated training records.')) {
        return;
    }
    
    try {
        UIUtils.showLoading('Deleting training type...');
        
        const response = await fetch(`${API_BASE_URL}/api/training/types/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete training type');
        }
        
        UIUtils.hideLoading();
        UIUtils.showSuccess('Training type deleted successfully');
        trainingTypesTable.ajax.reload();
        
    } catch (error) {
        console.error('Error deleting training type:', error);
        UIUtils.hideLoading();
        UIUtils.showError('Failed to delete training type: ' + error.message);
    }
};
