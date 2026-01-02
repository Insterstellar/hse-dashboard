/*
 * HSE Management System - File Upload Component
 * Reusable file upload functionality with preview, validation, and management
 */

(function() {
    'use strict';

    class FileUploadComponent {
        constructor(containerId, options = {}) {
            this.container = document.getElementById(containerId);
            if (!this.container) {
                console.error(`Container with ID '${containerId}' not found`);
                return;
            }

            this.options = {
                maxFiles: options.maxFiles || 5,
                maxFileSize: options.maxFileSize || 10485760, // 10MB default
                acceptedTypes: options.acceptedTypes || ['image/*', 'application/pdf', '.doc', '.docx', '.xls', '.xlsx'],
                multiple: options.multiple !== false,
                entityType: options.entityType || 'general',
                entityId: options.entityId || null,
                onUpload: options.onUpload || null,
                onDelete: options.onDelete || null,
                existingFiles: options.existingFiles || []
            };

            this.uploadedFiles = [...this.options.existingFiles];
            this.init();
        }

        init() {
            this.render();
            this.attachEventListeners();
            if (this.options.existingFiles.length > 0) {
                this.renderExistingFiles();
            }
        }

        render() {
            const html = `
                <div class="file-upload-wrapper">
                    <div class="file-upload-zone border border-2 border-dashed rounded p-4 text-center" id="${this.container.id}_dropzone">
                        <i class="ri-upload-cloud-2-line text-muted" style="font-size: 48px;"></i>
                        <h5 class="mt-3">Drop files here or click to upload</h5>
                        <p class="text-muted mb-3">
                            Max ${this.options.maxFiles} files, up to ${this.formatFileSize(this.options.maxFileSize)} each
                        </p>
                        <input type="file" 
                            id="${this.container.id}_input" 
                            class="d-none" 
                            ${this.options.multiple ? 'multiple' : ''}
                            accept="${this.options.acceptedTypes.join(',')}">
                        <button type="button" class="btn btn-primary" onclick="document.getElementById('${this.container.id}_input').click()">
                            <i class="ri-folder-upload-line align-middle me-1"></i> Select Files
                        </button>
                    </div>
                    <div class="file-upload-list mt-3" id="${this.container.id}_list"></div>
                </div>
            `;
            this.container.innerHTML = html;
        }

        attachEventListeners() {
            const dropzone = document.getElementById(`${this.container.id}_dropzone`);
            const fileInput = document.getElementById(`${this.container.id}_input`);

            // Click to upload
            dropzone.addEventListener('click', (e) => {
                if (e.target === dropzone || e.target.closest('.file-upload-zone')) {
                    fileInput.click();
                }
            });

            // Drag and drop
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropzone.classList.add('border-primary', 'bg-light');
            });

            dropzone.addEventListener('dragleave', () => {
                dropzone.classList.remove('border-primary', 'bg-light');
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropzone.classList.remove('border-primary', 'bg-light');
                const files = Array.from(e.dataTransfer.files);
                this.handleFiles(files);
            });

            // File input change
            fileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files);
                this.handleFiles(files);
                e.target.value = ''; // Reset input
            });
        }

        handleFiles(files) {
            // Check max files limit
            if (this.uploadedFiles.length + files.length > this.options.maxFiles) {
                UIUtils.showError(`Maximum ${this.options.maxFiles} files allowed`);
                return;
            }

            files.forEach(file => {
                // Validate file size
                if (file.size > this.options.maxFileSize) {
                    UIUtils.showError(`File "${file.name}" exceeds maximum size of ${this.formatFileSize(this.options.maxFileSize)}`);
                    return;
                }

                // Validate file type
                if (!this.isValidFileType(file)) {
                    UIUtils.showError(`File type not allowed: ${file.name}`);
                    return;
                }

                this.uploadFile(file);
            });
        }

        isValidFileType(file) {
            return this.options.acceptedTypes.some(type => {
                if (type.startsWith('.')) {
                    return file.name.toLowerCase().endsWith(type.toLowerCase());
                } else if (type.includes('*')) {
                    const pattern = type.replace('*', '.*');
                    return new RegExp(pattern).test(file.type);
                }
                return file.type === type;
            });
        }

        async uploadFile(file) {
            const fileId = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            
            // Add file to list with pending status
            const fileItem = {
                id: fileId,
                name: file.name,
                size: file.size,
                type: file.type,
                status: 'uploading',
                progress: 0
            };
            this.uploadedFiles.push(fileItem);
            this.renderFileItem(fileItem);

            try {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('entityType', this.options.entityType);
                if (this.options.entityId) {
                    formData.append('entityId', this.options.entityId);
                }

                // Upload file with progress tracking
                const response = await this.uploadWithProgress(formData, fileId);
                
                // Update file item with server response
                const uploadedIndex = this.uploadedFiles.findIndex(f => f.id === fileId);
                if (uploadedIndex !== -1) {
                    this.uploadedFiles[uploadedIndex] = {
                        ...fileItem,
                        id: response.id || fileId,
                        url: response.url,
                        status: 'uploaded',
                        progress: 100
                    };
                    this.renderFileItem(this.uploadedFiles[uploadedIndex]);
                }

                if (this.options.onUpload) {
                    this.options.onUpload(this.uploadedFiles[uploadedIndex]);
                }

                UIUtils.showSuccess(`File "${file.name}" uploaded successfully`);
            } catch (error) {
                console.error('Upload error:', error);
                const fileIndex = this.uploadedFiles.findIndex(f => f.id === fileId);
                if (fileIndex !== -1) {
                    this.uploadedFiles[fileIndex].status = 'error';
                    this.renderFileItem(this.uploadedFiles[fileIndex]);
                }
                UIUtils.showError(`Failed to upload "${file.name}"`);
            }
        }

        uploadWithProgress(formData, fileId) {
            return new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                
                xhr.upload.addEventListener('progress', (e) => {
                    if (e.lengthComputable) {
                        const progress = Math.round((e.loaded / e.total) * 100);
                        const fileIndex = this.uploadedFiles.findIndex(f => f.id === fileId);
                        if (fileIndex !== -1) {
                            this.uploadedFiles[fileIndex].progress = progress;
                            this.updateProgress(fileId, progress);
                        }
                    }
                });

                xhr.addEventListener('load', () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve(JSON.parse(xhr.responseText));
                    } else {
                        reject(new Error(`Upload failed with status ${xhr.status}`));
                    }
                });

                xhr.addEventListener('error', () => reject(new Error('Upload failed')));

                const token = localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN);
                xhr.open('POST', HSE_CONFIG.API_BASE_URL + HSE_CONFIG.API.FILES.UPLOAD);
                xhr.setRequestHeader('Authorization', `Bearer ${token}`);
                xhr.send(formData);
            });
        }

        renderExistingFiles() {
            this.uploadedFiles.forEach(file => {
                this.renderFileItem(file);
            });
        }

        renderFileItem(file) {
            const listContainer = document.getElementById(`${this.container.id}_list`);
            let fileElement = document.getElementById(`file_${file.id}`);

            if (!fileElement) {
                fileElement = document.createElement('div');
                fileElement.id = `file_${file.id}`;
                fileElement.className = 'file-item card mb-2';
                listContainer.appendChild(fileElement);
            }

            const statusIcon = this.getStatusIcon(file.status);
            const fileIcon = this.getFileIcon(file.type || file.name);
            const progressBar = file.status === 'uploading' ? 
                `<div class="progress mt-2" style="height: 4px;">
                    <div class="progress-bar progress-bar-striped progress-bar-animated" 
                        id="progress_${file.id}"
                        role="progressbar" 
                        style="width: ${file.progress || 0}%">
                    </div>
                </div>` : '';

            fileElement.innerHTML = `
                <div class="card-body p-3">
                    <div class="d-flex align-items-center">
                        <div class="flex-shrink-0">
                            <i class="${fileIcon}" style="font-size: 32px;"></i>
                        </div>
                        <div class="flex-grow-1 ms-3">
                            <h6 class="mb-1">${file.name}</h6>
                            <p class="text-muted mb-0 small">
                                ${this.formatFileSize(file.size)}
                                <span class="ms-2">${statusIcon}</span>
                            </p>
                            ${progressBar}
                        </div>
                        <div class="flex-shrink-0">
                            ${file.status === 'uploaded' ? `
                                <button type="button" class="btn btn-sm btn-light me-1" onclick="fileUpload_${this.container.id}.previewFile('${file.id}')">
                                    <i class="ri-eye-line"></i>
                                </button>
                                <button type="button" class="btn btn-sm btn-light me-1" onclick="fileUpload_${this.container.id}.downloadFile('${file.id}')">
                                    <i class="ri-download-line"></i>
                                </button>
                                <button type="button" class="btn btn-sm btn-danger" onclick="fileUpload_${this.container.id}.deleteFile('${file.id}')">
                                    <i class="ri-delete-bin-line"></i>
                                </button>
                            ` : file.status === 'error' ? `
                                <button type="button" class="btn btn-sm btn-danger" onclick="fileUpload_${this.container.id}.removeFile('${file.id}')">
                                    <i class="ri-close-line"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }

        updateProgress(fileId, progress) {
            const progressBar = document.getElementById(`progress_${fileId}`);
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
        }

        getStatusIcon(status) {
            switch (status) {
                case 'uploading':
                    return '<span class="badge bg-info">Uploading...</span>';
                case 'uploaded':
                    return '<span class="badge bg-success">Uploaded</span>';
                case 'error':
                    return '<span class="badge bg-danger">Error</span>';
                default:
                    return '';
            }
        }

        getFileIcon(typeOrName) {
            const name = typeOrName.toLowerCase();
            if (name.includes('image') || name.match(/\.(jpg|jpeg|png|gif|bmp|svg)$/)) {
                return 'ri-image-2-line text-primary';
            } else if (name.includes('pdf') || name.endsWith('.pdf')) {
                return 'ri-file-pdf-line text-danger';
            } else if (name.match(/\.(doc|docx)$/)) {
                return 'ri-file-word-2-line text-primary';
            } else if (name.match(/\.(xls|xlsx)$/)) {
                return 'ri-file-excel-2-line text-success';
            } else {
                return 'ri-file-3-line text-muted';
            }
        }

        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        }

        async previewFile(fileId) {
            const file = this.uploadedFiles.find(f => f.id == fileId);
            if (!file || !file.url) return;

            // For images, show in modal
            if (file.type && file.type.startsWith('image/')) {
                this.showImagePreview(file);
            } else {
                // For other files, open in new tab
                window.open(HSE_CONFIG.API_BASE_URL + HSE_CONFIG.API.FILES.BY_ID(file.id), '_blank');
            }
        }

        showImagePreview(file) {
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${file.name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body text-center">
                            <img src="${HSE_CONFIG.API_BASE_URL}${file.url}" class="img-fluid" alt="${file.name}">
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            const bsModal = new bootstrap.Modal(modal);
            bsModal.show();
            modal.addEventListener('hidden.bs.modal', () => modal.remove());
        }

        async downloadFile(fileId) {
            const file = this.uploadedFiles.find(f => f.id == fileId);
            if (!file) return;

            try {
                const token = localStorage.getItem(HSE_CONFIG.STORAGE_KEYS.JWT_TOKEN);
                const response = await fetch(HSE_CONFIG.API_BASE_URL + HSE_CONFIG.API.FILES.DOWNLOAD(file.id), {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) throw new Error('Download failed');

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = file.name;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } catch (error) {
                console.error('Download error:', error);
                UIUtils.showError('Failed to download file');
            }
        }

        async deleteFile(fileId) {
            const result = await Swal.fire({
                title: 'Delete File',
                html: '<p class="mb-0">Are you sure you want to delete this file?</p>',
                icon: 'warning',
                iconColor: '#f46a6a',
                showCancelButton: true,
                confirmButtonColor: '#f46a6a',
                cancelButtonColor: '#74788d',
                confirmButtonText: '<i class="bx bx-trash me-1"></i> Yes, Delete',
                cancelButtonText: '<i class="bx bx-x me-1"></i> Cancel',
                customClass: {
                    confirmButton: 'btn btn-danger btn-lg px-4',
                    cancelButton: 'btn btn-secondary btn-lg px-4'
                },
                reverseButtons: true
            });
            
            if (!result.isConfirmed) return;

            try {
                await ApiUtils.delete(HSE_CONFIG.API.FILES.DELETE(fileId));
                this.removeFile(fileId);
                
                if (this.options.onDelete) {
                    this.options.onDelete(fileId);
                }

                UIUtils.showSuccess('File deleted successfully');
            } catch (error) {
                console.error('Delete error:', error);
                UIUtils.showError('Failed to delete file');
            }
        }

        removeFile(fileId) {
            const fileIndex = this.uploadedFiles.findIndex(f => f.id == fileId);
            if (fileIndex !== -1) {
                this.uploadedFiles.splice(fileIndex, 1);
                const fileElement = document.getElementById(`file_${fileId}`);
                if (fileElement) {
                    fileElement.remove();
                }
            }
        }

        getFiles() {
            return this.uploadedFiles.filter(f => f.status === 'uploaded');
        }

        reset() {
            this.uploadedFiles = [];
            const listContainer = document.getElementById(`${this.container.id}_list`);
            if (listContainer) {
                listContainer.innerHTML = '';
            }
        }
    }

    // Make FileUploadComponent available globally
    window.FileUploadComponent = FileUploadComponent;

})();
