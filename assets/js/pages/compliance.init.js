/**
 * Compliance Calendar Page
 * Compliance deadline tracking and automated alert system
 */

const API_BASE_URL = 'http://localhost:8081';
let calendar;
let currentRequirementId = null;

// Load calendar on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeCalendar();
    loadMyRequirements();
});

/**
 * Initialize FullCalendar
 */
function initializeCalendar() {
    const calendarEl = document.getElementById('complianceCalendar');
    
    const today = new Date();
    const startDate = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
    const endDate = new Date(today.getFullYear(), 11, 31).toISOString().split('T')[0];
    
    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,listWeek'
        },
        editable: false,
        droppable: false,
        eventClick: function(info) {
            showRequirementDetails(info.event.id);
        },
        events: function(fetchInfo, successCallback, failureCallback) {
            loadComplianceCalendar(
                fetchInfo.startStr,
                fetchInfo.endStr,
                successCallback,
                failureCallback
            );
        }
    });
    
    calendar.render();
}

/**
 * Load compliance calendar data
 */
async function loadComplianceCalendar(startDate, endDate, successCallback, failureCallback) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/compliance/calendar?startDate=${startDate}&endDate=${endDate}`,
            {
                headers: { 'Authorization': `Bearer ${getAuthToken()}` }
            }
        );
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Compliance API error:', response.status, errorText);
            
            // Show user-friendly message
            document.getElementById('totalReqs').textContent = '0';
            document.getElementById('pendingReqs').textContent = '0';
            document.getElementById('overdueReqs').textContent = '0';
            document.getElementById('dueSoonReqs').textContent = '0';
            
            if (response.status === 500) {
                console.error('Backend error - compliance calendar endpoint not working properly');
                // Return empty events instead of throwing error
                successCallback([]);
                return;
            }
            
            throw new Error('Failed to load calendar');
        }
        
        const data = await response.json();
        console.log('Compliance data received:', data);
        
        // Handle empty response or missing properties
        const summary = data.summary || { totalRequirements: 0, pending: 0, overdue: 0, dueSoon: 0 };
        const items = data.items || [];
        
        // Update summary cards
        document.getElementById('totalReqs').textContent = summary.totalRequirements || 0;
        document.getElementById('pendingReqs').textContent = summary.pending || 0;
        document.getElementById('overdueReqs').textContent = summary.overdue || 0;
        document.getElementById('dueSoonReqs').textContent = summary.dueSoon || 0;
        
        // Transform items to FullCalendar events
        const events = items.map(item => ({
            id: item.id,
            title: item.title,
            start: item.date,
            backgroundColor: getEventColor(item),
            borderColor: item.isOverdue ? '#dc3545' : getEventColor(item),
            extendedProps: {
                type: item.type,
                status: item.status,
                priority: item.priority,
                assignedTo: item.assignedToName,
                isOverdue: item.isOverdue
            }
        }));
        
        successCallback(events);
        
    } catch (error) {
        console.error('Error loading calendar:', error);
        failureCallback(error);
    }
}

/**
 * Get event color based on priority and status
 */
function getEventColor(item) {
    if (item.isOverdue) {
        return '#dc3545'; // Red for overdue
    }
    
    switch (item.priority) {
        case 'CRITICAL':
            return '#212529'; // Dark
        case 'HIGH':
            return '#dc3545'; // Red
        case 'MEDIUM':
            return '#ffc107'; // Yellow
        case 'LOW':
            return '#198754'; // Green
        default:
            return '#6c757d'; // Secondary
    }
}

/**
 * Open add requirement modal
 */
function openAddRequirementModal() {
    // Reset form
    document.getElementById('requirementForm').reset();
    
    // Load users for assignment dropdown
    loadUsersForAssignment();
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('addRequirementModal'));
    modal.show();
}

/**
 * Load users for assignment dropdown
 */
async function loadUsersForAssignment() {
    try {
        console.log('Loading users for assignment...');
        const response = await fetch(`${API_BASE_URL}/api/users?size=10000`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        console.log('Users response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('Users data received:', data);
            
            // Handle paginated response - users are in data.content
            const users = data.content || data;
            console.log('Users array:', users.length, users);
            
            const select = document.getElementById('req_assignedTo');
            
            if (!select) {
                console.error('req_assignedTo select element not found!');
                return;
            }
            
            select.innerHTML = '<option value="">Select User</option>';
            
            if (!users || users.length === 0) {
                select.innerHTML += '<option value="" disabled>No users available</option>';
                console.warn('No users found in the system');
                return;
            }
            
            users.forEach(user => {
                // Use 'name' field (backend field) instead of 'full_name'
                const userName = user.name || user.full_name || user.username || user.email;
                const userRole = user.role || 'N/A';
                select.innerHTML += `<option value="${user.id}">${userName} (${userRole})</option>`;
                console.log('Added user option:', user.id, userName, userRole);
            });
            
            console.log('User dropdown populated with', users.length, 'users');
        } else {
            const errorText = await response.text();
            console.error('Failed to load users:', response.status, errorText);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to load users. Please refresh the page.',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }
    } catch (error) {
        console.error('Error loading users:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error loading users: ' + error.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Save compliance requirement
 */
async function saveRequirement() {
    const form = document.getElementById('requirementForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const assignedToId = document.getElementById('req_assignedTo').value;
    const assignedToName = document.getElementById('req_assignedTo').selectedOptions[0].text;
    
    const requirement = {
        title: document.getElementById('req_title').value,
        description: document.getElementById('req_description').value,
        type: document.getElementById('req_type').value,
        frequency: document.getElementById('req_frequency').value,
        dueDate: document.getElementById('req_dueDate').value,
        priority: document.getElementById('req_priority').value,
        regulatoryBody: document.getElementById('req_regulatoryBody').value,
        referenceNumber: document.getElementById('req_referenceNumber').value,
        assignedTo: assignedToId,
        assignedToName: assignedToName,
        department: document.getElementById('req_department').value,
        reminderDaysBefore: parseInt(document.getElementById('req_reminderDaysBefore').value)
    };
    
    try {
        console.log('Creating compliance requirement:', requirement);
        
        const response = await fetch(`${API_BASE_URL}/api/compliance/requirements`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(requirement)
        });
        
        console.log('Create requirement response status:', response.status);
        
        if (response.ok) {
            const created = await response.json();
            console.log('Requirement created:', created);
            
            // Close modal first (before alert to avoid focus issues)
            const modalElement = document.getElementById('addRequirementModal');
            const modalInstance = bootstrap.Modal.getInstance(modalElement);
            modalInstance.hide();
            
            // Remove focus from any button to prevent aria-hidden warning
            document.activeElement.blur();
            
            // Show success message
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: `Requirement created! Alert will be sent ${created.reminderDaysBefore} days before due date.`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            
            // Refresh calendar
            calendar.refetchEvents();
            loadMyRequirements();
        } else {
            const errorText = await response.text();
            console.error('Failed to create requirement:', response.status, errorText);
            
            let errorMessage = 'Unknown error';
            try {
                const errorObj = JSON.parse(errorText);
                errorMessage = errorObj.message || errorObj.error || 'Unknown error';
            } catch (e) {
                errorMessage = errorText || 'Backend returned error ' + response.status;
            }
            
            alert(`❌ Failed to create requirement: ${errorMessage}\n\n` +
                  `This is a backend issue. The endpoint POST /api/compliance/requirements returned ${response.status}.\n` +
                  `Check the backend console for details.`);
        }
    } catch (error) {
        console.error('Error creating requirement:', error);
        alert('❌ Failed to create requirement: ' + error.message + '\n\nCheck the console for details.');
    }
}

/**
 * Show requirement details
 */
async function showRequirementDetails(requirementId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/compliance/requirements/${requirementId}`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load requirement');
        }
        
        const req = await response.json();
        
        document.getElementById('requirementDetailsContent').innerHTML = `
            <div class="requirement-details">
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Title:</strong> ${req.title}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Status:</strong> <span class="badge bg-${getStatusColor(req.status)}">${req.status}</span></p>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Type:</strong> ${req.type}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Priority:</strong> <span class="badge bg-${getPriorityColor(req.priority)}">${req.priority}</span></p>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Due Date:</strong> ${formatDate(req.dueDate)}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Frequency:</strong> ${req.frequency}</p>
                    </div>
                </div>
                ${req.nextDueDate ? `
                    <div class="row">
                        <div class="col-12">
                            <p><strong>Next Due Date:</strong> ${formatDate(req.nextDueDate)}</p>
                        </div>
                    </div>
                ` : ''}
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Assigned To:</strong> ${req.assignedToName}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Department:</strong> ${req.department || 'N/A'}</p>
                    </div>
                </div>
                ${req.regulatoryBody ? `
                    <div class="row">
                        <div class="col-md-6">
                            <p><strong>Regulatory Body:</strong> ${req.regulatoryBody}</p>
                        </div>
                        <div class="col-md-6">
                            <p><strong>Reference:</strong> ${req.referenceNumber || 'N/A'}</p>
                        </div>
                    </div>
                ` : ''}
                <div class="row">
                    <div class="col-12">
                        <p><strong>Description:</strong></p>
                        <p>${req.description || 'No description provided'}</p>
                    </div>
                </div>
                ${req.completedAt ? `
                    <div class="alert alert-success">
                        <strong>Completed:</strong> ${formatDateTime(req.completedAt)}<br>
                        ${req.completionNotes ? `<strong>Notes:</strong> ${req.completionNotes}` : ''}
                        ${req.evidence ? `<br><strong>Evidence:</strong> <a href="${req.evidence}" target="_blank">View</a>` : ''}
                    </div>
                ` : ''}
                ${req.isOverdue && req.status !== 'COMPLETED' ? `
                    <div class="alert alert-danger">
                        <i class="bx bx-error-circle"></i> This requirement is overdue!
                    </div>
                ` : ''}
                ${req.daysUntilDue <= 7 && req.daysUntilDue > 0 && req.status !== 'COMPLETED' ? `
                    <div class="alert alert-warning">
                        <i class="bx bx-time"></i> Due in ${req.daysUntilDue} days
                    </div>
                ` : ''}
                ${req.status !== 'COMPLETED' ? `
                    <div class="mt-3">
                        <button class="btn btn-success" onclick="openCompleteModal('${req.id}')">
                            <i class="bx bx-check"></i> Mark Complete
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        
        const modal = new bootstrap.Modal(document.getElementById('viewRequirementModal'));
        modal.show();
        
    } catch (error) {
        console.error('Error loading requirement:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to load requirement details',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Open complete requirement modal
 */
function openCompleteModal(requirementId) {
    currentRequirementId = requirementId;
    document.getElementById('complete_req_id').value = requirementId;
    document.getElementById('completeRequirementForm').reset();
    
    // Close view modal
    bootstrap.Modal.getInstance(document.getElementById('viewRequirementModal')).hide();
    
    // Show complete modal
    const modal = new bootstrap.Modal(document.getElementById('completeRequirementModal'));
    modal.show();
}

/**
 * Submit requirement completion
 */
async function submitCompletion() {
    const form = document.getElementById('completeRequirementForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const requirementId = document.getElementById('complete_req_id').value;
    const completionNotes = document.getElementById('completion_notes').value;
    const evidenceUrl = document.getElementById('evidence_url').value;
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/compliance/requirements/${requirementId}/complete?completionNotes=${encodeURIComponent(completionNotes)}${evidenceUrl ? '&evidence=' + encodeURIComponent(evidenceUrl) : ''}`,
            {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getAuthToken()}` }
            }
        );
        
        if (response.ok) {
            const completed = await response.json();
            const message = completed.frequency !== 'ONE_TIME' && completed.nextDueDate
                ? `Requirement completed! Next due date: ${completed.nextDueDate}`
                : 'Requirement completed!';
            
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('completeRequirementModal')).hide();
            
            // Refresh calendar and list
            calendar.refetchEvents();
            loadMyRequirements();
        } else {
            const error = await response.json();
            Swal.fire({
                icon: 'error',
                title: 'Failed',
                text: 'Failed to complete requirement: ' + error.message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }
    } catch (error) {
        console.error('Error completing requirement:', error);
        Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: 'Failed to complete requirement: ' + error.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Load user's assigned requirements
 */
async function loadMyRequirements() {
    const userId = localStorage.getItem('userId');
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/compliance/requirements/user/${userId}`,
            {
                headers: { 'Authorization': `Bearer ${getAuthToken()}` }
            }
        );
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Failed to load user requirements:', response.status, errorText);
            
            // Show friendly message instead of crashing
            const list = document.getElementById('myRequirementsList');
            if (response.status === 500) {
                list.innerHTML = `
                    <div class="alert alert-warning">
                        <i class="bx bx-info-circle"></i>
                        <strong>Backend Issue:</strong> The compliance requirements endpoint is not working yet.
                        <br><small>Contact backend team about: GET /api/compliance/requirements/user/{userId}</small>
                    </div>
                `;
                return;
            }
            
            throw new Error('Failed to load requirements');
        }
        
        const requirements = await response.json();
        
        const list = document.getElementById('myRequirementsList');
        
        if (requirements.length === 0) {
            list.innerHTML = `
                <div class="text-center py-4">
                    <i class="bx bx-info-circle font-size-24 text-muted"></i>
                    <p class="text-muted mt-2">No requirements assigned to you</p>
                </div>
            `;
            return;
        }
        
        list.innerHTML = requirements.map(req => `
            <div class="requirement-card border rounded p-3 mb-3 ${req.isOverdue ? 'border-danger' : ''}">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <h5 class="mb-0">${req.title}</h5>
                    <div>
                        <span class="badge bg-${getPriorityColor(req.priority)} me-1">${req.priority}</span>
                        ${req.isOverdue ? '<span class="badge bg-danger">OVERDUE</span>' : ''}
                    </div>
                </div>
                <p class="text-muted mb-2">${req.description || 'No description'}</p>
                <div class="d-flex gap-3 mb-2">
                    <small><i class="bx bx-calendar"></i> Due: ${formatDate(req.dueDate)}</small>
                    <small><i class="bx bx-time"></i> ${req.daysUntilDue > 0 ? req.daysUntilDue + ' days left' : 'Overdue by ' + Math.abs(req.daysUntilDue) + ' days'}</small>
                    <small><i class="bx bx-tag"></i> ${req.type}</small>
                </div>
                <div class="d-flex gap-2">
                    ${req.status !== 'COMPLETED' ? `
                        <button class="btn btn-sm btn-success" onclick="openCompleteModal('${req.id}')">
                            <i class="bx bx-check"></i> Mark Complete
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-primary" onclick="showRequirementDetails('${req.id}')">
                        <i class="bx bx-show"></i> View Details
                    </button>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading my requirements:', error);
        document.getElementById('myRequirementsList').innerHTML = `
            <div class="alert alert-danger">
                Failed to load requirements
            </div>
        `;
    }
}

/**
 * Get status color
 */
function getStatusColor(status) {
    const colors = {
        'PENDING': 'secondary',
        'IN_PROGRESS': 'info',
        'COMPLETED': 'success',
        'OVERDUE': 'danger',
        'CANCELLED': 'dark'
    };
    return colors[status] || 'secondary';
}

/**
 * Get priority color
 */
function getPriorityColor(priority) {
    const colors = {
        'LOW': 'success',
        'MEDIUM': 'warning',
        'HIGH': 'danger',
        'CRITICAL': 'dark'
    };
    return colors[priority] || 'secondary';
}

/**
 * Get authentication token
 */
function getAuthToken() {
    return localStorage.getItem('jwtToken');
}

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
