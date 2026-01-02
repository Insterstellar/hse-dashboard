# Frontend Implementation Guide - HSE Backend Updates

**Date:** December 16, 2025  
**Backend Version:** 1.0.0  
**Database:** V13 (Latest Migration)

This document contains all the new backend features, API endpoints, and implementation requirements for the frontend team.

---

## 🎯 Summary of Changes

### Priority 1: User Notification Preferences ✅ IMPLEMENTED
**Status:** Backend Complete - Frontend Integration Required  
**Database:** V12 Migration Applied  
**Impact:** Users can now control which email notifications they receive

### Priority 2: Training Module ✅ IMPLEMENTED  
**Status:** Backend Complete - Frontend Integration Required  
**Database:** V13 Migration Applied  
**Impact:** Complete training tracking system with expiry management

---

## 1️⃣ User Notification Preferences Module

### Overview
Users can now configure which email notifications they want to receive through their profile settings. All preferences default to `true` (enabled).

### Frontend Requirements
- **Settings Page:** Already exists in `settings.html` (lines 122-175)
- **Action Required:** Connect existing checkboxes to new API endpoints

### API Endpoints

#### 1.1 Get User Notification Preferences
```http
GET /api/user-preferences/notifications
Authorization: Bearer {token}
```

**Response:**
```json
{
    "userId": "admin-001",
    "incidentAssignmentEnabled": true,
    "incidentStatusChangeEnabled": true,
    "capaAssignedEnabled": true,
    "capaDueDateEnabled": true,
    "capaOverdueEnabled": true,
    "inspectionScheduledEnabled": true,
    "inspectionCompletedEnabled": true,
    "trainingExpiryEnabled": true
}
```

**Usage:**
- Call this on settings page load
- Populate checkboxes with current preferences
- If no preferences exist, backend auto-creates defaults (all true)

#### 1.2 Update User Notification Preferences
```http
POST /api/user-preferences/notifications
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
    "incidentAssignmentEnabled": true,
    "incidentStatusChangeEnabled": false,
    "capaAssignedEnabled": true,
    "capaDueDateEnabled": false,
    "capaOverdueEnabled": true,
    "inspectionScheduledEnabled": false,
    "inspectionCompletedEnabled": true,
    "trainingExpiryEnabled": true
}
```

**Response:** Same as GET endpoint

**Validation:**
- All 8 fields are required
- Must be boolean values
- 400 error if validation fails

### Frontend Implementation Checklist
- [ ] Load preferences on settings page mount
- [ ] Update checkboxes with API response
- [ ] Save preferences on form submit
- [ ] Show success/error toast messages
- [ ] Handle 401 unauthorized (redirect to login)

### HTML Mapping (Existing UI)
```html
<!-- Map these IDs to API fields -->
<input id="incidentAssignment" />      → incidentAssignmentEnabled
<input id="incidentStatus" />          → incidentStatusChangeEnabled
<input id="capaAssignment" />          → capaAssignedEnabled
<input id="capaDueDate" />             → capaDueDateEnabled
<input id="capaOverdue" />             → capaOverdueEnabled
<input id="inspectionScheduled" />     → inspectionScheduledEnabled
<input id="inspectionCompleted" />     → inspectionCompletedEnabled
<input id="trainingExpiry" />          → trainingExpiryEnabled
```

### JavaScript Example
```javascript
// Load preferences
async function loadNotificationPreferences() {
    const response = await fetch('/api/user-preferences/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const prefs = await response.json();
    
    document.getElementById('incidentAssignment').checked = prefs.incidentAssignmentEnabled;
    document.getElementById('capaAssignment').checked = prefs.capaAssignedEnabled;
    // ... map all fields
}

// Save preferences
async function saveNotificationPreferences() {
    const prefs = {
        incidentAssignmentEnabled: document.getElementById('incidentAssignment').checked,
        incidentStatusChangeEnabled: document.getElementById('incidentStatus').checked,
        capaAssignedEnabled: document.getElementById('capaAssignment').checked,
        capaDueDateEnabled: document.getElementById('capaDueDate').checked,
        capaOverdueEnabled: document.getElementById('capaOverdue').checked,
        inspectionScheduledEnabled: document.getElementById('inspectionScheduled').checked,
        inspectionCompletedEnabled: document.getElementById('inspectionCompleted').checked,
        trainingExpiryEnabled: document.getElementById('trainingExpiry').checked
    };
    
    const response = await fetch('/api/user-preferences/notifications', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(prefs)
    });
    
    if (response.ok) {
        showToast('Notification preferences saved successfully', 'success');
    }
}
```

---

## 2️⃣ Training Module

### Overview
Complete training management system allowing:
- Track training types/courses (pre-loaded with 8 common courses)
- Record employee training completion
- Monitor expiry dates
- Get expiring/expired training alerts
- Automatic email reminders (daily at 9:00 AM)

### Database Structure

#### Training Types (Pre-loaded)
| ID | Name | Validity | Mandatory |
|----|------|----------|-----------|
| train-001 | Fire Safety Awareness | 12 months | Yes |
| train-002 | First Aid at Work | 36 months | Yes |
| train-003 | Manual Handling | 24 months | Yes |
| train-004 | Working at Heights | 24 months | Yes |
| train-005 | Confined Space Entry | 12 months | No |
| train-006 | Chemical Handling | 24 months | Yes |
| train-007 | Electrical Safety | 24 months | No |
| train-008 | PPE Usage | 12 months | Yes |

#### Training Record Statuses
- **VALID** - Expiry date > 30 days away
- **EXPIRING_SOON** - Expiry date within 30 days
- **EXPIRED** - Expiry date in the past

### Frontend Requirements
You need to create the following pages:

#### 2.1 Training Types Management Page
**URL:** `/training-types.html`  
**Access:** EHS Officers, Admins only  
**Purpose:** Manage training course catalog

#### 2.2 Training Records Page
**URL:** `/training.html`  
**Access:** All users (view own), Supervisors/EHS/Admin (view all)  
**Purpose:** View and manage training records

#### 2.3 Training Dashboard Widget
**URL:** Add to dashboard  
**Purpose:** Show expiring/expired training summary

### API Endpoints

---

### 📋 Training Types Endpoints

#### 2.1 Get All Training Types
```http
GET /api/training/types
Authorization: Bearer {token}
```

**Response:**
```json
[
    {
        "id": "train-001",
        "name": "Fire Safety Awareness",
        "description": "Basic fire safety, evacuation procedures, and use of fire extinguishers",
        "validityMonths": 12,
        "isMandatory": true
    },
    {
        "id": "train-002",
        "name": "First Aid at Work",
        "description": "Emergency first aid response and CPR certification",
        "validityMonths": 36,
        "isMandatory": true
    }
]
```

**Usage:**
- Populate dropdown/select boxes in training record forms
- Display training catalog page
- Filter by mandatory/optional

---

#### 2.2 Get Training Type by ID
```http
GET /api/training/types/{id}
Authorization: Bearer {token}
```

**Response:** Single training type object

---

#### 2.3 Create Training Type
```http
POST /api/training/types
Authorization: Bearer {token}
Content-Type: application/json
```

**Required Role:** ADMIN or EHS_OFFICER

**Request Body:**
```json
{
    "name": "Forklift Operation",
    "description": "Safe forklift operation and certification",
    "validityMonths": 36,
    "isMandatory": false
}
```

**Response:** Created training type object with ID

**Validation:**
- `name` is required and must be unique
- `validityMonths` is required (integer)
- `isMandatory` defaults to false if not provided

---

#### 2.4 Update Training Type
```http
PUT /api/training/types/{id}
Authorization: Bearer {token}
Content-Type: application/json
```

**Required Role:** ADMIN or EHS_OFFICER

**Request Body:** Same as create (all fields required)

---

#### 2.5 Delete Training Type
```http
DELETE /api/training/types/{id}
Authorization: Bearer {token}
```

**Required Role:** ADMIN or EHS_OFFICER

**Response:** 204 No Content

**Note:** Cascade deletes all associated training records

---

### 📝 Training Records Endpoints

#### 2.6 Get All Training Records
```http
GET /api/training/records
Authorization: Bearer {token}
```

**Response:**
```json
[
    {
        "id": "rec-001",
        "userId": "user-123",
        "userName": "John Doe",
        "trainingTypeId": "train-001",
        "trainingTypeName": "Fire Safety Awareness",
        "completionDate": "2024-12-01",
        "expiryDate": "2025-12-01",
        "certificateUrl": "/certificates/fire-safety-john.pdf",
        "notes": "Completed with excellent score",
        "status": "EXPIRED",
        "daysUntilExpiry": -15
    }
]
```

**Fields:**
- `daysUntilExpiry` - Negative = expired, Positive = days remaining
- `certificateUrl` - Link to PDF certificate (optional)
- `status` - VALID, EXPIRING_SOON, or EXPIRED

---

#### 2.7 Get Training Records by User ID
```http
GET /api/training/records/user/{userId}
Authorization: Bearer {token}
```

**Response:** Array of training records for that user

**Usage:**
- Show "My Training" page
- Display user's training history in profile

---

#### 2.8 Get Training Record by ID
```http
GET /api/training/records/{id}
Authorization: Bearer {token}
```

**Response:** Single training record object

---

#### 2.9 Create Training Record
```http
POST /api/training/records
Authorization: Bearer {token}
Content-Type: application/json
```

**Required Role:** ADMIN, EHS_OFFICER, or SUPERVISOR

**Request Body:**
```json
{
    "userId": "user-123",
    "trainingTypeId": "train-001",
    "completionDate": "2024-12-01",
    "expiryDate": "2025-12-01",
    "certificateUrl": "/certificates/fire-safety-john.pdf",
    "notes": "Completed at external facility"
}
```

**Validation:**
- `userId` must exist
- `trainingTypeId` must exist
- `completionDate` and `expiryDate` are required (YYYY-MM-DD format)
- `certificateUrl` and `notes` are optional

**Backend Auto-Calculation:**
- Status is automatically determined based on expiry date
- `daysUntilExpiry` is calculated automatically

---

#### 2.10 Update Training Record
```http
PUT /api/training/records/{id}
Authorization: Bearer {token}
Content-Type: application/json
```

**Required Role:** ADMIN, EHS_OFFICER, or SUPERVISOR

**Request Body:** Same as create (all required fields)

---

#### 2.11 Delete Training Record
```http
DELETE /api/training/records/{id}
Authorization: Bearer {token}
```

**Required Role:** ADMIN or EHS_OFFICER

**Response:** 204 No Content

---

### 🔔 Training Alert Endpoints

#### 2.12 Get Expiring Training
```http
GET /api/training/records/expiring?daysAhead=30
Authorization: Bearer {token}
```

**Query Parameters:**
- `daysAhead` (optional) - Number of days to look ahead (default: 30)

**Response:** Array of training records expiring within specified days

**Usage:**
- Dashboard widget showing "Training Expiring Soon"
- Generate reports
- Alert notifications

---

#### 2.13 Get Expired Training
```http
GET /api/training/records/expired
Authorization: Bearer {token}
```

**Response:** Array of training records that have already expired

**Usage:**
- Dashboard alert badge
- Compliance reports
- Show users with expired certifications

---

### Frontend Implementation Guide

#### Page 1: Training Types Management (`training-types.html`)

**Features:**
- Table showing all training types
- Columns: Name, Description, Validity (months), Mandatory, Actions
- Add/Edit/Delete buttons (EHS Officers & Admins only)
- Modal form for create/edit

**Table Structure:**
```html
<table id="trainingTypesTable">
    <thead>
        <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Validity</th>
            <th>Mandatory</th>
            <th>Actions</th>
        </tr>
    </thead>
    <tbody id="trainingTypesBody">
        <!-- Populated via API -->
    </tbody>
</table>
```

**JavaScript Functions Needed:**
```javascript
async function loadTrainingTypes() {
    // GET /api/training/types
    // Populate table
}

async function createTrainingType(formData) {
    // POST /api/training/types
}

async function updateTrainingType(id, formData) {
    // PUT /api/training/types/{id}
}

async function deleteTrainingType(id) {
    // DELETE /api/training/types/{id}
    // Confirm before delete
}
```

---

#### Page 2: Training Records (`training.html`)

**Features:**
- Filter by user, status, training type
- Color-coded status badges:
  - 🟢 VALID (green)
  - 🟡 EXPIRING_SOON (yellow/orange)
  - 🔴 EXPIRED (red)
- "Add Training Record" button (supervisors+)
- Export to PDF/Excel
- View certificate link
- Edit/Delete actions

**Filters:**
```html
<select id="filterUser">
    <option value="">All Users</option>
    <!-- Populate from users API -->
</select>

<select id="filterStatus">
    <option value="">All Statuses</option>
    <option value="VALID">Valid</option>
    <option value="EXPIRING_SOON">Expiring Soon</option>
    <option value="EXPIRED">Expired</option>
</select>

<select id="filterTrainingType">
    <option value="">All Training Types</option>
    <!-- Populate from training types API -->
</select>
```

**Table Structure:**
```html
<table id="trainingRecordsTable">
    <thead>
        <tr>
            <th>User</th>
            <th>Training</th>
            <th>Completion Date</th>
            <th>Expiry Date</th>
            <th>Days Until Expiry</th>
            <th>Status</th>
            <th>Certificate</th>
            <th>Actions</th>
        </tr>
    </thead>
    <tbody id="trainingRecordsBody">
        <!-- Populated via API -->
    </tbody>
</table>
```

**JavaScript Functions Needed:**
```javascript
async function loadTrainingRecords(filters) {
    // GET /api/training/records (or by user)
    // Apply client-side filtering if needed
    // Render table with color-coded statuses
}

async function createTrainingRecord(formData) {
    // POST /api/training/records
}

async function updateTrainingRecord(id, formData) {
    // PUT /api/training/records/{id}
}

async function deleteTrainingRecord(id) {
    // DELETE /api/training/records/{id}
}

function getStatusBadge(status, daysUntilExpiry) {
    if (status === 'EXPIRED') {
        return '<span class="badge bg-danger">EXPIRED</span>';
    } else if (status === 'EXPIRING_SOON') {
        return `<span class="badge bg-warning">Expires in ${daysUntilExpiry} days</span>`;
    } else {
        return '<span class="badge bg-success">VALID</span>';
    }
}
```

---

#### Page 3: Dashboard Widget

Add to existing dashboard (`dashboard.html`):

```html
<div class="col-md-6">
    <div class="card">
        <div class="card-header bg-warning">
            <h5>⚠️ Training Expiring Soon</h5>
        </div>
        <div class="card-body" id="expiringTrainingWidget">
            <!-- Populated via API -->
        </div>
    </div>
</div>

<div class="col-md-6">
    <div class="card">
        <div class="card-header bg-danger text-white">
            <h5>🚨 Expired Training</h5>
        </div>
        <div class="card-body" id="expiredTrainingWidget">
            <!-- Populated via API -->
        </div>
    </div>
</div>
```

**JavaScript:**
```javascript
async function loadTrainingAlerts() {
    // GET /api/training/records/expiring?daysAhead=30
    const expiring = await fetch('/api/training/records/expiring?daysAhead=30', {
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    
    // GET /api/training/records/expired
    const expired = await fetch('/api/training/records/expired', {
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    
    // Render widgets
    renderExpiringWidget(expiring);
    renderExpiredWidget(expired);
}
```

---

### Form Examples

#### Add/Edit Training Record Form
```html
<form id="trainingRecordForm">
    <div class="mb-3">
        <label>User</label>
        <select name="userId" class="form-control" required>
            <!-- Populate from users API -->
        </select>
    </div>
    
    <div class="mb-3">
        <label>Training Type</label>
        <select name="trainingTypeId" class="form-control" required>
            <!-- Populate from /api/training/types -->
        </select>
    </div>
    
    <div class="mb-3">
        <label>Completion Date</label>
        <input type="date" name="completionDate" class="form-control" required>
    </div>
    
    <div class="mb-3">
        <label>Expiry Date</label>
        <input type="date" name="expiryDate" class="form-control" required>
    </div>
    
    <div class="mb-3">
        <label>Certificate URL (Optional)</label>
        <input type="text" name="certificateUrl" class="form-control" 
               placeholder="/certificates/cert-123.pdf">
    </div>
    
    <div class="mb-3">
        <label>Notes (Optional)</label>
        <textarea name="notes" class="form-control" rows="3"></textarea>
    </div>
    
    <button type="submit" class="btn btn-primary">Save Training Record</button>
</form>
```

---

### Email Notifications (Backend Automated)

The following emails are sent automatically by the backend scheduler (daily at 9:00 AM):

#### Training Expiry Reminder
- **Sent to:** Users with training expiring in next 30 days
- **Subject:** `[Reminder] Training Certification Expiring Soon - {Training Name}`
- **Content:** HTML email with urgency level, days remaining, action required
- **User Control:** Respects `trainingExpiryEnabled` preference

#### Training Expired Alert
- **Sent to:** Users with expired training
- **Subject:** `[ACTION REQUIRED] Training Certification EXPIRED - {Training Name}`
- **Content:** HTML email with expired status, work restrictions warning
- **CC:** EHS Officers (for oversight)
- **User Control:** Respects `trainingExpiryEnabled` preference

**Frontend Action:** Add info icon explaining automatic email reminders on training page

---

### Security & Permissions

| Action | Worker | Supervisor | EHS Officer | Admin |
|--------|--------|------------|-------------|-------|
| View own training | ✅ | ✅ | ✅ | ✅ |
| View all training | ❌ | ✅ | ✅ | ✅ |
| Create training record | ❌ | ✅ | ✅ | ✅ |
| Edit training record | ❌ | ✅ | ✅ | ✅ |
| Delete training record | ❌ | ❌ | ✅ | ✅ |
| Manage training types | ❌ | ❌ | ✅ | ✅ |

**Implementation:**
```javascript
function canManageTraining() {
    const role = getCurrentUserRole();
    return ['ADMIN', 'EHS_OFFICER', 'SUPERVISOR'].includes(role);
}

function canDeleteTraining() {
    const role = getCurrentUserRole();
    return ['ADMIN', 'EHS_OFFICER'].includes(role);
}
```

---

## 🎨 UI/UX Recommendations

### Color Coding
- **VALID:** Green (#28a745)
- **EXPIRING_SOON:** Orange/Yellow (#ffc107)
- **EXPIRED:** Red (#dc3545)

### Icons
- 📚 Training Types
- ✅ Valid Training
- ⚠️ Expiring Soon
- 🚨 Expired Training
- 📜 Certificate

### Navigation Updates
Add to main navigation:
```html
<li class="nav-item dropdown">
    <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown">
        Training
    </a>
    <ul class="dropdown-menu">
        <li><a class="dropdown-item" href="/training.html">My Training</a></li>
        <li><a class="dropdown-item" href="/training.html?view=all">All Training</a></li>
        <li><a class="dropdown-item" href="/training-types.html">Training Types</a></li>
    </ul>
</li>
```

---

## 📱 Responsive Design Notes

- Training tables should be horizontally scrollable on mobile
- Use Bootstrap cards for better mobile layout
- Status badges should be clearly visible on small screens
- Forms should stack vertically on mobile
- Dashboard widgets should be full-width on mobile

---

## ⚠️ Important Notes

### Certificate Storage
- Backend expects certificate URLs (e.g., `/certificates/cert-123.pdf`)
- You need to implement file upload separately if needed
- Current implementation assumes certificates are stored externally or uploaded to `/uploads` directory
- Consider adding file upload endpoint to backend if needed

### Date Handling
- All dates use ISO 8601 format: `YYYY-MM-DD`
- Use `<input type="date">` for easy browser support
- Backend calculates expiry automatically, but you can also calculate on frontend

### Auto-Calculation
Backend automatically:
- Determines `status` based on expiry date
- Calculates `daysUntilExpiry`
- Sends email reminders daily at 9:00 AM

Frontend should:
- Display calculated values, don't recalculate
- Refresh data periodically to show updated statuses

---

## 🔄 Migration & Backward Compatibility

### Database Changes
- **V12:** Added `user_notification_preferences` table
- **V13:** Added `training_types` and `training_records` tables

### No Breaking Changes
- All existing endpoints unchanged
- New endpoints are additive only
- Existing email notifications work as before
- User preferences default to `true` (enabled) for backward compatibility

---

## 🧪 Testing Checklist

### User Notification Preferences
- [ ] Load preferences on settings page
- [ ] Save preferences successfully
- [ ] Preferences persist after logout/login
- [ ] Disabled preferences stop emails (verify with backend team)
- [ ] Handle 401 errors gracefully

### Training Module
- [ ] View all training types
- [ ] Create/edit/delete training types (admin only)
- [ ] View all training records
- [ ] Filter by user, status, type
- [ ] Create training record with all fields
- [ ] Update existing training record
- [ ] Delete training record
- [ ] View expiring training (30 days)
- [ ] View expired training
- [ ] Status badges display correctly
- [ ] Certificate links work
- [ ] Dashboard widgets show correct counts
- [ ] Mobile responsive design works

---

## 📞 Backend Support

**Backend Server:** http://localhost:8081  
**Health Check:** http://localhost:8081/actuator/health  
**Authentication:** JWT Bearer Token (from `/api/auth/login`)

**Admin Credentials:**
- Email: `admin@hseapp.com`
- Password: `Admin@123`

**Backend Team Contact:** 
- Report bugs or API issues
- Request additional endpoints if needed
- Clarify business logic or validation rules

---

## 📚 Additional Resources

### Example API Calls (cURL)

**Get Training Types:**
```bash
curl -H "Authorization: Bearer {token}" \
     http://localhost:8081/api/training/types
```

**Create Training Record:**
```bash
curl -X POST \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{"userId":"user-123","trainingTypeId":"train-001","completionDate":"2024-12-01","expiryDate":"2025-12-01"}' \
     http://localhost:8081/api/training/records
```

**Get Expiring Training:**
```bash
curl -H "Authorization: Bearer {token}" \
     http://localhost:8081/api/training/records/expiring?daysAhead=30
```

---

## 📝 Implementation Priority

### Phase 1 (Immediate) ✅
1. User Notification Preferences (settings page)
   - Simple: Just connect existing checkboxes to 2 endpoints

### Phase 2 (This Week)
2. Training Types Management
   - Create `/training-types.html` page
   - Implement CRUD operations

### Phase 3 (This Week)
3. Training Records Page
   - Create `/training.html` page
   - Implement full training record management

### Phase 4 (Next Week)
4. Dashboard Integration
   - Add training widgets to dashboard
   - Show expiring/expired alerts

---

**End of Document**

For questions or clarifications, please contact the backend development team.
