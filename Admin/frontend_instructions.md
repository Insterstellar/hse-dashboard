# 🎯 HSE Management Dashboard - Frontend Integration Instructions

## 📋 Overview
This document provides comprehensive instructions for integrating the existing Bootstrap admin template with the HSE Management System backend. The goal is to create a fully functional, role-based dashboard that communicates seamlessly with the Spring Boot REST API.

---

## 🔗 Backend Configuration

### Base URL
```
Development: http://localhost:8081
Production: https://your-domain.com
```

### Authentication
All API requests (except login, access request) require JWT token in header:
```javascript
headers: {
  'Authorization': 'Bearer YOUR_JWT_TOKEN',
  'Content-Type': 'application/json'
}
```

### Default Admin Credentials
```
Email: admin@hseapp.com
Password: Admin@123
```
**⚠️ Change this password immediately after first login**

---

## 🎨 Template Design Guidelines

### DO NOT:
- Delete any existing template pages
- Change the core Bootstrap structure
- Remove template's CSS files
- Alter the template's responsive grid system

### MUST MAINTAIN:
- Typography styles
- Card components structure
- Table styles and pagination
- Chart library integrations (ApexCharts, ChartJS)
- Button styles and variants
- Form element designs
- Breadcrumb navigation
- Modal and off-canvas patterns
- Light/Dark theme support
- RTL layout support
- Mobile responsiveness

### APPROACH:
- Repurpose existing template pages for HSE features
- Hide unused sections with `.d-none` or custom `.template-unused` class
- Follow template's spacing (margins, padding, gutters)
- Use template's color variables for consistency
- Leverage template's JavaScript utilities

---

## 🗂️ Sidebar Navigation Structure

Replace the template sidebar with the following HSE-specific structure:

```html
<!-- MAIN -->
<li class="nav-item">
  <a href="dashboard.html" class="nav-link">
    <i class="ri-dashboard-line"></i>
    <span>Dashboard</span>
  </a>
</li>

<!-- HSE OPERATIONS -->
<li class="nav-header">HSE OPERATIONS</li>

<li class="nav-item">
  <a href="incidents.html" class="nav-link">
    <i class="ri-alarm-warning-line"></i>
    <span>Incidents</span>
  </a>
</li>

<li class="nav-item">
  <a href="corrective-actions.html" class="nav-link">
    <i class="ri-task-line"></i>
    <span>Corrective Actions</span>
  </a>
</li>

<li class="nav-item">
  <a href="inspections.html" class="nav-link">
    <i class="ri-file-list-3-line"></i>
    <span>Inspections</span>
  </a>
</li>

<li class="nav-item">
  <a href="risk-assessments.html" class="nav-link">
    <i class="ri-shield-check-line"></i>
    <span>Risk Assessments</span>
  </a>
</li>

<!-- ENVIRONMENTAL -->
<li class="nav-header">ENVIRONMENTAL</li>

<li class="nav-item">
  <a href="environmental-data.html" class="nav-link">
    <i class="ri-leaf-line"></i>
    <span>Environmental Data</span>
  </a>
</li>

<!-- ANALYTICS & REPORTS -->
<li class="nav-header">ANALYTICS & REPORTS</li>

<li class="nav-item">
  <a href="reports.html" class="nav-link">
    <i class="ri-file-chart-line"></i>
    <span>Reports</span>
  </a>
</li>

<li class="nav-item">
  <a href="analytics.html" class="nav-link">
    <i class="ri-bar-chart-box-line"></i>
    <span>Analytics</span>
  </a>
</li>

<!-- ADMIN ZONE (Visible only to ADMIN role) -->
<li class="nav-header role-admin">ADMIN ZONE</li>

<li class="nav-item role-admin">
  <a href="users.html" class="nav-link">
    <i class="ri-user-settings-line"></i>
    <span>User Management</span>
  </a>
</li>

<li class="nav-item role-admin">
  <a href="access-requests.html" class="nav-link">
    <i class="ri-user-add-line"></i>
    <span>Access Requests</span>
  </a>
</li>

<li class="nav-item role-admin">
  <a href="audit-log.html" class="nav-link">
    <i class="ri-history-line"></i>
    <span>Audit Log</span>
  </a>
</li>
```

---

## 👤 Role-Based Access Control

### User Roles
1. **WORKER** - Mobile-only access, view assigned tasks
2. **SUPERVISOR** - Web access, create/manage incidents, inspections
3. **EHS_OFFICER** - Full HSE operations access
4. **ADMIN** - Complete system access

### Frontend Implementation
```css
/* Hide elements based on role */
.role-admin { display: none; }
.role-ehs { display: none; }
.role-supervisor { display: none; }
.role-worker { display: none; }
```

```javascript
// On login success, store user role
const userRole = response.user.role; // 'ADMIN', 'EHS_OFFICER', 'SUPERVISOR', 'WORKER'
localStorage.setItem('userRole', userRole);

// Show/hide elements based on role
document.querySelectorAll('.role-admin').forEach(el => {
  el.style.display = (userRole === 'ADMIN') ? 'block' : 'none';
});

document.querySelectorAll('.role-ehs').forEach(el => {
  el.style.display = (['ADMIN', 'EHS_OFFICER'].includes(userRole)) ? 'block' : 'none';
});

document.querySelectorAll('.role-supervisor').forEach(el => {
  el.style.display = (['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'].includes(userRole)) ? 'block' : 'none';
});
```

---

## 🔐 Authentication Flow

### 1. Login Page (login.html)
Use template's existing authentication page.

**API Endpoint:** `POST /api/auth/login`

```javascript
async function login(email, password) {
  try {
    const response = await fetch('http://localhost:8081/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    
    const data = await response.json();
    
    // Store authentication data
    localStorage.setItem('jwtToken', data.token);
    localStorage.setItem('userId', data.user.id);
    localStorage.setItem('userName', data.user.name);
    localStorage.setItem('userRole', data.user.role);
    localStorage.setItem('userEmail', data.user.email);
    
    // Redirect to dashboard
    window.location.href = 'dashboard.html';
    
  } catch (error) {
    console.error('Login failed:', error);
    alert('Login failed: ' + error.message);
  }
}

// Form submission
document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  login(email, password);
});
```

### 2. Logout Functionality

**API Endpoint:** `POST /api/auth/logout`

```javascript
async function logout() {
  const token = localStorage.getItem('jwtToken');
  
  try {
    await fetch('http://localhost:8081/api/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // Clear local storage
    localStorage.clear();
    
    // Redirect to login
    window.location.href = 'login.html';
  }
}
```

### 3. Protected Pages
Add this script to every protected page:

```javascript
// Check authentication on page load
(function checkAuth() {
  const token = localStorage.getItem('jwtToken');
  
  if (!token) {
    window.location.href = 'login.html';
    return;
  }
  
  // Verify token is still valid
  fetch('http://localhost:8081/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Token expired');
    }
  })
  .catch(() => {
    localStorage.clear();
    window.location.href = 'login.html';
  });
})();
```

---

## 📊 Dashboard Page (dashboard.html)

### Template to Use
Repurpose the template's E-commerce/Sales dashboard

### API Endpoint
`GET /api/dashboard/stats`

### Response Structure
```json
{
  "incidentStats": {
    "total": 150,
    "open": 25,
    "closed": 125
  },
  "correctiveActionStats": {
    "open": 30,
    "completed": 70
  },
  "inspectionStats": {
    "pending": 15,
    "completed": 85
  },
  "environmentalStats": {
    "totalRecords": 200
  },
  "recentIncidents": [
    {
      "id": "inc-001",
      "title": "Near Miss - Loading Area",
      "type": "NEAR_MISS",
      "severity": "MEDIUM",
      "status": "OPEN",
      "reportedAt": "2025-12-10T10:30:00",
      "location": "Warehouse A"
    }
  ],
  "overdueCAPAs": [
    {
      "id": "capa-001",
      "title": "Install Safety Barriers",
      "dueDate": "2025-12-08",
      "assignedTo": "John Doe",
      "status": "IN_PROGRESS"
    }
  ]
}
```

### Implementation
```javascript
async function loadDashboard() {
  const token = localStorage.getItem('jwtToken');
  
  try {
    const response = await fetch('http://localhost:8081/api/dashboard/stats', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    // Update statistics cards
    document.getElementById('totalIncidents').textContent = data.incidentStats.total;
    document.getElementById('openIncidents').textContent = data.incidentStats.open;
    document.getElementById('openCAPAs').textContent = data.correctiveActionStats.open;
    document.getElementById('pendingInspections').textContent = data.inspectionStats.pending;
    
    // Populate recent incidents table
    populateRecentIncidents(data.recentIncidents);
    
    // Populate overdue CAPAs
    populateOverdueCAPAs(data.overdueCAPAs);
    
    // Load charts
    loadIncidentTrendChart();
    loadStatusDistributionChart();
    
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

function populateRecentIncidents(incidents) {
  const tbody = document.getElementById('recentIncidentsTable');
  tbody.innerHTML = '';
  
  incidents.forEach(incident => {
    const row = `
      <tr>
        <td><a href="incident-detail.html?id=${incident.id}">${incident.id}</a></td>
        <td>${incident.title}</td>
        <td><span class="badge bg-${getSeverityColor(incident.severity)}">${incident.severity}</span></td>
        <td><span class="badge bg-${getStatusColor(incident.status)}">${incident.status}</span></td>
        <td>${formatDate(incident.reportedAt)}</td>
        <td>${incident.location}</td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

function getSeverityColor(severity) {
  const colors = {
    'LOW': 'success',
    'MEDIUM': 'warning',
    'HIGH': 'danger',
    'CRITICAL': 'dark'
  };
  return colors[severity] || 'secondary';
}

function getStatusColor(status) {
  const colors = {
    'OPEN': 'primary',
    'IN_PROGRESS': 'warning',
    'CLOSED': 'success',
    'INVESTIGATING': 'info'
  };
  return colors[status] || 'secondary';
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Load on page ready
document.addEventListener('DOMContentLoaded', loadDashboard);
```

### Charts Implementation

```javascript
// Incident Trend Chart (Line Chart)
function loadIncidentTrendChart() {
  const options = {
    series: [{
      name: 'Incidents',
      data: [10, 15, 12, 18, 22, 20, 25, 23, 28, 30, 27, 32]
    }],
    chart: {
      type: 'line',
      height: 300,
      toolbar: { show: false }
    },
    xaxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    },
    colors: ['#0d6efd']
  };
  
  const chart = new ApexCharts(document.querySelector("#incidentTrendChart"), options);
  chart.render();
}

// Status Distribution Chart (Donut Chart)
function loadStatusDistributionChart() {
  const options = {
    series: [25, 30, 125],
    labels: ['Open', 'In Progress', 'Closed'],
    chart: {
      type: 'donut',
      height: 300
    },
    colors: ['#0d6efd', '#ffc107', '#198754']
  };
  
  const chart = new ApexCharts(document.querySelector("#statusDistributionChart"), options);
  chart.render();
}
```

---

## 🚨 Incidents Module

### Pages Required
1. **incidents.html** - List all incidents (use template's data table page)
2. **incident-detail.html** - View/edit incident (use template's invoice detail layout)
3. **incident-create.html** - Create new incident (use template's form wizard)

### API Endpoints

#### List Incidents
`GET /api/incidents?page=0&size=10&status=OPEN&severity=HIGH&type=INJURY`

Query Parameters:
- `page` - Page number (default: 0)
- `size` - Items per page (default: 10)
- `status` - Filter by status (OPEN, IN_PROGRESS, CLOSED, INVESTIGATING)
- `severity` - Filter by severity (LOW, MEDIUM, HIGH, CRITICAL)
- `type` - Filter by type (INJURY, NEAR_MISS, PROPERTY_DAMAGE, ENVIRONMENTAL, OTHER)

Response:
```json
{
  "content": [
    {
      "id": "inc-001",
      "title": "Slip and Fall in Cafeteria",
      "description": "Employee slipped on wet floor",
      "type": "INJURY",
      "severity": "MEDIUM",
      "status": "INVESTIGATING",
      "location": "Building A - Cafeteria",
      "reportedBy": "John Doe",
      "reportedAt": "2025-12-10T08:30:00",
      "injuryType": "MINOR",
      "affectedPerson": "Jane Smith",
      "witnessCount": 2,
      "immediateAction": "First aid provided, area cordoned off"
    }
  ],
  "totalElements": 150,
  "totalPages": 15,
  "number": 0,
  "size": 10
}
```

#### Create Incident
`POST /api/incidents`

Request Body:
```json
{
  "title": "Near Miss - Fork Lift",
  "description": "Fork lift almost hit pedestrian",
  "type": "NEAR_MISS",
  "severity": "HIGH",
  "location": "Warehouse B",
  "dateOccurred": "2025-12-10T14:30:00",
  "affectedPerson": "Mike Johnson",
  "witnessCount": 3,
  "immediateAction": "Area cleared, fork lift operator counseled"
}
```

#### Get Incident Details
`GET /api/incidents/{id}`

#### Update Incident
`PUT /api/incidents/{id}`

#### Update Status
`PATCH /api/incidents/{id}/status`

Request Body:
```json
{
  "status": "CLOSED",
  "remarks": "Investigation complete, corrective actions implemented"
}
```

#### Delete Incident
`DELETE /api/incidents/{id}`

### Implementation Example

```javascript
// incidents.html
let currentPage = 0;
const pageSize = 10;

async function loadIncidents(page = 0, filters = {}) {
  const token = localStorage.getItem('jwtToken');
  
  // Build query string
  const params = new URLSearchParams({
    page: page,
    size: pageSize,
    ...filters
  });
  
  try {
    const response = await fetch(`http://localhost:8081/api/incidents?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    // Populate table
    populateIncidentsTable(data.content);
    
    // Update pagination
    updatePagination(data.totalPages, data.number);
    
  } catch (error) {
    console.error('Error loading incidents:', error);
  }
}

function populateIncidentsTable(incidents) {
  const tbody = document.getElementById('incidentsTableBody');
  tbody.innerHTML = '';
  
  incidents.forEach(incident => {
    const row = `
      <tr>
        <td>
          <input type="checkbox" class="form-check-input" value="${incident.id}">
        </td>
        <td><a href="incident-detail.html?id=${incident.id}">${incident.id}</a></td>
        <td>${incident.title}</td>
        <td><span class="badge bg-${getTypeColor(incident.type)}">${incident.type}</span></td>
        <td><span class="badge bg-${getSeverityColor(incident.severity)}">${incident.severity}</span></td>
        <td><span class="badge bg-${getStatusColor(incident.status)}">${incident.status}</span></td>
        <td>${incident.location}</td>
        <td>${formatDate(incident.reportedAt)}</td>
        <td>
          <div class="btn-group">
            <button class="btn btn-sm btn-primary" onclick="viewIncident('${incident.id}')">
              <i class="ri-eye-line"></i>
            </button>
            <button class="btn btn-sm btn-warning" onclick="editIncident('${incident.id}')">
              <i class="ri-edit-line"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteIncident('${incident.id}')">
              <i class="ri-delete-bin-line"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

// Filter functionality
document.getElementById('applyFilters').addEventListener('click', () => {
  const filters = {
    status: document.getElementById('filterStatus').value,
    severity: document.getElementById('filterSeverity').value,
    type: document.getElementById('filterType').value
  };
  
  loadIncidents(0, filters);
});

// Delete incident
async function deleteIncident(id) {
  if (!confirm('Are you sure you want to delete this incident?')) return;
  
  const token = localStorage.getItem('jwtToken');
  
  try {
    const response = await fetch(`http://localhost:8081/api/incidents/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.ok) {
      alert('Incident deleted successfully');
      loadIncidents(currentPage);
    }
  } catch (error) {
    console.error('Error deleting incident:', error);
  }
}

// Load on page ready
document.addEventListener('DOMContentLoaded', () => loadIncidents());
```

---

## ✅ Corrective Actions Module

### API Endpoints

#### List Corrective Actions
`GET /api/corrective-actions?page=0&size=10&status=IN_PROGRESS&priority=HIGH`

#### Create Corrective Action
`POST /api/corrective-actions`

Request Body:
```json
{
  "title": "Install Safety Guards on Machinery",
  "description": "Install protective guards on all grinding machines",
  "incidentId": "inc-001",
  "assignedTo": "user-123",
  "priority": "HIGH",
  "dueDate": "2025-12-20",
  "actionType": "ENGINEERING_CONTROL"
}
```

#### Complete Corrective Action
`POST /api/corrective-actions/{id}/complete`

Request Body:
```json
{
  "completionNotes": "All safety guards installed and tested",
  "evidenceUrl": "files/capa-evidence-001.pdf"
}
```

#### Verify Corrective Action
`POST /api/corrective-actions/{id}/verify`

Request Body:
```json
{
  "verified": true,
  "verificationNotes": "Installation verified, all guards functioning properly"
}
```

---

## 🔍 Inspections Module

### API Endpoints

#### List Inspections
`GET /api/inspections?page=0&size=10&status=SCHEDULED&type=SAFETY`

#### Create Inspection
`POST /api/inspections`

Request Body:
```json
{
  "title": "Monthly Fire Safety Inspection",
  "description": "Routine fire safety equipment check",
  "type": "SAFETY",
  "location": "Building A",
  "scheduledDate": "2025-12-15T09:00:00",
  "inspectorId": "user-456"
}
```

#### Complete Inspection
`POST /api/inspections/{id}/complete`

Request Body:
```json
{
  "findings": "2 fire extinguishers expired, emergency exit signs need replacement",
  "recommendations": "Replace expired extinguishers immediately, schedule sign replacement",
  "score": 85
}
```

---

## 🛡️ Risk Assessments Module

### API Endpoints

#### List Risk Assessments
`GET /api/risk-assessments?page=0&size=10&status=OPEN&riskLevel=HIGH`

#### Create Risk Assessment
`POST /api/risk-assessments`

Request Body:
```json
{
  "title": "Working at Heights - Roof Maintenance",
  "description": "Risk assessment for roof maintenance activities",
  "activity": "Roof repairs and maintenance",
  "location": "Building C - Rooftop",
  "assessedBy": "user-789",
  "likelihood": "POSSIBLE",
  "consequence": "MAJOR",
  "controlMeasures": "Use safety harness, install guardrails, weather restrictions"
}
```

---

## 🌍 Environmental Data Module

### API Endpoints

#### List Environmental Data
`GET /api/environmental-data?page=0&size=10&type=EMISSION&startDate=2025-01-01&endDate=2025-12-31`

#### Create Environmental Record
`POST /api/environmental-data`

Request Body:
```json
{
  "type": "EMISSION",
  "value": 45.5,
  "unit": "kg CO2",
  "recordDate": "2025-12-10",
  "location": "Plant A",
  "source": "Generator 1",
  "notes": "Monthly emissions reading"
}
```

---

## 👥 User Management Module (Admin Only)

### API Endpoints

#### List Users
`GET /api/users?page=0&size=10&role=SUPERVISOR&isActive=true`

#### Create User
`POST /api/users`

Request Body:
```json
{
  "name": "John Smith",
  "email": "john.smith@company.com",
  "password": "TempPassword123!",
  "role": "SUPERVISOR",
  "department": "Operations",
  "site": "Plant A",
  "isActive": true
}
```

#### Activate/Deactivate User
`PATCH /api/users/{id}/activate`
`PATCH /api/users/{id}/deactivate`

---

## 🔔 Notifications Module

### API Endpoints

#### Get User Notifications
`GET /api/notifications?page=0&size=20`

#### Get Unread Count
`GET /api/notifications/unread-count`

#### Mark as Read
`PATCH /api/notifications/{id}/read`

#### Mark All as Read
`PATCH /api/notifications/read-all`

#### Delete Notification
`DELETE /api/notifications/{id}`

### Implementation

```javascript
// Load notifications in header
async function loadNotifications() {
  const token = localStorage.getItem('jwtToken');
  
  try {
    // Get unread count
    const countResponse = await fetch('http://localhost:8081/api/notifications/unread-count', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const count = await countResponse.json();
    document.getElementById('notificationBadge').textContent = count;
    
    // Get recent notifications
    const notifResponse = await fetch('http://localhost:8081/api/notifications?page=0&size=5', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await notifResponse.json();
    
    populateNotificationDropdown(data.content);
    
  } catch (error) {
    console.error('Error loading notifications:', error);
  }
}

// Auto-refresh every 30 seconds
setInterval(loadNotifications, 30000);
```

---

## 📄 Reports Module

### API Endpoints

#### Export Incidents to PDF
`GET /api/reports/incidents/pdf?startDate=2025-01-01&endDate=2025-12-31&status=CLOSED`

#### Export Incidents to Excel
`GET /api/reports/incidents/excel?startDate=2025-01-01&endDate=2025-12-31`

#### Export Corrective Actions to PDF
`GET /api/reports/corrective-actions/pdf?status=PENDING&priority=HIGH&startDate=2025-01-01&endDate=2025-12-31`

Query Parameters:
- `status` (optional): PENDING, IN_PROGRESS, COMPLETED, VERIFIED
- `priority` (optional): LOW, MEDIUM, HIGH, CRITICAL
- `startDate` (optional): ISO date-time
- `endDate` (optional): ISO date-time

#### Export Corrective Actions to Excel
`GET /api/reports/corrective-actions/excel?status=IN_PROGRESS&priority=CRITICAL`

#### Export Risk Assessments to PDF
`GET /api/reports/risk-assessments/pdf?status=OPEN&riskLevel=HIGH&startDate=2025-01-01&endDate=2025-12-31`

Query Parameters:
- `status` (optional): OPEN, UNDER_REVIEW, APPROVED, CLOSED
- `riskLevel` (optional): LOW, MEDIUM, HIGH, EXTREME
- `startDate` (optional): ISO date-time
- `endDate` (optional): ISO date-time

#### Export Risk Assessments to Excel
`GET /api/reports/risk-assessments/excel?riskLevel=EXTREME`

#### Export Inspections to PDF
`GET /api/reports/inspections/pdf?status=COMPLETED&type=SAFETY&startDate=2025-01-01&endDate=2025-12-31`

Query Parameters:
- `status` (optional): SCHEDULED, IN_PROGRESS, COMPLETED, OVERDUE
- `type` (optional): SAFETY, ENVIRONMENTAL, EQUIPMENT, PROCESS, COMPLIANCE, WORKPLACE
- `startDate` (optional): ISO date-time
- `endDate` (optional): ISO date-time

#### Export Inspections to Excel
`GET /api/reports/inspections/excel?type=SAFETY&status=COMPLETED`

### Implementation

```javascript
async function exportIncidentsPDF() {
  const token = localStorage.getItem('jwtToken');
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  
  try {
    const response = await fetch(
      `http://localhost:8081/api/reports/incidents/pdf?startDate=${startDate}&endDate=${endDate}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incidents-report-${startDate}-${endDate}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    
  } catch (error) {
    console.error('Error exporting PDF:', error);
  }
}

// Export Corrective Actions to PDF
async function exportCAPAPDF() {
  const token = localStorage.getItem('jwtToken');
  const status = document.getElementById('capaStatus').value;
  const priority = document.getElementById('capaPriority').value;
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (priority) params.append('priority', priority);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  try {
    const response = await fetch(
      `http://localhost:8081/api/reports/corrective-actions/pdf?${params}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `corrective-actions-report-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    
  } catch (error) {
    console.error('Error exporting CAPA PDF:', error);
  }
}

// Export Risk Assessments to Excel
async function exportRiskAssessmentsExcel() {
  const token = localStorage.getItem('jwtToken');
  const status = document.getElementById('riskStatus').value;
  const riskLevel = document.getElementById('riskLevel').value;
  
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (riskLevel) params.append('riskLevel', riskLevel);
  
  try {
    const response = await fetch(
      `http://localhost:8081/api/reports/risk-assessments/excel?${params}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk-assessments-report-${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    
  } catch (error) {
    console.error('Error exporting Risk Assessments Excel:', error);
  }
}

// Export Inspections to PDF
async function exportInspectionsPDF() {
  const token = localStorage.getItem('jwtToken');
  const status = document.getElementById('inspectionStatus').value;
  const type = document.getElementById('inspectionType').value;
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (type) params.append('type', type);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  try {
    const response = await fetch(
      `http://localhost:8081/api/reports/inspections/pdf?${params}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inspections-report-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    
  } catch (error) {
    console.error('Error exporting Inspections PDF:', error);
  }
}
```

**Sample HTML for Reports Page:**

```html
<div class="card">
  <div class="card-header">
    <h3 class="card-title">Export Reports</h3>
  </div>
  <div class="card-body">
    <!-- Incidents Reports -->
    <h5>Incident Reports</h5>
    <div class="row mb-3">
      <div class="col-md-4">
        <input type="date" class="form-control" id="incidentStartDate">
      </div>
      <div class="col-md-4">
        <input type="date" class="form-control" id="incidentEndDate">
      </div>
      <div class="col-md-4">
        <button class="btn btn-danger" onclick="exportIncidentsPDF()">
          <i class="fas fa-file-pdf"></i> Export PDF
        </button>
        <button class="btn btn-success" onclick="exportIncidentsExcel()">
          <i class="fas fa-file-excel"></i> Export Excel
        </button>
      </div>
    </div>
    
    <hr>
    
    <!-- CAPA Reports -->
    <h5>Corrective Actions Reports</h5>
    <div class="row mb-3">
      <div class="col-md-3">
        <select class="form-control" id="capaStatus">
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="VERIFIED">Verified</option>
        </select>
      </div>
      <div class="col-md-3">
        <select class="form-control" id="capaPriority">
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
      </div>
      <div class="col-md-3">
        <input type="date" class="form-control" id="capaStartDate">
      </div>
      <div class="col-md-3">
        <button class="btn btn-danger" onclick="exportCAPAPDF()">
          <i class="fas fa-file-pdf"></i> PDF
        </button>
        <button class="btn btn-success" onclick="exportCAPAExcel()">
          <i class="fas fa-file-excel"></i> Excel
        </button>
      </div>
    </div>
    
    <hr>
    
    <!-- Risk Assessment Reports -->
    <h5>Risk Assessment Reports</h5>
    <div class="row mb-3">
      <div class="col-md-4">
        <select class="form-control" id="riskStatus">
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>
      <div class="col-md-4">
        <select class="form-control" id="riskLevel">
          <option value="">All Risk Levels</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="EXTREME">Extreme</option>
        </select>
      </div>
      <div class="col-md-4">
        <button class="btn btn-danger" onclick="exportRiskPDF()">
          <i class="fas fa-file-pdf"></i> PDF
        </button>
        <button class="btn btn-success" onclick="exportRiskAssessmentsExcel()">
          <i class="fas fa-file-excel"></i> Excel
        </button>
      </div>
    </div>
    
    <hr>
    
    <!-- Inspection Reports -->
    <h5>Inspection Reports</h5>
    <div class="row mb-3">
      <div class="col-md-3">
        <select class="form-control" id="inspectionStatus">
          <option value="">All Statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="OVERDUE">Overdue</option>
        </select>
      </div>
      <div class="col-md-3">
        <select class="form-control" id="inspectionType">
          <option value="">All Types</option>
          <option value="SAFETY">Safety</option>
          <option value="ENVIRONMENTAL">Environmental</option>
          <option value="EQUIPMENT">Equipment</option>
          <option value="PROCESS">Process</option>
        </select>
      </div>
      <div class="col-md-3">
        <input type="date" class="form-control" id="inspectionStartDate">
      </div>
      <div class="col-md-3">
        <button class="btn btn-danger" onclick="exportInspectionsPDF()">
          <i class="fas fa-file-pdf"></i> PDF
        </button>
        <button class="btn btn-success" onclick="exportInspectionsExcel()">
          <i class="fas fa-file-excel"></i> Excel
        </button>
      </div>
    </div>
  </div>
</div>
```

---

## 📁 File Upload Module

### API Endpoints

#### Upload Single File
`POST /api/files/upload`

Request: multipart/form-data with field name "file"

#### Upload Multiple Files
`POST /api/files/upload-multiple`

Request: multipart/form-data with field name "files[]"

### Implementation

```javascript
async function uploadFile(fileInput) {
  const token = localStorage.getItem('jwtToken');
  const formData = new FormData();
  formData.append('file', fileInput.files[0]);
  
  try {
    const response = await fetch('http://localhost:8081/api/files/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    const data = await response.json();
    return data.url; // Return uploaded file URL
    
  } catch (error) {
    console.error('Error uploading file:', error);
  }
}

// Multiple files
async function uploadMultipleFiles(fileInput) {
  const token = localStorage.getItem('jwtToken');
  const formData = new FormData();
  
  Array.from(fileInput.files).forEach(file => {
    formData.append('files', file);
  });
  
  try {
    const response = await fetch('http://localhost:8081/api/files/upload-multiple', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    const data = await response.json();
    return data.urls; // Return array of uploaded file URLs
    
  } catch (error) {
    console.error('Error uploading files:', error);
  }
}
```

---

## 🔄 Access Requests Module (Public + Admin)

### API Endpoints

#### Submit Access Request (Public)
`POST /api/access-requests`

Request Body:
```json
{
  "name": "Jane Doe",
  "email": "jane.doe@contractor.com",
  "phoneNumber": "+1234567890",
  "company": "Contractor Services Ltd",
  "requestedRole": "SUPERVISOR",
  "department": "Operations",
  "site": "Plant B",
  "reason": "Temporary supervisor role for 3-month project",
  "employeeId": "EMP-12345"
}
```

#### List Access Requests (Admin)
`GET /api/access-requests?page=0&size=10&status=PENDING`

#### Approve Request (Admin)
`POST /api/access-requests/{id}/approve`

Request Body:
```json
{
  "approvedRole": "SUPERVISOR",
  "remarks": "Approved for project duration"
}
```

#### Reject Request (Admin)
`POST /api/access-requests/{id}/reject`

Request Body:
```json
{
  "reason": "Insufficient documentation provided"
}
```

---

## 🎨 UI/UX Best Practices

### Loading States
```html
<div class="spinner-border" role="status">
  <span class="visually-hidden">Loading...</span>
</div>
```

### Error Handling
```javascript
function showError(message) {
  const toast = `
    <div class="toast align-items-center text-white bg-danger border-0" role="alert">
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;
  document.getElementById('toastContainer').innerHTML = toast;
  new bootstrap.Toast(document.querySelector('.toast')).show();
}
```

### Success Messages
```javascript
function showSuccess(message) {
  const toast = `
    <div class="toast align-items-center text-white bg-success border-0" role="alert">
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;
  document.getElementById('toastContainer').innerHTML = toast;
  new bootstrap.Toast(document.querySelector('.toast')).show();
}
```

### Form Validation
```javascript
function validateForm(formId) {
  const form = document.getElementById(formId);
  
  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    return false;
  }
  
  return true;
}
```

---

## 📱 Mobile Responsiveness

### Worker Mobile View
- Simplified navigation
- Swipe-enabled cards
- Touch-friendly buttons (min 44px)
- Bottom navigation bar for quick access
- Offline capability consideration

### Mobile Menu Toggle
```javascript
// Handle mobile sidebar toggle
document.getElementById('menuToggle').addEventListener('click', () => {
  document.body.classList.toggle('sidebar-open');
});
```

---

## 🔒 Security Considerations

### Token Expiration Handling
```javascript
async function apiCall(url, options = {}) {
  const token = localStorage.getItem('jwtToken');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  
  if (response.status === 401) {
    // Token expired
    localStorage.clear();
    window.location.href = 'login.html';
    return;
  }
  
  return response;
}
```

### CORS Configuration
Backend already configured with:
```
cors.allowed-origins=http://localhost:3000,http://localhost:4200,http://localhost:5173
```
Add your frontend URL if different.

---

## 🧪 Testing Checklist

- [ ] Login/Logout flow works correctly
- [ ] JWT token stored and sent with requests
- [ ] Role-based UI elements show/hide properly
- [ ] All CRUD operations work (Create, Read, Update, Delete)
- [ ] Pagination works on list pages
- [ ] Filters and search work correctly
- [ ] File upload works (single and multiple)
- [ ] PDF/Excel export downloads correctly
- [ ] Notifications load and update
- [ ] Charts render with real data
- [ ] Mobile responsive on all pages
- [ ] Error messages display properly
- [ ] Loading states show during API calls
- [ ] Token expiration redirects to login

---

## 📚 Template Page Mapping

| HSE Feature | Template Page to Repurpose |
|-------------|---------------------------|
| Dashboard | E-commerce Dashboard / Sales Dashboard |
| Incidents List | Data Tables (Sorting + Search + Pagination) |
| Incident Detail | Invoice Detail Page |
| Create Incident | Form Wizard |
| Corrective Actions | Todo Dashboard / Task Manager |
| Inspections List | Data Tables |
| Create Inspection | Form Wizard + Form Layouts |
| Risk Assessments | Cards Grid + Form Layouts |
| Environmental Data | Data Tables + Charts |
| Reports | Analytics Page + Export functionality |
| User Management | User Grid / User List / User Profile |
| Access Requests | Data Tables with Actions |
| Notifications | Already in template header |
| Audit Log | Timeline Page or Data Table |

---

## 🚀 Development Workflow

1. **Setup Phase**
   - Clone/download template
   - Set up local development server
   - Configure API base URL

2. **Authentication**
   - Implement login page
   - Add JWT storage logic
   - Create auth guard for protected pages

3. **Dashboard**
   - Integrate stats API
   - Add charts with real data
   - Implement recent items lists

4. **Module by Module**
   - Start with Incidents (most critical)
   - Then Corrective Actions
   - Followed by Inspections
   - Complete remaining modules

5. **Admin Features**
   - User management
   - Access requests
   - Audit log

6. **Testing & Polish**
   - Test all API integrations
   - Mobile responsiveness
   - Cross-browser testing
   - Performance optimization

---

## 💡 Tips for Success

1. **Use Template Assets**: Don't reinvent the wheel - use existing template components
2. **Consistent Naming**: Keep consistent naming between backend DTOs and frontend variables
3. **Error Handling**: Always handle API errors gracefully
4. **Loading States**: Show spinners during API calls
5. **Validation**: Validate forms before submission
6. **Pagination**: Implement pagination for large datasets
7. **Caching**: Consider caching frequently accessed data (like user profile)
8. **Performance**: Lazy load images and charts
9. **Accessibility**: Maintain template's accessibility features (ARIA labels, keyboard navigation)
10. **Documentation**: Comment complex logic for future maintenance

---

## 📞 API Error Responses

All API errors follow this structure:
```json
{
  "timestamp": "2025-12-12T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed: Title is required",
  "path": "/api/incidents"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Server Error

---

## 🎯 Priority Implementation Order

### Phase 1 - Essential (Week 1)
1. Authentication (Login/Logout)
2. Dashboard with stats
3. Incidents list and detail view

### Phase 2 - Core Operations (Week 2)
4. Create/Edit Incidents
5. Corrective Actions module
6. Notifications

### Phase 3 - Additional Features (Week 3)
7. Inspections module
8. Risk Assessments
9. Environmental Data

### Phase 4 - Advanced (Week 4)
10. User Management (Admin)
11. Reports and Export
12. Analytics and Charts
13. Access Requests
14. Audit Log

---

## 📖 Additional Resources

- **Bootstrap 5 Docs**: https://getbootstrap.com/docs/5.3
- **ApexCharts**: https://apexcharts.com/docs
- **Fetch API**: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- **JWT.io**: https://jwt.io/ (for debugging tokens)

---

## 🎁 Phase 1 Features Completed

### ✅ Enhanced Reporting Module (December 2025)
- Corrective Actions PDF/Excel export with filters (status, priority, date range)
- Risk Assessments PDF/Excel export with filters (status, risk level, date range)
- Inspections PDF/Excel export with filters (status, type, date range)
- Total of 6 new report endpoints added

### ✅ Email Notifications (December 2025)
Automated and on-demand email notifications with HTML formatting:

**Notification Types**:
1. **Incident Reported** - Sent to reporter and EHS officers when new incident created
2. **CAPA Assignment** - Sent when corrective action is assigned to worker/supervisor
3. **CAPA Overdue** - Urgent reminder sent for overdue corrective actions
4. **Inspection Scheduled** - Sent 3 days before scheduled inspection
5. **Inspection Due Today** - Daily reminder for inspections scheduled today
6. **High/Extreme Risk Alert** - Immediate notification for high-risk assessments
7. **Weekly Summary** - Sent every Monday at 9 AM to managers with dashboard stats

**Automated Schedules**:
- `Daily 7:00 AM` - Inspection due today reminders
- `Daily 8:00 AM` - Overdue CAPA reminders + upcoming inspection alerts (3 days before)
- `Monday 9:00 AM` - Weekly summary reports to management

**Email Features**:
- Professional HTML templates with company branding
- Async/non-blocking email sending
- Role-based recipients (workers, supervisors, EHS officers, admin)
- Direct links to relevant records in emails
- SMTP configured for Gmail (configurable in application-dev.properties)

**How to Trigger Emails in Frontend**:
```javascript
// Emails are sent automatically by backend when:
// 1. Creating new incident (POST /api/incidents)
// 2. Assigning CAPA (POST /api/corrective-actions)
// 3. Creating high/extreme risk assessment (POST /api/risk-assessments with riskLevel HIGH/EXTREME)
// 4. Scheduling inspection (POST /api/inspections)

// Example: Create incident (will trigger email to reporter + admin)
async function createIncident(incidentData) {
    const response = await fetch('http://localhost:8081/api/incidents', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(incidentData)
    });
    
    if (response.ok) {
        // Email automatically sent to incident.reportedBy email and admin@hseapp.com
        alert('Incident created and notification emails sent!');
    }
}
```

**Email Service Methods Available**:
- `sendHtmlEmail(to, subject, htmlBody)` - Generic HTML email sender
- `sendIncidentReportedNotification(...)` - New incident alerts
- `sendCapaOverdueNotification(...)` - Overdue action reminders
- `sendInspectionScheduledNotification(...)` - Inspection scheduled 3 days before
- `sendInspectionDueReminder(...)` - Due today reminders
- `sendHighRiskNotification(...)` - High/extreme risk alerts
- `sendWeeklySummary(...)` - Weekly dashboard summary

**Configuration Options**:

**Option 1: Dashboard UI Configuration (Recommended for Production)**
- ✅ No code/server access needed
- ✅ Changes apply instantly (no restart)
- ✅ Test connection before saving
- ✅ Suitable for multiple organizations

**Option 2: Environment Variables (Development)**
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
app.email.from=noreply@hseapp.com
app.email.admin=admin@hseapp.com
```

---

## 🎛️ Email Configuration via Dashboard UI

### Admin Settings API Endpoints

**Base URL**: `/api/settings`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings/email` | Get current email configuration |
| POST | `/api/settings/email` | Update email settings |
| POST | `/api/settings/email/test` | Test SMTP connection |

### Dashboard Implementation

**1. Create Settings Page in Dashboard**

Add a "Settings" menu item (Admin only) that loads the email configuration form.

**2. Load Current Email Settings**

```javascript
async function loadEmailSettings() {
    const response = await fetch('http://localhost:8081/api/settings/email', {
        headers: {
            'Authorization': `Bearer ${getAuthToken()}`
        }
    });
    
    const settings = await response.json();
    
    // Populate form fields
    document.getElementById('smtp_host').value = settings.smtp_host || '';
    document.getElementById('smtp_port').value = settings.smtp_port || '587';
    document.getElementById('smtp_username').value = settings.smtp_username || '';
    document.getElementById('smtp_encryption').value = settings.smtp_encryption || 'TLS';
    document.getElementById('from_email').value = settings.from_email || 'noreply@hseapp.com';
    document.getElementById('admin_email').value = settings.admin_email || 'admin@hseapp.com';
    
    // Show configuration status
    if (settings.is_configured) {
        showMessage('✅ Email is configured and ready', 'success');
    } else {
        showMessage('⚠️ Email not configured', 'warning');
    }
}
```

**3. Save Email Settings**

```javascript
async function saveEmailSettings(formData) {
    const settings = {
        smtp_host: formData.get('smtp_host'),
        smtp_port: formData.get('smtp_port'),
        smtp_username: formData.get('smtp_username'),
        smtp_password: formData.get('smtp_password'), // Optional: leave blank to keep current
        smtp_encryption: formData.get('smtp_encryption'), // TLS or SSL
        from_email: formData.get('from_email'),
        admin_email: formData.get('admin_email')
    };
    
    const response = await fetch('http://localhost:8081/api/settings/email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify(settings)
    });
    
    const result = await response.json();
    
    if (response.ok) {
        showMessage('✅ ' + result.message, 'success');
        // Settings applied immediately - no server restart needed!
    } else {
        showMessage('❌ ' + result.message, 'error');
    }
}
```

**4. Test Email Connection**

```javascript
async function testEmailConnection() {
    const response = await fetch('http://localhost:8081/api/settings/email/test', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${getAuthToken()}`
        }
    });
    
    const result = await response.json();
    
    if (response.ok) {
        showMessage('✅ Connection successful!', 'success');
    } else {
        showMessage('❌ Connection failed. Check settings.', 'error');
    }
}
```

**5. HTML Form Structure**

```html
<div class="settings-section">
    <h3>📧 Email Configuration</h3>
    
    <form id="emailSettingsForm">
        <div class="form-group">
            <label>SMTP Host *</label>
            <input type="text" id="smtp_host" name="smtp_host" 
                   placeholder="smtp.gmail.com" required>
            <small>Example: smtp.gmail.com, smtp.office365.com</small>
        </div>
        
        <div class="form-group">
            <label>SMTP Port *</label>
            <input type="number" id="smtp_port" name="smtp_port" 
                   value="587" required>
            <small>Common: 587 (TLS), 465 (SSL)</small>
        </div>
        
        <div class="form-group">
            <label>Username/Email *</label>
            <input type="email" id="smtp_username" name="smtp_username" 
                   placeholder="your-email@gmail.com" required>
        </div>
        
        <div class="form-group">
            <label>Password *</label>
            <input type="password" id="smtp_password" name="smtp_password"
                   placeholder="Leave blank to keep current">
            <small>For Gmail: Use App Password (not regular password)</small>
        </div>
        
        <div class="form-group">
            <label>Encryption *</label>
            <select id="smtp_encryption" name="smtp_encryption" required>
                <option value="TLS" selected>TLS (Recommended)</option>
                <option value="SSL">SSL</option>
            </select>
        </div>
        
        <div class="form-group">
            <label>From Email *</label>
            <input type="email" id="from_email" name="from_email" 
                   value="noreply@hseapp.com" required>
            <small>Sender address shown in emails</small>
        </div>
        
        <div class="form-group">
            <label>Admin Email *</label>
            <input type="email" id="admin_email" name="admin_email" 
                   value="admin@hseapp.com" required>
            <small>Receives critical alerts</small>
        </div>
        
        <div class="form-actions">
            <button type="button" onclick="testEmailConnection()">
                🧪 Test Connection
            </button>
            <button type="submit">
                💾 Save Settings
            </button>
        </div>
    </form>
</div>
```

### Email Settings Flow

```
Admin → Dashboard Settings → Email Configuration
    ↓
Fill SMTP details (host, port, username, password, encryption)
    ↓
Click "Test Connection" (optional but recommended)
    ↓
Click "Save Settings" → Saved to database
    ↓
Settings active IMMEDIATELY (no restart needed!)
    ↓
Create test incident → Email sent automatically
```

### Gmail Setup Instructions (for Dashboard UI)

**Display these instructions in your dashboard:**

1. **Enable 2-Factor Authentication**
   - Go to: https://myaccount.google.com/security
   - Turn on "2-Step Verification"

2. **Generate App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - App: **Mail**
   - Device: **Other (Custom name)** → "HSE Backend"
   - Click **Generate**
   - Copy the 16-character password

3. **Enter in Dashboard**
   - SMTP Host: `smtp.gmail.com`
   - SMTP Port: `587`
   - Username: Your Gmail address
   - Password: The 16-character app password (no spaces)
   - Encryption: `TLS`

---

## 📧 Email Configuration Viewing (Non-Admin Users)

### View-Only Email Settings API

**All users except ADMIN can view email configuration in read-only mode through the web UI.**

**Endpoint**: `GET /api/settings/email`

**Access**: `ADMIN`, `EHS_OFFICER`, `SUPERVISOR`, `WORKER` (Read-only for non-admins)

**Response Structure**:
```json
{
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 587,
  "smtp_username": "hse-system@company.com",
  "smtp_encryption": "TLS",
  "from_email": "noreply@hseapp.com",
  "admin_email": "admin@hseapp.com",
  "is_configured": true,
  "last_updated": "2025-12-12T10:30:00"
}
```

**Note**: Password is NEVER returned in the response for security.

### Frontend Implementation - View Email Settings

```javascript
// For non-admin users - display email settings in read-only mode
async function displayEmailSettings() {
    const userRole = localStorage.getItem('userRole');
    
    try {
        const response = await fetch('http://localhost:8081/api/settings/email', {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        const settings = await response.json();
        
        // Check if user is admin to show edit controls
        const isAdmin = userRole === 'ADMIN';
        
        // Display settings in UI
        displayEmailConfigInfo(settings, isAdmin);
        
    } catch (error) {
        console.error('Error loading email settings:', error);
        showMessage('Failed to load email configuration', 'error');
    }
}

function displayEmailConfigInfo(settings, isEditable) {
    const container = document.getElementById('emailSettingsContainer');
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h4>📧 Email Configuration</h4>
                ${isEditable ? `
                    <button class="btn btn-primary" onclick="editEmailSettings()">
                        <i class="fas fa-edit"></i> Edit Settings
                    </button>
                ` : `
                    <span class="badge bg-info">
                        <i class="fas fa-eye"></i> View Only
                    </span>
                `}
            </div>
            <div class="card-body">
                <div class="email-config-status mb-3">
                    ${settings.is_configured ? `
                        <div class="alert alert-success">
                            <i class="fas fa-check-circle"></i> Email is configured and active
                        </div>
                    ` : `
                        <div class="alert alert-warning">
                            <i class="fas fa-exclamation-triangle"></i> Email not configured
                            ${isEditable ? ' - Click Edit to configure' : ' - Contact admin to configure'}
                        </div>
                    `}
                </div>
                
                <div class="settings-grid">
                    <div class="setting-item">
                        <label><i class="fas fa-server"></i> SMTP Host</label>
                        <div class="setting-value">${settings.smtp_host || 'Not configured'}</div>
                    </div>
                    
                    <div class="setting-item">
                        <label><i class="fas fa-network-wired"></i> SMTP Port</label>
                        <div class="setting-value">${settings.smtp_port || 'Not configured'}</div>
                    </div>
                    
                    <div class="setting-item">
                        <label><i class="fas fa-user"></i> Username</label>
                        <div class="setting-value">${settings.smtp_username || 'Not configured'}</div>
                    </div>
                    
                    <div class="setting-item">
                        <label><i class="fas fa-lock"></i> Password</label>
                        <div class="setting-value">
                            ${settings.is_configured ? '••••••••••••' : 'Not configured'}
                        </div>
                        <small class="text-muted">Password hidden for security</small>
                    </div>
                    
                    <div class="setting-item">
                        <label><i class="fas fa-shield-alt"></i> Encryption</label>
                        <div class="setting-value">
                            <span class="badge bg-${settings.smtp_encryption === 'TLS' ? 'success' : 'info'}">
                                ${settings.smtp_encryption || 'Not configured'}
                            </span>
                        </div>
                    </div>
                    
                    <div class="setting-item">
                        <label><i class="fas fa-envelope"></i> From Email</label>
                        <div class="setting-value">${settings.from_email || 'Not configured'}</div>
                        <small class="text-muted">Sender address in emails</small>
                    </div>
                    
                    <div class="setting-item">
                        <label><i class="fas fa-user-shield"></i> Admin Email</label>
                        <div class="setting-value">${settings.admin_email || 'Not configured'}</div>
                        <small class="text-muted">Receives critical alerts</small>
                    </div>
                    
                    ${settings.last_updated ? `
                        <div class="setting-item">
                            <label><i class="fas fa-clock"></i> Last Updated</label>
                            <div class="setting-value">${formatDateTime(settings.last_updated)}</div>
                        </div>
                    ` : ''}
                </div>
                
                ${isEditable ? `
                    <div class="mt-3">
                        <button class="btn btn-secondary" onclick="testEmailConnection()">
                            <i class="fas fa-flask"></i> Test Connection
                        </button>
                    </div>
                ` : ''}
                
                ${!isEditable && settings.is_configured ? `
                    <div class="alert alert-info mt-3">
                        <i class="fas fa-info-circle"></i> 
                        <strong>Note:</strong> You can view the current email configuration. 
                        Only administrators can modify these settings. 
                        Contact your system administrator if changes are needed.
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}
```

### CSS for Email Settings Display

```css
.settings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
    margin-top: 20px;
}

.setting-item {
    padding: 15px;
    background: #f8f9fa;
    border-radius: 5px;
    border-left: 3px solid #0d6efd;
}

.setting-item label {
    display: block;
    font-weight: 600;
    color: #495057;
    margin-bottom: 8px;
}

.setting-item label i {
    margin-right: 5px;
    color: #0d6efd;
}

.setting-value {
    font-size: 16px;
    color: #212529;
    word-break: break-all;
}

.setting-item small {
    display: block;
    margin-top: 5px;
}

.email-config-status {
    margin-bottom: 20px;
}

.email-config-status .alert {
    display: flex;
    align-items: center;
    gap: 10px;
}
```

### Navigation Menu Integration

Add "Email Settings" menu item to sidebar (visible to all roles):

```html
<!-- SETTINGS -->
<li class="nav-header">SETTINGS</li>

<li class="nav-item">
  <a href="email-settings.html" class="nav-link">
    <i class="ri-mail-settings-line"></i>
    <span>Email Settings</span>
    <!-- Show edit badge only for admins -->
    <span class="badge bg-warning role-admin" style="margin-left: auto;">Edit</span>
    <!-- Show view badge for non-admins -->
    <span class="badge bg-info role-non-admin" style="margin-left: auto;">View</span>
  </a>
</li>

<li class="nav-item role-admin">
  <a href="system-settings.html" class="nav-link">
    <i class="ri-settings-3-line"></i>
    <span>System Settings</span>
  </a>
</li>
```

### Complete Email Settings Page Example

**File**: `email-settings.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Settings - HSE Management</title>
    <!-- Include your template's CSS -->
</head>
<body>
    <!-- Include your template's header/sidebar -->
    
    <div class="main-content">
        <div class="page-header">
            <h1>📧 Email Configuration</h1>
            <nav aria-label="breadcrumb">
                <ol class="breadcrumb">
                    <li class="breadcrumb-item"><a href="dashboard.html">Dashboard</a></li>
                    <li class="breadcrumb-item"><a href="settings.html">Settings</a></li>
                    <li class="breadcrumb-item active">Email Settings</li>
                </ol>
            </nav>
        </div>
        
        <!-- Email Settings Container -->
        <div id="emailSettingsContainer">
            <!-- Content will be loaded here by JavaScript -->
            <div class="text-center">
                <div class="spinner-border" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p>Loading email configuration...</p>
            </div>
        </div>
        
        <!-- Edit Modal (Admin Only) -->
        <div class="modal fade" id="editEmailModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Edit Email Configuration</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="emailSettingsForm">
                            <!-- SMTP Host -->
                            <div class="mb-3">
                                <label class="form-label">SMTP Host *</label>
                                <input type="text" class="form-control" id="smtp_host" 
                                       placeholder="smtp.gmail.com" required>
                                <small class="text-muted">Example: smtp.gmail.com, smtp.office365.com</small>
                            </div>
                            
                            <!-- SMTP Port -->
                            <div class="mb-3">
                                <label class="form-label">SMTP Port *</label>
                                <input type="number" class="form-control" id="smtp_port" 
                                       value="587" required>
                                <small class="text-muted">Common: 587 (TLS), 465 (SSL)</small>
                            </div>
                            
                            <!-- Username -->
                            <div class="mb-3">
                                <label class="form-label">Username/Email *</label>
                                <input type="email" class="form-control" id="smtp_username" 
                                       placeholder="your-email@gmail.com" required>
                            </div>
                            
                            <!-- Password -->
                            <div class="mb-3">
                                <label class="form-label">Password</label>
                                <input type="password" class="form-control" id="smtp_password"
                                       placeholder="Leave blank to keep current">
                                <small class="text-muted">For Gmail: Use App Password (not regular password)</small>
                            </div>
                            
                            <!-- Encryption -->
                            <div class="mb-3">
                                <label class="form-label">Encryption *</label>
                                <select class="form-control" id="smtp_encryption" required>
                                    <option value="TLS" selected>TLS (Recommended)</option>
                                    <option value="SSL">SSL</option>
                                </select>
                            </div>
                            
                            <!-- From Email -->
                            <div class="mb-3">
                                <label class="form-label">From Email *</label>
                                <input type="email" class="form-control" id="from_email" 
                                       value="noreply@hseapp.com" required>
                                <small class="text-muted">Sender address shown in emails</small>
                            </div>
                            
                            <!-- Admin Email -->
                            <div class="mb-3">
                                <label class="form-label">Admin Email *</label>
                                <input type="email" class="form-control" id="admin_email" 
                                       value="admin@hseapp.com" required>
                                <small class="text-muted">Receives critical alerts</small>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-info" onclick="testEmailConnection()">
                            <i class="fas fa-flask"></i> Test Connection
                        </button>
                        <button type="button" class="btn btn-primary" onclick="saveEmailSettings()">
                            <i class="fas fa-save"></i> Save Settings
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Include your template's footer -->
    
    <script>
        // Load settings on page load
        document.addEventListener('DOMContentLoaded', () => {
            displayEmailSettings();
        });
        
        function editEmailSettings() {
            // Load current settings into form
            loadEmailSettingsForEdit();
            
            // Show modal
            const modal = new bootstrap.Modal(document.getElementById('editEmailModal'));
            modal.show();
        }
        
        async function loadEmailSettingsForEdit() {
            const response = await fetch('http://localhost:8081/api/settings/email', {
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
        }
        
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
                const response = await fetch('http://localhost:8081/api/settings/email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${getAuthToken()}`
                    },
                    body: JSON.stringify(settings)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    showMessage('✅ ' + result.message, 'success');
                    
                    // Close modal
                    bootstrap.Modal.getInstance(document.getElementById('editEmailModal')).hide();
                    
                    // Reload settings display
                    displayEmailSettings();
                } else {
                    showMessage('❌ ' + result.message, 'error');
                }
            } catch (error) {
                showMessage('❌ Failed to save settings: ' + error.message, 'error');
            }
        }
        
        function getAuthToken() {
            return localStorage.getItem('jwtToken');
        }
        
        function showMessage(message, type) {
            // Use your template's toast/alert system
            alert(message);
        }
        
        function formatDateTime(dateString) {
            return new Date(dateString).toLocaleString();
        }
    </script>
</body>
</html>
```

### Security Notes

1. **Password Security**: 
   - Password is NEVER returned in API responses
   - Password field allows blank submission to keep existing password
   - Only encrypted password hash stored in database

2. **Access Control**:
   - GET endpoint accessible to all authenticated users
   - POST/PUT endpoints restricted to ADMIN role only
   - Non-admin users see read-only view

3. **Audit Trail**:
   - All configuration changes logged with timestamp
   - Last updated timestamp visible to all users

---

### ✅ Dashboard Analytics API (December 2025)
Comprehensive analytics endpoints for data visualization and insights:

#### Incident Trends
`GET /api/analytics/incidents/trends?startDate=2025-01-01&endDate=2025-12-31`

**Response Structure**:
```json
{
  "monthlyData": [
    {
      "period": "2025-01",
      "count": 15
    }
  ],
  "byType": {
    "INJURY": 10,
    "NEAR_MISS": 5,
    "PROPERTY_DAMAGE": 3
  },
  "bySeverity": {
    "LOW": 5,
    "MEDIUM": 8,
    "HIGH": 4,
    "CRITICAL": 1
  },
  "byStatus": {
    "OPEN": 5,
    "CLOSED": 10,
    "INVESTIGATING": 3
  },
  "yearOverYear": {
    "currentYear": 45,
    "previousYear": 38,
    "percentageChange": 18.4,
    "trend": "INCREASING"
  }
}
```

**Frontend Integration**:
```javascript
async function loadIncidentTrends() {
    const response = await fetch('http://localhost:8081/api/analytics/incidents/trends', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    // Render line chart
    const chart = new ApexCharts(document.querySelector("#incidentTrendChart"), {
        series: [{
            name: 'Incidents',
            data: data.monthlyData.map(d => d.count)
        }],
        xaxis: {
            categories: data.monthlyData.map(d => d.period)
        },
        chart: { type: 'line', height: 300 }
    });
    chart.render();
    
    // Render pie chart for types
    const typeChart = new ApexCharts(document.querySelector("#incidentByTypeChart"), {
        series: Object.values(data.byType),
        labels: Object.keys(data.byType),
        chart: { type: 'pie', height: 300 }
    });
    typeChart.render();
}
```

#### Risk Heatmap
`GET /api/analytics/risks/heatmap`

**Response Structure**:
```json
{
  "riskByLocation": [
    {
      "location": "Warehouse A",
      "totalRisks": 15,
      "highRisks": 5,
      "criticalRisks": 2,
      "averageRiskScore": 12.5,
      "riskLevel": "HIGH"
    }
  ],
  "riskMatrix": [
    {
      "likelihood": "5",
      "consequence": "5",
      "count": 3,
      "riskLevel": "CRITICAL"
    }
  ],
  "highRiskAreas": ["Warehouse A", "Production Floor"],
  "riskLevelDistribution": {
    "LOW": 10,
    "MEDIUM": 15,
    "HIGH": 8,
    "CRITICAL": 3
  },
  "trendAnalysis": {
    "currentMonthRisks": 12,
    "previousMonthRisks": 10,
    "trend": "DETERIORATING"
  }
}
```

**Frontend Integration**:
```javascript
async function loadRiskHeatmap() {
    const response = await fetch('http://localhost:8081/api/analytics/risks/heatmap', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    // Render risk matrix heatmap
    const heatmapData = data.riskMatrix.map(cell => ({
        x: `L${cell.likelihood}`,
        y: `C${cell.consequence}`,
        value: cell.count,
        riskLevel: cell.riskLevel
    }));
    
    const heatmap = new ApexCharts(document.querySelector("#riskHeatmap"), {
        series: [{
            name: 'Risk Count',
            data: heatmapData
        }],
        chart: { type: 'heatmap', height: 400 },
        colors: ["#00E396", "#FEB019", "#FF4560", "#775DD0"]
    });
    heatmap.render();
    
    // Display high-risk areas
    document.getElementById('highRiskAreas').innerHTML = data.highRiskAreas
        .map(area => `<span class="badge bg-danger">${area}</span>`)
        .join(' ');
}
```

#### CAPA Performance
`GET /api/analytics/capa/performance`

**Response Structure**:
```json
{
  "completionMetrics": {
    "totalCAPAs": 100,
    "completedOnTime": 70,
    "completedLate": 15,
    "overdue": 15,
    "onTimeCompletionRate": 70.0,
    "averageCompletionDays": 12.5
  },
  "statusDistribution": {
    "PENDING": 20,
    "IN_PROGRESS": 30,
    "COMPLETED": 40,
    "VERIFIED": 10
  },
  "priorityDistribution": {
    "LOW": 30,
    "MEDIUM": 40,
    "HIGH": 25,
    "CRITICAL": 5
  },
  "performanceByAssignee": [
    {
      "assigneeName": "user-123",
      "assignedCount": 15,
      "completedCount": 12,
      "overdueCount": 2,
      "completionRate": 80.0,
      "averageCompletionDays": 10.5
    }
  ],
  "backlogAnalysis": {
    "totalBacklog": 50,
    "criticalBacklog": 5,
    "highPriorityBacklog": 15,
    "agingBacklog": 8,
    "backlogByPriority": {
      "HIGH": 15,
      "MEDIUM": 25,
      "LOW": 10
    }
  },
  "effectiveness": {
    "verified": 10,
    "completed": 40,
    "verificationRate": 25.0,
    "reopened": 0,
    "effectivenessRate": 20.0
  }
}
```

**Frontend Integration**:
```javascript
async function loadCapaPerformance() {
    const response = await fetch('http://localhost:8081/api/analytics/capa/performance', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    // Display KPIs
    document.getElementById('onTimeRate').textContent = 
        data.completionMetrics.onTimeCompletionRate.toFixed(1) + '%';
    document.getElementById('overdueCount').textContent = 
        data.completionMetrics.overdue;
    document.getElementById('avgCompletionDays').textContent = 
        data.completionMetrics.averageCompletionDays.toFixed(1) + ' days';
    
    // Render status distribution chart
    const statusChart = new ApexCharts(document.querySelector("#capaStatusChart"), {
        series: Object.values(data.statusDistribution),
        labels: Object.keys(data.statusDistribution),
        chart: { type: 'donut', height: 300 }
    });
    statusChart.render();
    
    // Populate assignee performance table
    const tbody = document.getElementById('assigneePerformanceTable');
    tbody.innerHTML = data.performanceByAssignee.map(assignee => `
        <tr>
            <td>${assignee.assigneeName}</td>
            <td>${assignee.assignedCount}</td>
            <td>${assignee.completedCount}</td>
            <td>${assignee.overdueCount}</td>
            <td>${assignee.completionRate.toFixed(1)}%</td>
            <td>${assignee.averageCompletionDays.toFixed(1)} days</td>
        </tr>
    `).join('');
}
```

#### Compliance Metrics
`GET /api/analytics/compliance/metrics`

**Response Structure**:
```json
{
  "inspectionMetrics": {
    "totalInspections": 150,
    "completedInspections": 120,
    "overdueInspections": 10,
    "scheduledInspections": 20,
    "completionRate": 80.0,
    "averageScore": 85.5,
    "failedInspections": 5
  },
  "complianceByArea": {
    "Warehouse A": {
      "name": "Warehouse A",
      "totalInspections": 25,
      "passedInspections": 22,
      "complianceRate": 88.0,
      "averageScore": 84.5,
      "status": "GOOD"
    }
  },
  "complianceByType": {
    "SAFETY": {
      "name": "SAFETY",
      "totalInspections": 50,
      "passedInspections": 45,
      "complianceRate": 90.0,
      "averageScore": 87.0,
      "status": "EXCELLENT"
    }
  },
  "auditReadiness": {
    "overallScore": 82.5,
    "readinessLevel": "MOSTLY_READY",
    "openFindings": 5,
    "overdueActions": 8,
    "documentsNeedingReview": 0,
    "criticalIssues": ["10 overdue inspections", "8 overdue corrective actions"],
    "recommendations": ["Complete 10 overdue inspections immediately"]
  },
  "trends": [
    {
      "period": "2025-01",
      "complianceRate": 85.0,
      "inspectionsCompleted": 15,
      "averageScore": 83.5
    }
  ]
}
```

**Frontend Integration**:
```javascript
async function loadComplianceMetrics() {
    const response = await fetch('http://localhost:8081/api/analytics/compliance/metrics', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    // Display audit readiness
    const readiness = data.auditReadiness;
    document.getElementById('auditScore').textContent = readiness.overallScore.toFixed(1);
    document.getElementById('readinessLevel').textContent = readiness.readinessLevel;
    document.getElementById('readinessLevel').className = 
        'badge bg-' + (readiness.readinessLevel === 'READY' ? 'success' : 
                       readiness.readinessLevel === 'MOSTLY_READY' ? 'warning' : 'danger');
    
    // Display critical issues
    document.getElementById('criticalIssues').innerHTML = readiness.criticalIssues
        .map(issue => `<li class="text-danger">${issue}</li>`)
        .join('');
    
    // Render compliance trend chart
    const trendChart = new ApexCharts(document.querySelector("#complianceTrendChart"), {
        series: [{
            name: 'Compliance Rate',
            data: data.trends.map(t => t.complianceRate)
        }, {
            name: 'Average Score',
            data: data.trends.map(t => t.averageScore)
        }],
        xaxis: {
            categories: data.trends.map(t => t.period)
        },
        chart: { type: 'line', height: 300 },
        yaxis: { max: 100 }
    });
    trendChart.render();
}
```

#### Environmental KPIs
`GET /api/analytics/environmental/kpis?startDate=2025-01-01&endDate=2025-12-31`

**Response Structure**:
```json
{
  "emissionsTrends": [
    {
      "period": "2025-01",
      "type": "EMISSION",
      "value": 450.5,
      "unit": "kg CO2",
      "percentageChange": 0.0,
      "trend": "STABLE"
    }
  ],
  "wasteMetrics": [
    {
      "wasteType": "Hazardous",
      "totalVolume": 250.0,
      "unit": "kg",
      "recycledPercentage": 0.0,
      "landfillPercentage": 0.0,
      "trend": "STABLE"
    }
  ],
  "resourceConsumption": [
    {
      "resourceType": "WATER",
      "consumption": 0.0,
      "unit": "L",
      "costEstimate": 0.0,
      "efficiencyScore": 0.0,
      "trend": "STABLE"
    }
  ],
  "sustainabilityScore": {
    "overallScore": 75.0,
    "rating": "GOOD",
    "categoryScores": {
      "Emissions": 75.0,
      "Waste Management": 80.0,
      "Energy Efficiency": 70.0
    },
    "strengths": ["Waste management efficiency", "Energy monitoring"],
    "improvementAreas": ["Reduce emissions by 10%", "Increase recycling rate"],
    "carbonFootprint": 5450.5,
    "complianceStatus": "COMPLIANT"
  },
  "kpiSummary": {
    "Total Emissions (kg CO2)": 5450.5,
    "Sustainability Score": 75.0,
    "Data Points Collected": 125.0
  }
}
```

**Frontend Integration**:
```javascript
async function loadEnvironmentalKpis() {
    const response = await fetch('http://localhost:8081/api/analytics/environmental/kpis', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    // Display sustainability score
    const score = data.sustainabilityScore;
    document.getElementById('sustainabilityScore').textContent = score.overallScore.toFixed(1);
    document.getElementById('sustainabilityRating').textContent = score.rating;
    document.getElementById('carbonFootprint').textContent = 
        score.carbonFootprint.toFixed(2) + ' kg CO2';
    document.getElementById('complianceStatus').textContent = score.complianceStatus;
    
    // Render emissions trend chart
    const emissionsChart = new ApexCharts(document.querySelector("#emissionsTrendChart"), {
        series: [{
            name: 'Emissions',
            data: data.emissionsTrends.map(e => e.value)
        }],
        xaxis: {
            categories: data.emissionsTrends.map(e => e.period)
        },
        chart: { type: 'line', height: 300 },
        yaxis: { title: { text: 'kg CO2' } }
    });
    emissionsChart.render();
    
    // Display category scores
    const categoryTable = document.getElementById('categoryScores');
    categoryTable.innerHTML = Object.entries(score.categoryScores)
        .map(([category, score]) => `
            <tr>
                <td>${category}</td>
                <td>
                    <div class="progress">
                        <div class="progress-bar bg-${score >= 85 ? 'success' : score >= 70 ? 'warning' : 'danger'}" 
                             style="width: ${score}%">${score.toFixed(1)}%</div>
                    </div>
                </td>
            </tr>
        `).join('');
}
```

---

### ✅ Compliance Calendar & Alerts (December 2025)
Comprehensive compliance deadline tracking and automated alert system:

#### Compliance Requirements API

**Base URL**: `/api/compliance`

**1. Create Requirement**
`POST /api/compliance/requirements`

**Request Body**:
```json
{
  "title": "Annual Fire Safety Inspection",
  "description": "Mandatory annual inspection of all fire safety equipment",
  "type": "INSPECTION",
  "frequency": "ANNUALLY",
  "dueDate": "2025-12-31",
  "priority": "HIGH",
  "regulatoryBody": "OSHA",
  "referenceNumber": "OSHA-1910.157",
  "assignedTo": "user-123",
  "assignedToName": "John Doe",
  "department": "Safety",
  "reminderDaysBefore": 7
}
```

**Requirement Types**:
- `INSPECTION` - Periodic inspections
- `CERTIFICATION` - License/certificate renewals
- `TRAINING` - Mandatory training programs
- `AUDIT` - Internal/external audits
- `REPORTING` - Regulatory reporting
- `PERMIT_RENEWAL` - Permit renewals
- `EQUIPMENT_CHECK` - Equipment certifications
- `OTHER` - Other compliance needs

**Frequency Options**:
- `ONE_TIME` - Non-recurring requirement
- `DAILY`, `WEEKLY`, `MONTHLY`, `QUARTERLY`, `SEMI_ANNUALLY`, `ANNUALLY`, `BIENNIAL`

**Priority Levels**:
- `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`

**2. Update Requirement**
`PUT /api/compliance/requirements/{id}`

**3. Complete Requirement**
`POST /api/compliance/requirements/{id}/complete?completionNotes=Inspection completed successfully&evidence=files/evidence-001.pdf`

**4. Get All Requirements**
`GET /api/compliance/requirements`

**Response**:
```json
[
  {
    "id": "req-001",
    "title": "Annual Fire Safety Inspection",
    "description": "Mandatory annual inspection of all fire safety equipment",
    "type": "INSPECTION",
    "frequency": "ANNUALLY",
    "dueDate": "2025-12-31",
    "nextDueDate": "2026-12-31",
    "status": "PENDING",
    "priority": "HIGH",
    "regulatoryBody": "OSHA",
    "referenceNumber": "OSHA-1910.157",
    "assignedTo": "user-123",
    "assignedToName": "John Doe",
    "department": "Safety",
    "evidence": null,
    "completedAt": null,
    "completionNotes": null,
    "reminderDaysBefore": 7,
    "lastReminder": null,
    "createdAt": "2025-01-01T10:00:00",
    "updatedAt": "2025-01-01T10:00:00",
    "isOverdue": false,
    "daysUntilDue": 120
  }
]
```

**5. Get Requirements by Status**
`GET /api/compliance/requirements/status/PENDING`

Status options: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `OVERDUE`, `CANCELLED`

**6. Get Requirements by User**
`GET /api/compliance/requirements/user/{userId}`

**7. Get Calendar View**
`GET /api/compliance/calendar?startDate=2025-01-01&endDate=2025-12-31`

**Response**:
```json
{
  "startDate": "2025-01-01",
  "endDate": "2025-12-31",
  "items": [
    {
      "id": "req-001",
      "title": "Fire Safety Inspection",
      "type": "INSPECTION",
      "date": "2025-12-31",
      "status": "PENDING",
      "priority": "HIGH",
      "assignedTo": "user-123",
      "assignedToName": "John Doe",
      "isOverdue": false
    }
  ],
  "summary": {
    "totalRequirements": 50,
    "pending": 20,
    "inProgress": 15,
    "completed": 10,
    "overdue": 5,
    "dueSoon": 8,
    "complianceRate": 20.0
  }
}
```

**8. Get Alerts by Requirement**
`GET /api/compliance/alerts/requirement/{requirementId}`

**9. Get Pending Alerts**
`GET /api/compliance/alerts/pending`

**10. Delete Requirement**
`DELETE /api/compliance/requirements/{id}`

**Frontend Implementation**:

```javascript
// Load compliance calendar
async function loadComplianceCalendar(startDate, endDate) {
    const response = await fetch(
        `http://localhost:8081/api/compliance/calendar?startDate=${startDate}&endDate=${endDate}`,
        {
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    const data = await response.json();
    
    // Initialize FullCalendar
    const calendar = new FullCalendar.Calendar(document.getElementById('complianceCalendar'), {
        initialView: 'dayGridMonth',
        events: data.items.map(item => ({
            id: item.id,
            title: item.title,
            start: item.date,
            backgroundColor: getPriorityColor(item.priority),
            borderColor: item.isOverdue ? 'red' : getPriorityColor(item.priority),
            extendedProps: {
                type: item.type,
                status: item.status,
                assignedTo: item.assignedToName,
                isOverdue: item.isOverdue
            }
        })),
        eventClick: function(info) {
            showRequirementDetails(info.event.id);
        }
    });
    calendar.render();
    
    // Display summary
    document.getElementById('totalReqs').textContent = data.summary.totalRequirements;
    document.getElementById('pendingReqs').textContent = data.summary.pending;
    document.getElementById('overdueReqs').textContent = data.summary.overdue;
    document.getElementById('dueSoonReqs').textContent = data.summary.dueSoon;
    document.getElementById('complianceRate').textContent = 
        data.summary.complianceRate.toFixed(1) + '%';
}

// Create compliance requirement
async function createRequirement(formData) {
    const requirement = {
        title: formData.get('title'),
        description: formData.get('description'),
        type: formData.get('type'),
        frequency: formData.get('frequency'),
        dueDate: formData.get('dueDate'),
        priority: formData.get('priority'),
        regulatoryBody: formData.get('regulatoryBody'),
        referenceNumber: formData.get('referenceNumber'),
        assignedTo: formData.get('assignedTo'),
        assignedToName: formData.get('assignedToName'),
        department: formData.get('department'),
        reminderDaysBefore: parseInt(formData.get('reminderDaysBefore'))
    };
    
    const response = await fetch('http://localhost:8081/api/compliance/requirements', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requirement)
    });
    
    if (response.ok) {
        const created = await response.json();
        alert(`✅ Requirement created! Alert will be sent ${created.reminderDaysBefore} days before due date.`);
        loadComplianceCalendar(startDate, endDate);
    }
}

// Complete requirement
async function completeRequirement(requirementId, completionNotes, evidenceUrl) {
    const response = await fetch(
        `http://localhost:8081/api/compliance/requirements/${requirementId}/complete?completionNotes=${encodeURIComponent(completionNotes)}&evidence=${encodeURIComponent(evidenceUrl)}`,
        {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    
    if (response.ok) {
        const completed = await response.json();
        alert('✅ Requirement completed!');
        if (completed.frequency !== 'ONE_TIME') {
            alert(`📅 Next due date: ${completed.nextDueDate}`);
        }
        loadComplianceCalendar(startDate, endDate);
    }
}

// Get my assigned requirements
async function loadMyRequirements() {
    const userId = localStorage.getItem('userId');
    const response = await fetch(
        `http://localhost:8081/api/compliance/requirements/user/${userId}`,
        {
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    const requirements = await response.json();
    
    // Populate list
    const list = document.getElementById('myRequirementsList');
    list.innerHTML = requirements.map(req => `
        <div class="requirement-card ${req.isOverdue ? 'border-danger' : ''}">
            <div class="requirement-header">
                <h5>${req.title}</h5>
                <span class="badge bg-${getPriorityColor(req.priority)}">${req.priority}</span>
                ${req.isOverdue ? '<span class="badge bg-danger">OVERDUE</span>' : ''}
            </div>
            <p>${req.description}</p>
            <div class="requirement-meta">
                <small><i class="fas fa-calendar"></i> Due: ${formatDate(req.dueDate)}</small>
                <small><i class="fas fa-clock"></i> ${req.daysUntilDue} days left</small>
                <small><i class="fas fa-tag"></i> ${req.type}</small>
            </div>
            <div class="requirement-actions">
                <button class="btn btn-sm btn-success" onclick="completeRequirement('${req.id}')">
                    <i class="fas fa-check"></i> Mark Complete
                </button>
                <button class="btn btn-sm btn-primary" onclick="viewRequirement('${req.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
            </div>
        </div>
    `).join('');
}

function getPriorityColor(priority) {
    const colors = {
        'LOW': 'success',
        'MEDIUM': 'warning',
        'HIGH': 'danger',
        'CRITICAL': 'dark'
    };
    return colors[priority] || 'secondary';
}
```

**Automated Alerts**:
- Alerts are created automatically when requirements are created
- Reminders sent X days before due date (configurable per requirement)
- Overdue alerts sent automatically for past-due requirements
- Completion notifications sent when requirements are marked complete
- Reassignment notifications sent when assigned user changes

---

### ✅ Document Version Control (December 2025)
Complete document management system with versioning, approval workflow, and access tracking:

#### Documents API

**Base URL**: `/api/documents`

**1. Create Document**
`POST /api/documents`

**Request Body**:
```json
{
  "title": "Safety Procedures Manual 2025",
  "filePath": "/uploads/documents/safety-manual-2025.pdf",
  "fileName": "safety-manual-2025.pdf",
  "type": "SOP",
  "department": "Safety",
  "description": "Updated safety procedures for all operations",
  "createdBy": "user-123",
  "createdByName": "John Doe",
  "tags": ["safety", "procedures", "manual"]
}
```

**Document Types**:
- `POLICY` - Company policies
- `PROCEDURE` - Standard procedures
- `WORK_INSTRUCTION` - Step-by-step instructions
- `FORM` - Forms and templates
- `CHECKLIST` - Inspection/audit checklists
- `REPORT` - Reports and analyses
- `CERTIFICATE` - Certificates and qualifications
- `PERMIT` - Work permits
- `SOP` - Standard Operating Procedures
- `MSDS` - Material Safety Data Sheets
- `RISK_ASSESSMENT` - Risk assessments
- `TRAINING_MATERIAL` - Training documents
- `OTHER` - Other document types

**Document Status**:
- `DRAFT` - Initial creation
- `UNDER_REVIEW` - Submitted for review
- `APPROVED` - Approved and active
- `REJECTED` - Rejected by reviewer
- `ARCHIVED` - No longer active
- `EXPIRED` - Expired certificates/permits

**2. Create New Version**
`POST /api/documents/{id}/versions`

**Request Body**:
```json
{
  "filePath": "/uploads/documents/safety-manual-2025-v2.pdf",
  "fileName": "safety-manual-2025-v2.pdf",
  "fileSize": 2048576,
  "fileHash": "a1b2c3d4e5f6...",
  "changeDescription": "Updated emergency procedures section",
  "createdBy": "user-123",
  "createdByName": "John Doe",
  "changeType": "MINOR",
  "comments": "Added new emergency contact numbers"
}
```

**Change Types**:
- `INITIAL` - First version
- `MAJOR` - Significant changes (1.0 → 2.0)
- `MINOR` - Small updates (1.0 → 1.1)
- `REVISION` - Corrections/typos (1.0 → 1.0.1)

**3. Update Document Metadata**
`PUT /api/documents/{id}`

**4. Submit for Review**
`POST /api/documents/{id}/submit-review?reviewerId=user-456`

**5. Approve/Reject Document**
`POST /api/documents/{id}/approve`

**Request Body**:
```json
{
  "action": "APPROVED",
  "comments": "Approved with no changes"
}
```

**6. Archive Document**
`POST /api/documents/{id}/archive`

**7. Get Document Details**
`GET /api/documents/{id}`

**Response**:
```json
{
  "id": "doc-001",
  "title": "Safety Procedures Manual 2025",
  "filePath": "/uploads/documents/safety-manual-2025-v2.pdf",
  "fileName": "safety-manual-2025-v2.pdf",
  "type": "SOP",
  "currentVersion": 2,
  "status": "APPROVED",
  "department": "Safety",
  "description": "Updated safety procedures for all operations",
  "createdBy": "user-123",
  "createdByName": "John Doe",
  "reviewedBy": "user-456",
  "reviewedByName": "Jane Smith",
  "reviewedAt": "2025-12-10T14:30:00",
  "approvedBy": "user-789",
  "approvedByName": "Admin User",
  "approvedAt": "2025-12-11T09:00:00",
  "tags": ["safety", "procedures", "manual"],
  "isArchived": false,
  "createdAt": "2025-12-01T10:00:00",
  "lastModified": "2025-12-11T09:00:00",
  "totalVersions": 2,
  "accessCount": 45
}
```

**8. Get All Documents**
`GET /api/documents`

**9. Get Active Documents Only**
`GET /api/documents/active`

**10. Get Documents by Type**
`GET /api/documents/type/SOP`

**11. Get Documents by Status**
`GET /api/documents/status/APPROVED`

**12. Get Documents Pending Review**
`GET /api/documents/pending-review`

**13. Search Documents**
`GET /api/documents/search?keyword=safety`

**14. Get Document Versions**
`GET /api/documents/{id}/versions`

**Response**:
```json
[
  {
    "id": "ver-002",
    "documentId": "doc-001",
    "versionNumber": 2,
    "filePath": "/uploads/documents/safety-manual-2025-v2.pdf",
    "fileName": "safety-manual-2025-v2.pdf",
    "fileSize": 2048576,
    "fileHash": "a1b2c3d4e5f6...",
    "changeDescription": "Updated emergency procedures section",
    "createdBy": "user-123",
    "createdByName": "John Doe",
    "changeType": "MINOR",
    "comments": "Added new emergency contact numbers",
    "createdAt": "2025-12-10T14:30:00",
    "documentTitle": "Safety Procedures Manual 2025",
    "formattedFileSize": "2.00 MB"
  }
]
```

**15. Get Specific Version**
`GET /api/documents/{id}/versions/{versionNumber}`

**16. Get Access Logs**
`GET /api/documents/{id}/access-logs`

**Response**:
```json
[
  {
    "id": 1,
    "documentId": "doc-001",
    "versionId": "ver-002",
    "userId": "user-123",
    "userName": "John Doe",
    "accessType": "VIEW",
    "ipAddress": "192.168.1.100",
    "accessedAt": "2025-12-12T10:30:00",
    "documentTitle": "Safety Procedures Manual 2025",
    "versionNumber": 2
  }
]
```

**Access Types**: `VIEW`, `DOWNLOAD`, `EDIT`, `DELETE`, `APPROVE`, `REJECT`, `ARCHIVE`

**17. Log Download**
`POST /api/documents/{id}/download?versionId=ver-002`

**Frontend Implementation**:

```javascript
// Load documents list
async function loadDocuments(filters = {}) {
    let url = 'http://localhost:8081/api/documents';
    
    if (filters.status) {
        url = `http://localhost:8081/api/documents/status/${filters.status}`;
    } else if (filters.type) {
        url = `http://localhost:8081/api/documents/type/${filters.type}`;
    } else if (filters.keyword) {
        url = `http://localhost:8081/api/documents/search?keyword=${filters.keyword}`;
    }
    
    const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const documents = await response.json();
    
    // Populate documents table
    const tbody = document.getElementById('documentsTable');
    tbody.innerHTML = documents.map(doc => `
        <tr>
            <td><a href="document-detail.html?id=${doc.id}">${doc.title}</a></td>
            <td><span class="badge bg-info">${doc.type}</span></td>
            <td>v${doc.currentVersion}</td>
            <td><span class="badge bg-${getStatusColor(doc.status)}">${doc.status}</span></td>
            <td>${doc.department}</td>
            <td>${doc.createdByName}</td>
            <td>${formatDate(doc.lastModified)}</td>
            <td>
                <div class="btn-group">
                    <button class="btn btn-sm btn-primary" onclick="viewDocument('${doc.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-success" onclick="downloadDocument('${doc.id}')">
                        <i class="fas fa-download"></i> Download
                    </button>
                    ${doc.status === 'DRAFT' ? `
                        <button class="btn btn-sm btn-warning" onclick="editDocument('${doc.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

// Upload new document with version control
async function uploadDocument(formData) {
    const file = formData.get('file');
    const documentData = {
        title: formData.get('title'),
        type: formData.get('type'),
        department: formData.get('department'),
        description: formData.get('description'),
        createdBy: localStorage.getItem('userId'),
        createdByName: localStorage.getItem('userName'),
        tags: formData.get('tags').split(',').map(t => t.trim())
    };
    
    // Upload file first
    const fileFormData = new FormData();
    fileFormData.append('file', file);
    
    const uploadResponse = await fetch('http://localhost:8081/api/files/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fileFormData
    });
    const uploadData = await uploadResponse.json();
    
    // Create document record
    documentData.filePath = uploadData.url;
    documentData.fileName = file.name;
    
    const response = await fetch('http://localhost:8081/api/documents', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(documentData)
    });
    
    if (response.ok) {
        const created = await response.json();
        alert(`✅ Document created! Version ${created.currentVersion}`);
        loadDocuments();
    }
}

// Create new version
async function uploadNewVersion(documentId, formData) {
    const file = formData.get('file');
    
    // Upload file
    const fileFormData = new FormData();
    fileFormData.append('file', file);
    
    const uploadResponse = await fetch('http://localhost:8081/api/files/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fileFormData
    });
    const uploadData = await uploadResponse.json();
    
    // Create version record
    const versionData = {
        filePath: uploadData.url,
        fileName: file.name,
        fileSize: file.size,
        fileHash: await calculateFileHash(file),
        changeDescription: formData.get('changeDescription'),
        createdBy: localStorage.getItem('userId'),
        createdByName: localStorage.getItem('userName'),
        changeType: formData.get('changeType'),
        comments: formData.get('comments')
    };
    
    const response = await fetch(`http://localhost:8081/api/documents/${documentId}/versions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(versionData)
    });
    
    if (response.ok) {
        const version = await response.json();
        alert(`✅ New version created! Version ${version.versionNumber}`);
        loadDocumentVersions(documentId);
    }
}

// Submit for review
async function submitForReview(documentId, reviewerId) {
    const response = await fetch(
        `http://localhost:8081/api/documents/${documentId}/submit-review?reviewerId=${reviewerId}`,
        {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    
    if (response.ok) {
        alert('✅ Document submitted for review. Reviewer will be notified via email.');
        loadDocument(documentId);
    }
}

// Approve/Reject document
async function approveDocument(documentId, approved, comments) {
    const approvalData = {
        action: approved ? 'APPROVED' : 'REJECTED',
        comments: comments
    };
    
    const response = await fetch(`http://localhost:8081/api/documents/${documentId}/approve`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(approvalData)
    });
    
    if (response.ok) {
        alert(`✅ Document ${approved ? 'approved' : 'rejected'}. Creator will be notified via email.`);
        loadDocument(documentId);
    }
}

// Download document and log access
async function downloadDocument(documentId, versionId = null) {
    // Log the download
    await fetch(
        `http://localhost:8081/api/documents/${documentId}/download${versionId ? '?versionId=' + versionId : ''}`,
        {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    
    // Get document details to get file path
    const response = await fetch(`http://localhost:8081/api/documents/${documentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const doc = await response.json();
    
    // Trigger download
    window.open(doc.filePath, '_blank');
}

// View version history
async function loadDocumentVersions(documentId) {
    const response = await fetch(`http://localhost:8081/api/documents/${documentId}/versions`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const versions = await response.json();
    
    const list = document.getElementById('versionHistory');
    list.innerHTML = versions.map((ver, index) => `
        <div class="version-item ${index === 0 ? 'active-version' : ''}">
            <div class="version-header">
                <h6>Version ${ver.versionNumber} ${index === 0 ? '(Current)' : ''}</h6>
                <span class="badge bg-${getChangeTypeColor(ver.changeType)}">${ver.changeType}</span>
            </div>
            <p>${ver.changeDescription}</p>
            <div class="version-meta">
                <small><i class="fas fa-user"></i> ${ver.createdByName}</small>
                <small><i class="fas fa-clock"></i> ${formatDate(ver.createdAt)}</small>
                <small><i class="fas fa-file"></i> ${ver.formattedFileSize}</small>
            </div>
            ${ver.comments ? `<p class="version-comments"><em>"${ver.comments}"</em></p>` : ''}
            <div class="version-actions">
                <button class="btn btn-sm btn-primary" onclick="downloadVersion('${documentId}', '${ver.id}')">
                    <i class="fas fa-download"></i> Download
                </button>
                ${index !== 0 ? `
                    <button class="btn btn-sm btn-secondary" onclick="compareVersions('${versions[0].id}', '${ver.id}')">
                        <i class="fas fa-code-compare"></i> Compare with Current
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// View access logs
async function loadAccessLogs(documentId) {
    const response = await fetch(`http://localhost:8081/api/documents/${documentId}/access-logs`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const logs = await response.json();
    
    const tbody = document.getElementById('accessLogsTable');
    tbody.innerHTML = logs.map(log => `
        <tr>
            <td>${log.userName}</td>
            <td><span class="badge bg-${getAccessTypeColor(log.accessType)}">${log.accessType}</span></td>
            <td>v${log.versionNumber || 'Current'}</td>
            <td>${formatDateTime(log.accessedAt)}</td>
            <td>${log.ipAddress}</td>
        </tr>
    `).join('');
}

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

function getChangeTypeColor(changeType) {
    const colors = {
        'INITIAL': 'info',
        'MAJOR': 'danger',
        'MINOR': 'warning',
        'REVISION': 'success'
    };
    return colors[changeType] || 'secondary';
}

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

// Calculate file hash for integrity check
async function calculateFileHash(file) {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
```

**Document Workflow**:
1. **Create Draft** → Upload document with metadata
2. **Submit for Review** → Assign to reviewer, email sent automatically
3. **Review** → Reviewer approves or rejects
4. **Approval** → Document marked as APPROVED, creator notified
5. **New Versions** → Upload new versions, tracking changes
6. **Access Control** → All views/downloads logged
7. **Archive** → Old documents archived but versions preserved

---

**Last Updated**: December 12, 2025
**Backend Version**: 1.4.0 (Phase 1 COMPLETE - All 7 Features Implemented)
**API Base URL**: http://localhost:8081
**Total API Endpoints**: 95+ (includes compliance calendar & document management)
