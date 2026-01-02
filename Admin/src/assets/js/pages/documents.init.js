/**
 * Document Management Page
 * Document version control, approval workflow, and access tracking
 */

const API_BASE_URL = 'http://localhost:8081';
let currentDocumentId = null;
let currentFilters = {
    type: '',
    status: '',
    keyword: ''
};

// Load documents on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDocuments();
});

/**
 * Load all documents
 */
async function loadDocuments(filters = currentFilters) {
    let url = `${API_BASE_URL}/api/documents`;
    
    if (filters.status) {
        url = `${API_BASE_URL}/api/documents/status/${filters.status}`;
    } else if (filters.type) {
        url = `${API_BASE_URL}/api/documents/type/${filters.type}`;
    } else if (filters.keyword) {
        url = `${API_BASE_URL}/api/documents/search?keyword=${encodeURIComponent(filters.keyword)}`;
    }
    
    try {
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        // Handle 404 - endpoint not implemented
        if (response.status === 404) {
            document.getElementById('documentsTable').innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <div class="alert alert-warning mb-0">
                            <i class="bx bx-error-circle"></i> <strong>Documents Endpoint Not Implemented</strong>
                            <p class="mb-2 mt-2">The backend endpoint <code>GET /api/documents</code> is not available.</p>
                            <p class="mb-0"><strong>Required Backend Endpoints:</strong></p>
                            <ul class="text-start mb-0" style="display: inline-block;">
                                <li><code>GET /api/documents</code> - List all documents</li>
                                <li><code>GET /api/documents/{id}</code> - Get document details</li>
                                <li><code>POST /api/documents</code> - Upload new document</li>
                                <li><code>PUT /api/documents/{id}</code> - Update document</li>
                                <li><code>DELETE /api/documents/{id}</code> - Delete document</li>
                                <li><code>GET /api/documents/status/{status}</code> - Filter by status</li>
                                <li><code>GET /api/documents/type/{type}</code> - Filter by type</li>
                            </ul>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Documents API error:', response.status, errorText);
            throw new Error(`Failed to load documents: ${response.status}`);
        }
        
        const documents = await response.json();
        console.log('Documents received:', documents);
        
        // Handle empty array - backend returning no data
        if (Array.isArray(documents) && documents.length === 0) {
            displayDocuments([]); // Will show "No documents found"
            return;
        }
        
        displayDocuments(documents);
        
    } catch (error) {
        console.error('Error loading documents:', error);
        
        // Check if it's a network error (backend not running)
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            document.getElementById('documentsTable').innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <div class="alert alert-danger mb-0">
                            <i class="bx bx-error-circle"></i> <strong>Backend API not available</strong>
                            <p class="mb-0 mt-2">Cannot connect to backend server at <code>${API_BASE_URL}</code></p>
                            <p class="mb-0">Please ensure the backend server is running.</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            document.getElementById('documentsTable').innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <div class="alert alert-danger mb-0">
                            <i class="bx bx-error-circle"></i> <strong>Failed to load documents</strong>
                            <p class="mb-0 mt-2">${error.message}</p>
                        </div>
                    </td>
                </tr>
            `;
        }
    }
}

/**
 * Display documents in table
 */
function displayDocuments(documents) {
    const tbody = document.getElementById('documentsTable');
    
    if (documents.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <i class="bx bx-info-circle font-size-24 text-muted"></i>
                    <p class="text-muted mt-2">No documents found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = documents.map(doc => `
        <tr>
            <td>
                <a href="#" onclick="viewDocument('${doc.id}'); return false;" class="text-primary">
                    <i class="bx bx-file me-1"></i>${doc.title}
                </a>
            </td>
            <td><span class="badge bg-info">${doc.type}</span></td>
            <td><span class="badge bg-secondary">v${doc.currentVersion}</span></td>
            <td><span class="badge bg-${getStatusColor(doc.status)}">${doc.status}</span></td>
            <td>${doc.department || 'N/A'}</td>
            <td>${doc.createdByName}</td>
            <td>${formatDate(doc.lastModified)}</td>
            <td>
                <div class="btn-group">
                    <button class="btn btn-sm btn-primary" onclick="viewDocument('${doc.id}')" title="View">
                        <i class="bx bx-show"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="downloadDocument('${doc.id}')" title="Download">
                        <i class="bx bx-download"></i>
                    </button>
                    ${doc.status === 'APPROVED' ? `
                        <button class="btn btn-sm btn-info" onclick="openUploadVersionModal('${doc.id}')" title="New Version">
                            <i class="bx bx-revision"></i>
                        </button>
                    ` : ''}
                    ${doc.status === 'DRAFT' ? `
                        <button class="btn btn-sm btn-warning" onclick="openSubmitReviewModal('${doc.id}')" title="Submit for Review">
                            <i class="bx bx-send"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Display demo documents when backend is not available
 */
function displayDemoDocuments() {
    const demoDocuments = [
        {
            id: 'demo-1',
            title: 'Safety Policy Manual',
            type: 'POLICY',
            currentVersion: '2.1',
            status: 'APPROVED',
            department: 'HSE',
            createdByName: 'Admin User',
            lastModified: new Date().toISOString()
        },
        {
            id: 'demo-2',
            title: 'Emergency Response Plan',
            type: 'PROCEDURE',
            currentVersion: '1.5',
            status: 'APPROVED',
            department: 'HSE',
            createdByName: 'EHS Officer',
            lastModified: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'demo-3',
            title: 'PPE Guidelines',
            type: 'GUIDELINE',
            currentVersion: '1.0',
            status: 'DRAFT',
            department: 'Operations',
            createdByName: 'Supervisor',
            lastModified: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    displayDocuments(demoDocuments);
    
    // Show info alert
    const container = document.querySelector('.container-fluid');
    const alert = document.createElement('div');
    alert.className = 'alert alert-info alert-dismissible fade show';
    alert.innerHTML = `
        <i class="bx bx-info-circle"></i>
        <strong>Demo Mode:</strong> Backend API not available. Showing sample data.
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    container.insertBefore(alert, container.firstChild);
}

/**
 * Apply filters
 */
function applyFilters() {
    currentFilters = {
        type: document.getElementById('filterType').value,
        status: document.getElementById('filterStatus').value,
        keyword: document.getElementById('searchKeyword').value
    };
    loadDocuments(currentFilters);
}

/**
 * Clear filters
 */
function clearFilters() {
    document.getElementById('filterType').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('searchKeyword').value = '';
    currentFilters = { type: '', status: '', keyword: '' };
    loadDocuments();
}

/**
 * Open upload modal
 */
function openUploadModal() {
    document.getElementById('uploadDocumentForm').reset();
    const modal = new bootstrap.Modal(document.getElementById('uploadDocumentModal'));
    modal.show();
}

/**
 * Upload new document
 */
async function uploadDocument() {
    const form = document.getElementById('uploadDocumentForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const file = document.getElementById('document_file').files[0];
    if (!file) {
        Swal.fire({
            icon: 'warning',
            title: 'No File Selected',
            text: 'Please select a file',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        return;
    }
    
    try {
        // First, upload the file
        const fileFormData = new FormData();
        fileFormData.append('file', file);
        
        const uploadResponse = await fetch(`${API_BASE_URL}/api/files/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${getAuthToken()}` },
            body: fileFormData
        });
        
        if (!uploadResponse.ok) {
            throw new Error('File upload failed');
        }
        
        const uploadData = await uploadResponse.json();
        
        // Create document record
        const documentData = {
            title: document.getElementById('doc_title').value,
            filePath: uploadData.url,
            fileName: file.name,
            type: document.getElementById('doc_type').value,
            department: document.getElementById('doc_department').value,
            description: document.getElementById('doc_description').value,
            createdBy: localStorage.getItem('userId'),
            createdByName: localStorage.getItem('userName') || 'Unknown',
            tags: document.getElementById('doc_tags').value.split(',').map(t => t.trim()).filter(t => t)
        };
        
        const response = await fetch(`${API_BASE_URL}/api/documents`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(documentData)
        });
        
        if (response.ok) {
            const created = await response.json();
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: `Document created! Version ${created.currentVersion}`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('uploadDocumentModal')).hide();
            
            // Reload documents
            loadDocuments();
        } else {
            const error = await response.json();
            Swal.fire({
                icon: 'error',
                title: 'Failed',
                text: 'Failed to create document: ' + error.message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }
        
    } catch (error) {
        console.error('Error uploading document:', error);
        Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload document: ' + error.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * View document details
 */
async function viewDocument(documentId) {
    currentDocumentId = documentId;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/documents/${documentId}`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load document');
        }
        
        const doc = await response.json();
        
        // Load versions
        const versionsResponse = await fetch(`${API_BASE_URL}/api/documents/${documentId}/versions`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        const versions = versionsResponse.ok ? await versionsResponse.json() : [];
        
        // Load access logs
        const logsResponse = await fetch(`${API_BASE_URL}/api/documents/${documentId}/access-logs`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        const logs = logsResponse.ok ? await logsResponse.json() : [];
        
        // Display document details
        document.getElementById('documentDetailsContent').innerHTML = `
            <div class="document-details">
                <!-- Document Info -->
                <div class="row mb-4">
                    <div class="col-md-8">
                        <h4>${doc.title}</h4>
                        <p class="text-muted">${doc.description || 'No description'}</p>
                    </div>
                    <div class="col-md-4 text-end">
                        <span class="badge bg-${getStatusColor(doc.status)} mb-2">${doc.status}</span>
                        <br>
                        <span class="badge bg-info mb-2">${doc.type}</span>
                        <br>
                        <span class="badge bg-secondary">Version ${doc.currentVersion}</span>
                    </div>
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-6">
                        <p><strong>Department:</strong> ${doc.department || 'N/A'}</p>
                        <p><strong>Created By:</strong> ${doc.createdByName}</p>
                        <p><strong>Created:</strong> ${formatDateTime(doc.createdAt)}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Last Modified:</strong> ${formatDateTime(doc.lastModified)}</p>
                        <p><strong>Total Versions:</strong> ${doc.totalVersions}</p>
                        <p><strong>Access Count:</strong> ${doc.accessCount}</p>
                    </div>
                </div>
                
                ${doc.tags && doc.tags.length > 0 ? `
                    <div class="mb-4">
                        <strong>Tags:</strong>
                        ${doc.tags.map(tag => `<span class="badge bg-secondary me-1">${tag}</span>`).join('')}
                    </div>
                ` : ''}
                
                ${doc.reviewedBy ? `
                    <div class="alert alert-info">
                        <strong>Reviewed by:</strong> ${doc.reviewedByName} on ${formatDateTime(doc.reviewedAt)}
                    </div>
                ` : ''}
                
                ${doc.approvedBy ? `
                    <div class="alert alert-success">
                        <strong>Approved by:</strong> ${doc.approvedByName} on ${formatDateTime(doc.approvedAt)}
                    </div>
                ` : ''}
                
                <!-- Action Buttons -->
                <div class="mb-4">
                    <button class="btn btn-primary" onclick="downloadDocument('${doc.id}')">
                        <i class="bx bx-download"></i> Download
                    </button>
                    ${doc.status === 'APPROVED' ? `
                        <button class="btn btn-info" onclick="openUploadVersionModal('${doc.id}')">
                            <i class="bx bx-revision"></i> Upload New Version
                        </button>
                    ` : ''}
                    ${doc.status === 'DRAFT' ? `
                        <button class="btn btn-warning" onclick="openSubmitReviewModal('${doc.id}')">
                            <i class="bx bx-send"></i> Submit for Review
                        </button>
                    ` : ''}
                    ${doc.status === 'UNDER_REVIEW' ? `
                        <button class="btn btn-success" onclick="openApproveRejectModal('${doc.id}')">
                            <i class="bx bx-check"></i> Approve/Reject
                        </button>
                    ` : ''}
                </div>
                
                <!-- Version History -->
                <div class="card mb-4">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bx bx-history"></i> Version History</h5>
                    </div>
                    <div class="card-body">
                        ${versions.length > 0 ? `
                            <div class="version-list">
                                ${versions.map((ver, index) => `
                                    <div class="version-item border rounded p-3 mb-3 ${index === 0 ? 'border-primary bg-light' : ''}">
                                        <div class="d-flex justify-content-between align-items-start mb-2">
                                            <div>
                                                <h6 class="mb-0">Version ${ver.versionNumber} ${index === 0 ? '(Current)' : ''}</h6>
                                                <span class="badge bg-${getChangeTypeColor(ver.changeType)}">${ver.changeType}</span>
                                            </div>
                                            <small class="text-muted">${ver.formattedFileSize}</small>
                                        </div>
                                        <p class="mb-2">${ver.changeDescription}</p>
                                        ${ver.comments ? `<p class="text-muted mb-2"><em>"${ver.comments}"</em></p>` : ''}
                                        <div class="d-flex justify-content-between align-items-center">
                                            <small>
                                                <i class="bx bx-user"></i> ${ver.createdByName} | 
                                                <i class="bx bx-time"></i> ${formatDateTime(ver.createdAt)}
                                            </small>
                                            <button class="btn btn-sm btn-primary" onclick="downloadVersion('${doc.id}', '${ver.id}')">
                                                <i class="bx bx-download"></i> Download
                                            </button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p class="text-muted">No version history available</p>'}
                    </div>
                </div>
                
                <!-- Access Logs -->
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bx bx-list-ul"></i> Access Logs (Recent)</h5>
                    </div>
                    <div class="card-body">
                        ${logs.length > 0 ? `
                            <div class="table-responsive">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th>Action</th>
                                            <th>Version</th>
                                            <th>Time</th>
                                            <th>IP Address</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${logs.slice(0, 10).map(log => `
                                            <tr>
                                                <td>${log.userName}</td>
                                                <td><span class="badge bg-${getAccessTypeColor(log.accessType)}">${log.accessType}</span></td>
                                                <td>v${log.versionNumber || 'Current'}</td>
                                                <td>${formatDateTime(log.accessedAt)}</td>
                                                <td><small>${log.ipAddress}</small></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        ` : '<p class="text-muted">No access logs available</p>'}
                    </div>
                </div>
            </div>
        `;
        
        const modal = new bootstrap.Modal(document.getElementById('viewDocumentModal'));
        modal.show();
        
    } catch (error) {
        console.error('Error viewing document:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to load document details',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Download document
 */
async function downloadDocument(documentId, versionId = null) {
    try {
        // Log the download
        await fetch(
            `${API_BASE_URL}/api/documents/${documentId}/download${versionId ? '?versionId=' + versionId : ''}`,
            {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getAuthToken()}` }
            }
        );
        
        // Get document details to get file path
        const response = await fetch(`${API_BASE_URL}/api/documents/${documentId}`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        if (response.ok) {
            const doc = await response.json();
            // Trigger download
            window.open(doc.filePath, '_blank');
        }
    } catch (error) {
        console.error('Error downloading document:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to download document',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Download specific version
 */
async function downloadVersion(documentId, versionId) {
    downloadDocument(documentId, versionId);
}

/**
 * Open upload new version modal
 */
function openUploadVersionModal(documentId) {
    currentDocumentId = documentId;
    document.getElementById('version_doc_id').value = documentId;
    document.getElementById('uploadVersionForm').reset();
    
    // Close view modal if open
    const viewModal = bootstrap.Modal.getInstance(document.getElementById('viewDocumentModal'));
    if (viewModal) {
        viewModal.hide();
    }
    
    const modal = new bootstrap.Modal(document.getElementById('uploadVersionModal'));
    modal.show();
}

/**
 * Upload new version
 */
async function uploadNewVersion() {
    const form = document.getElementById('uploadVersionForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const documentId = document.getElementById('version_doc_id').value;
    const file = document.getElementById('version_file').files[0];
    
    if (!file) {
        Swal.fire({
            icon: 'warning',
            title: 'No File Selected',
            text: 'Please select a file',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        return;
    }
    
    try {
        // Upload file
        const fileFormData = new FormData();
        fileFormData.append('file', file);
        
        const uploadResponse = await fetch(`${API_BASE_URL}/api/files/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${getAuthToken()}` },
            body: fileFormData
        });
        
        if (!uploadResponse.ok) {
            throw new Error('File upload failed');
        }
        
        const uploadData = await uploadResponse.json();
        
        // Calculate file hash (simplified - in production use proper crypto)
        const fileHash = await calculateFileHash(file);
        
        // Create version record
        const versionData = {
            filePath: uploadData.url,
            fileName: file.name,
            fileSize: file.size,
            fileHash: fileHash,
            changeDescription: document.getElementById('version_changeDescription').value,
            createdBy: localStorage.getItem('userId'),
            createdByName: localStorage.getItem('userName') || 'Unknown',
            changeType: document.getElementById('version_changeType').value,
            comments: document.getElementById('version_comments').value
        };
        
        const response = await fetch(`${API_BASE_URL}/api/documents/${documentId}/versions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(versionData)
        });
        
        if (response.ok) {
            const version = await response.json();
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: `New version created! Version ${version.versionNumber}`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('uploadVersionModal')).hide();
            
            // Reload documents
            loadDocuments();
        } else {
            const error = await response.json();
            Swal.fire({
                icon: 'error',
                title: 'Failed',
                text: 'Failed to create version: ' + error.message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }
        
    } catch (error) {
        console.error('Error uploading version:', error);
        Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload version: ' + error.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Open submit for review modal
 */
async function openSubmitReviewModal(documentId) {
    currentDocumentId = documentId;
    document.getElementById('review_doc_id').value = documentId;
    
    // Load reviewers
    try {
        const response = await fetch(`${API_BASE_URL}/api/users?role=ADMIN,EHS_OFFICER`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        
        if (response.ok) {
            const users = await response.json();
            const select = document.getElementById('review_reviewerId');
            
            select.innerHTML = '<option value="">Select Reviewer</option>';
            users.forEach(user => {
                select.innerHTML += `<option value="${user.id}">${user.full_name || user.username}</option>`;
            });
        }
    } catch (error) {
        console.error('Error loading reviewers:', error);
    }
    
    // Close view modal if open
    const viewModal = bootstrap.Modal.getInstance(document.getElementById('viewDocumentModal'));
    if (viewModal) {
        viewModal.hide();
    }
    
    const modal = new bootstrap.Modal(document.getElementById('submitReviewModal'));
    modal.show();
}

/**
 * Submit document for review
 */
async function submitForReview() {
    const form = document.getElementById('submitReviewForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const documentId = document.getElementById('review_doc_id').value;
    const reviewerId = document.getElementById('review_reviewerId').value;
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/documents/${documentId}/submit-review?reviewerId=${reviewerId}`,
            {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getAuthToken()}` }
            }
        );
        
        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: 'Submitted',
                text: 'Document submitted for review. Reviewer will be notified via email.',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('submitReviewModal')).hide();
            
            // Reload documents
            loadDocuments();
        } else {
            const error = await response.json();
            Swal.fire({
                icon: 'error',
                title: 'Failed',
                text: 'Failed to submit for review: ' + error.message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }
    } catch (error) {
        console.error('Error submitting for review:', error);
        Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: 'Failed to submit for review: ' + error.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Open approve/reject modal
 */
function openApproveRejectModal(documentId) {
    currentDocumentId = documentId;
    document.getElementById('approve_doc_id').value = documentId;
    document.getElementById('approveRejectForm').reset();
    
    // Close view modal if open
    const viewModal = bootstrap.Modal.getInstance(document.getElementById('viewDocumentModal'));
    if (viewModal) {
        viewModal.hide();
    }
    
    const modal = new bootstrap.Modal(document.getElementById('approveRejectModal'));
    modal.show();
}

/**
 * Approve or reject document
 */
async function approveRejectDocument(action) {
    const documentId = document.getElementById('approve_doc_id').value;
    const comments = document.getElementById('approve_comments').value;
    
    const approvalData = {
        action: action,
        comments: comments
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/documents/${documentId}/approve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(approvalData)
        });
        
        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: `Document ${action.toLowerCase()}. Creator will be notified via email.`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('approveRejectModal')).hide();
            
            // Reload documents
            loadDocuments();
        } else {
            const error = await response.json();
            Swal.fire({
                icon: 'error',
                title: 'Failed',
                text: 'Failed to process document: ' + error.message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }
    } catch (error) {
        console.error('Error processing document:', error);
        Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: 'Failed to process document: ' + error.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }
}

/**
 * Calculate file hash for integrity check
 */
async function calculateFileHash(file) {
    try {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (error) {
        console.error('Error calculating hash:', error);
        return 'hash-unavailable';
    }
}

/**
 * Get status color
 */
function getStatusColor(status) {
    const colors = {
        'DRAFT': 'secondary',
        'UNDER_REVIEW': 'warning',
        'APPROVED': 'success',
        'REJECTED': 'danger',
        'ARCHIVED': 'dark',
        'EXPIRED': 'danger'
    };
    return colors[status] || 'secondary';
}

/**
 * Get change type color
 */
function getChangeTypeColor(changeType) {
    const colors = {
        'INITIAL': 'info',
        'MAJOR': 'danger',
        'MINOR': 'warning',
        'REVISION': 'success'
    };
    return colors[changeType] || 'secondary';
}

/**
 * Get access type color
 */
function getAccessTypeColor(accessType) {
    const colors = {
        'VIEW': 'info',
        'DOWNLOAD': 'primary',
        'EDIT': 'warning',
        'DELETE': 'danger',
        'APPROVE': 'success',
        'REJECT': 'danger',
        'ARCHIVE': 'dark'
    };
    return colors[accessType] || 'secondary';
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
