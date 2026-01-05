/*
 * HSE Management System - UI Utilities
 * Common UI functions for alerts, toasts, loading states, etc.
 */

const UIUtils = (function() {
    'use strict';

    // Show loading spinner
    function showLoading(button) {
        if (!button) return;
        
        button.disabled = true;
        const originalText = button.innerHTML;
        button.setAttribute('data-original-text', originalText);
        button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Loading...';
    }

    // Hide loading spinner
    function hideLoading(button) {
        if (!button) return;
        
        button.disabled = false;
        const originalText = button.getAttribute('data-original-text');
        if (originalText) {
            button.innerHTML = originalText;
        }
    }

    // Show toast notification
    function showToast(message, type = 'success') {
        const bgClass = {
            'success': 'bg-success',
            'error': 'bg-danger',
            'warning': 'bg-warning',
            'info': 'bg-info'
        }[type] || 'bg-success';

        const toastHtml = `
            <div class="toast align-items-center text-white ${bgClass} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;

        // Get or create toast container
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'position-fixed top-0 end-0 p-3';
            container.style.zIndex = '9999';
            document.body.appendChild(container);
        }

        // Add toast
        container.insertAdjacentHTML('beforeend', toastHtml);
        
        // Show toast
        const toastElement = container.lastElementChild;
        const toast = new bootstrap.Toast(toastElement, {
            autohide: true,
            delay: 5000
        });
        toast.show();

        // Remove from DOM after hidden
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }

    // Show success message
    function showSuccess(message) {
        showToast(message, 'success');
    }

    // Show error message
    function showError(message) {
        showToast(message, 'error');
    }

    // Show warning message
    function showWarning(message) {
        showToast(message, 'warning');
    }

    // Show info message
    function showInfo(message) {
        showToast(message, 'info');
    }

    // Show confirmation dialog
    async function confirm(message, callback) {
        const result = await Swal.fire({
            title: 'Confirmation',
            html: `<p class="mb-0">${message}</p>`,
            icon: 'question',
            iconColor: '#556ee6',
            showCancelButton: true,
            confirmButtonColor: '#556ee6',
            cancelButtonColor: '#74788d',
            confirmButtonText: '<i class="bx bx-check me-1"></i> Yes',
            cancelButtonText: '<i class="bx bx-x me-1"></i> Cancel',
            customClass: {
                confirmButton: 'btn btn-primary btn-lg px-4',
                cancelButton: 'btn btn-secondary btn-lg px-4'
            },
            reverseButtons: true
        });
        
        if (result.isConfirmed && callback) {
            callback();
        }
        
        return result.isConfirmed;
    }

    // Format date
    function formatDate(dateString, format = 'short') {
        if (!dateString) {
            return 'N/A';
        }
        
        const date = new Date(dateString);
        
        // Check if date is valid
        if (isNaN(date.getTime())) {
            return 'N/A';
        }
        
        switch (format) {
            case 'short':
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            case 'long':
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            case 'time':
                return date.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
            case 'relative':
                return timeAgo(dateString);
            default:
                return date.toLocaleDateString();
        }
    }

    // Format time ago
    function timeAgo(dateString) {
        if (!dateString) {
            return 'N/A';
        }
        
        const date = new Date(dateString);
        
        // Check if date is valid
        if (isNaN(date.getTime())) {
            return 'N/A';
        }
        
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60,
            second: 1
        };

        for (const [key, value] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / value);
            if (interval >= 1) {
                return interval === 1 ? `1 ${key} ago` : `${interval} ${key}s ago`;
            }
        }

        return 'just now';
    }

    // Get severity badge color
    function getSeverityColor(severity) {
        const colors = {
            'LOW': 'success',
            'MEDIUM': 'warning',
            'HIGH': 'danger',
            'CRITICAL': 'dark'
        };
        return colors[severity] || 'secondary';
    }

    // Get status badge color
    function getStatusColor(status) {
        const colors = {
            'OPEN': 'primary',
            'IN_PROGRESS': 'warning',
            'CLOSED': 'success',
            'INVESTIGATING': 'info',
            'COMPLETED': 'success',
            'PENDING': 'warning',
            'SCHEDULED': 'info',
            'APPROVED': 'success',
            'REJECTED': 'danger'
        };
        return colors[status] || 'secondary';
    }

    // Get type badge color
    function getTypeColor(type) {
        const colors = {
            'INJURY': 'danger',
            'NEAR_MISS': 'warning',
            'PROPERTY_DAMAGE': 'info',
            'ENVIRONMENTAL': 'success',
            'OTHER': 'secondary',
            'SAFETY': 'danger',
            'ENVIRONMENTAL': 'success',
            'QUALITY': 'primary',
            'EMISSION': 'warning',
            'WASTE': 'dark',
            'WATER': 'info',
            'ENERGY': 'primary'
        };
        return colors[type] || 'secondary';
    }

    // Validate form
    function validateForm(formId) {
        const form = document.getElementById(formId);
        
        if (!form) return false;
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return false;
        }
        
        return true;
    }

    // Reset form validation
    function resetFormValidation(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.classList.remove('was-validated');
        }
    }

    // Build pagination
    function buildPagination(containerId, currentPage, totalPages, onPageChange) {
        const container = document.getElementById(containerId);
        if (!container) return;

        let html = '<ul class="pagination pagination-rounded mb-0">';

        // Previous button
        html += `
            <li class="page-item ${currentPage === 0 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}" ${currentPage === 0 ? 'tabindex="-1"' : ''}>
                    <i class="mdi mdi-chevron-left"></i>
                </a>
            </li>
        `;

        // Page numbers
        const maxVisiblePages = 5;
        let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(0, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i + 1}</a>
                </li>
            `;
        }

        // Next button
        html += `
            <li class="page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}" ${currentPage === totalPages - 1 ? 'tabindex="-1"' : ''}>
                    <i class="mdi mdi-chevron-right"></i>
                </a>
            </li>
        `;

        html += '</ul>';

        container.innerHTML = html;

        // Add click listeners
        container.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(link.getAttribute('data-page'));
                if (page >= 0 && page < totalPages && page !== currentPage) {
                    onPageChange(page);
                }
            });
        });
    }

    // Truncate text
    function truncate(text, length = 50) {
        if (!text) return '';
        return text.length > length ? text.substring(0, length) + '...' : text;
    }

    // Public API
    return {
        showLoading,
        hideLoading,
        showToast,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        confirm,
        formatDate,
        timeAgo,
        getSeverityColor,
        getStatusColor,
        getTypeColor,
        validateForm,
        resetFormValidation,
        buildPagination,
        truncate
    };
})();

// Make available globally
window.UIUtils = UIUtils;
