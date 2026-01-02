# File Upload Component - Usage Guide

## Overview
The File Upload Component is a reusable, feature-rich file upload solution for the HSE Management System. It supports drag-and-drop, file validation, progress tracking, preview, and file management.

## Features
- **Drag and Drop**: Intuitive drag-and-drop interface
- **File Validation**: Size and type validation
- **Progress Tracking**: Real-time upload progress
- **File Preview**: Preview images and other files
- **File Management**: Download and delete uploaded files
- **Multiple Files**: Support for multiple file uploads
- **Existing Files**: Load and manage existing files

## Basic Usage

### 1. Add Container to HTML
```html
<div id="fileUploadContainer"></div>
```

### 2. Initialize Component in JavaScript
```javascript
const fileUpload = new FileUploadComponent('fileUploadContainer', {
    maxFiles: 5,
    maxFileSize: 10485760, // 10MB
    acceptedTypes: ['image/*', 'application/pdf', '.doc', '.docx'],
    multiple: true,
    entityType: 'incident',
    entityId: incidentId,
    onUpload: function(file) {
        console.log('File uploaded:', file);
    },
    onDelete: function(fileId) {
        console.log('File deleted:', fileId);
    }
});

// Store reference for global access
window.fileUpload_fileUploadContainer = fileUpload;
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxFiles` | Number | 5 | Maximum number of files allowed |
| `maxFileSize` | Number | 10485760 (10MB) | Maximum file size in bytes |
| `acceptedTypes` | Array | ['image/*', 'application/pdf', '.doc', '.docx', '.xls', '.xlsx'] | Allowed file types |
| `multiple` | Boolean | true | Allow multiple file selection |
| `entityType` | String | 'general' | Type of entity (incident, inspection, etc.) |
| `entityId` | String/Number | null | ID of the entity |
| `onUpload` | Function | null | Callback function after successful upload |
| `onDelete` | Function | null | Callback function after successful deletion |
| `existingFiles` | Array | [] | Array of existing files to display |

## API Methods

### `getFiles()`
Returns array of successfully uploaded files.
```javascript
const uploadedFiles = fileUpload.getFiles();
```

### `reset()`
Clears all uploaded files from the UI.
```javascript
fileUpload.reset();
```

### `previewFile(fileId)`
Opens file preview (images in modal, others in new tab).
```javascript
fileUpload.previewFile('12345');
```

### `downloadFile(fileId)`
Downloads the specified file.
```javascript
fileUpload.downloadFile('12345');
```

### `deleteFile(fileId)`
Deletes the specified file (with confirmation).
```javascript
fileUpload.deleteFile('12345');
```

## Integration Examples

### Example 1: Incident Evidence Upload
```javascript
// In incident-detail.html
const evidenceUpload = new FileUploadComponent('incidentEvidence', {
    maxFiles: 10,
    maxFileSize: 20971520, // 20MB
    acceptedTypes: ['image/*', 'application/pdf'],
    entityType: 'incident',
    entityId: currentIncidentId,
    existingFiles: incident.attachments || [],
    onUpload: function(file) {
        // Refresh incident data or update UI
        console.log('Evidence uploaded:', file);
    }
});
window.fileUpload_incidentEvidence = evidenceUpload;
```

### Example 2: Inspection Photos
```javascript
// In inspection-detail.html
const inspectionPhotos = new FileUploadComponent('inspectionPhotos', {
    maxFiles: 20,
    acceptedTypes: ['image/*'],
    entityType: 'inspection',
    entityId: inspectionId,
    onUpload: function(file) {
        UIUtils.showSuccess('Photo uploaded successfully');
    }
});
window.fileUpload_inspectionPhotos = inspectionPhotos;
```

### Example 3: Environmental Data Documents
```javascript
// In environmental-data-detail.html
const documentsUpload = new FileUploadComponent('environmentalDocs', {
    maxFiles: 5,
    acceptedTypes: ['application/pdf', '.doc', '.docx', '.xls', '.xlsx'],
    entityType: 'environmental',
    entityId: dataId,
    existingFiles: environmentalData.documents || []
});
window.fileUpload_environmentalDocs = documentsUpload;
```

### Example 4: Form Integration with Existing Files
```javascript
// Load existing files when editing
async function loadIncidentDetails(id) {
    const incident = await ApiUtils.get(HSE_CONFIG.API.INCIDENTS.BY_ID(id));
    
    // Initialize file upload with existing files
    const fileUpload = new FileUploadComponent('fileUploadContainer', {
        entityType: 'incident',
        entityId: id,
        existingFiles: incident.attachments.map(file => ({
            id: file.id,
            name: file.fileName,
            size: file.fileSize,
            type: file.fileType,
            url: file.filePath,
            status: 'uploaded'
        }))
    });
}
```

## File Object Structure

Uploaded files have the following structure:
```javascript
{
    id: '12345',              // File ID from server
    name: 'evidence.jpg',     // File name
    size: 1024000,            // File size in bytes
    type: 'image/jpeg',       // MIME type
    url: '/uploads/...',      // File URL
    status: 'uploaded',       // Status: 'uploading', 'uploaded', 'error'
    progress: 100             // Upload progress (0-100)
}
```

## Styling

The component uses Bootstrap 5 classes and custom styles. You can customize appearance by targeting these classes:

```css
.file-upload-wrapper { }
.file-upload-zone { }
.file-upload-list { }
.file-item { }
```

## Backend Integration

The component expects these API endpoints (defined in `config.js`):

- `POST /api/files/upload` - Upload file
  - Accepts FormData with `file`, `entityType`, `entityId`
  - Returns: `{ id, url, fileName, fileSize, fileType }`

- `GET /api/files/:id` - Get file details
- `GET /api/files/:id/download` - Download file
- `DELETE /api/files/:id` - Delete file

## Error Handling

The component handles these validation errors:
- Maximum files exceeded
- File size too large
- Invalid file type
- Upload failures

Errors are displayed using `UIUtils.showError()`.

## Browser Compatibility

- Modern browsers with File API support
- Drag and drop requires HTML5 support
- Works with IE11+ (with polyfills)

## Notes

- Always store the component reference globally for button click handlers
- Use unique container IDs when multiple instances are on the same page
- Clean up component when navigating away to prevent memory leaks
- File validation happens client-side; always validate server-side too
