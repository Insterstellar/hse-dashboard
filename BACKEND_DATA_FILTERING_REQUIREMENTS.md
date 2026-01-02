# Backend Data Filtering Requirements

**To:** Backend Development Team  
**From:** Ronald Monday (Frontend)  
**Date:** December 15, 2025  
**Subject:** Role-Based Data Filtering Implementation

---

## Overview

Frontend has implemented **page-level access control** (who can access which pages). Backend needs to implement **data-level filtering** (what data users see on those pages).

**Current Issue:** All roles with page access currently see ALL records. This is incorrect for WORKER role.

---

## Required Data Filtering by Role

### 1. **ADMIN** - See Everything
```
✅ Return ALL records from ALL users
✅ No filtering needed
```

### 2. **EHS_OFFICER** - See Everything (Organization-Wide View)
```
✅ Return ALL records from ALL users
✅ No filtering needed

Reason: EHS Officers manage the entire safety program and need visibility 
into all incidents, CAPAs, inspections, and risk assessments across the 
entire organization to ensure compliance and generate reports.
```

### 3. **SUPERVISOR** - See Everything (Department-Wide View)
```
✅ Return ALL records from ALL users
✅ No filtering needed

Reason: Supervisors need to see company-wide hazards, CAPAs, and assessments 
that might affect their team. They also need to learn from incidents in other 
departments to prevent similar issues in their area.
```

### 4. **WORKER** - See Only Their Own Records ⚠️ **NEEDS IMPLEMENTATION**
```
❌ Filter by createdBy = currentUserId
❌ Workers should ONLY see records THEY created

Reason: Privacy, security, and simplicity. Workers only need to report 
incidents and view their own submissions.
```

---

## Implementation Required

### API Endpoints That Need Filtering

#### 1. **Incidents API** (`/api/incidents`)

**Current Behavior:** Returns all incidents  
**Required Behavior:**

```java
GET /api/incidents

// Add role-based filtering
if (userRole.equals("WORKER")) {
    return incidentRepository.findByCreatedBy(currentUserId);
} else {
    // ADMIN, EHS_OFFICER, SUPERVISOR see all
    return incidentRepository.findAll();
}
```

**Response Examples:**

```javascript
// WORKER request (userId = 25)
GET /api/incidents
Authorization: Bearer <worker_jwt_token>

// Should return ONLY incidents where createdBy = 25
[
  { "id": 101, "title": "Slip hazard", "createdBy": 25, ... },
  { "id": 109, "title": "Equipment malfunction", "createdBy": 25, ... }
]

// EHS_OFFICER request
GET /api/incidents
Authorization: Bearer <ehs_officer_jwt_token>

// Should return ALL incidents from ALL users
[
  { "id": 101, "title": "Slip hazard", "createdBy": 25, ... },
  { "id": 102, "title": "Chemical spill", "createdBy": 18, ... },
  { "id": 103, "title": "Near miss", "createdBy": 42, ... },
  ...
]
```

---

#### 2. **CAPAs API** (`/api/capas`)

**Current Behavior:** Returns all CAPAs  
**Required Behavior:**

```java
GET /api/capas

// CAPAs visible to:
// - ADMIN, EHS_OFFICER, SUPERVISOR: ALL records
// - WORKER: NO ACCESS (page blocked by frontend)

// No filtering needed - frontend already blocks WORKER access to CAPA pages
return capaRepository.findAll();
```

**Note:** Workers don't have access to CAPA pages in frontend, so no backend filtering needed.

---

#### 3. **Inspections API** (`/api/inspections`)

**Current Behavior:** Returns all inspections  
**Required Behavior:**

```java
GET /api/inspections

// Inspections visible to:
// - ADMIN, EHS_OFFICER, SUPERVISOR: ALL records
// - WORKER: NO ACCESS (page blocked by frontend)

// No filtering needed
return inspectionRepository.findAll();
```

---

#### 4. **Risk Assessments API** (`/api/risk-assessments`)

**Current Behavior:** Returns all risk assessments  
**Required Behavior:**

```java
GET /api/risk-assessments

// Risk assessments visible to:
// - ADMIN, EHS_OFFICER, SUPERVISOR: ALL records
// - WORKER: NO ACCESS (page blocked by frontend)

// No filtering needed
return riskAssessmentRepository.findAll();
```

---

#### 5. **Notifications API** (`/api/notifications`)

**Current Behavior:** Returns all notifications  
**Required Behavior:**

```java
GET /api/notifications

// ALL roles should only see THEIR OWN notifications
return notificationRepository.findByUserId(currentUserId);
```

**Note:** Notifications should ALWAYS be filtered by userId regardless of role.

---

## How to Get User Info from JWT Token

All API requests include JWT token with user information:

```java
@GetMapping("/api/incidents")
public ResponseEntity<List<Incident>> getIncidents(
    @RequestHeader("Authorization") String token
) {
    // 1. Extract JWT token
    String jwtToken = token.replace("Bearer ", "");
    
    // 2. Decode token to get userId and userRole
    Long userId = jwtUtil.getUserIdFromToken(jwtToken);
    String userRole = jwtUtil.getRoleFromToken(jwtToken);
    
    // 3. Apply filtering based on role
    List<Incident> incidents;
    
    if ("WORKER".equals(userRole)) {
        // Workers see only their own incidents
        incidents = incidentRepository.findByCreatedBy(userId);
    } else {
        // ADMIN, EHS_OFFICER, SUPERVISOR see all
        incidents = incidentRepository.findAll();
    }
    
    return ResponseEntity.ok(incidents);
}
```

---

## Summary Table

| API Endpoint | ADMIN | EHS_OFFICER | SUPERVISOR | WORKER |
|-------------|-------|-------------|------------|---------|
| **GET /api/incidents** | All records | All records | All records | **Only own records** ⚠️ |
| **GET /api/capas** | All records | All records | All records | No access |
| **GET /api/inspections** | All records | All records | All records | No access |
| **GET /api/risk-assessments** | All records | All records | All records | No access |
| **GET /api/environmental-data** | All records | All records | No access | No access |
| **GET /api/notifications** | **Own only** ⚠️ | **Own only** ⚠️ | **Own only** ⚠️ | **Own only** ⚠️ |

⚠️ = **Requires backend implementation**

---

## Testing Checklist

After implementation, test with these user accounts:

```
✅ Login as WORKER → Should only see their own incidents
✅ Login as SUPERVISOR → Should see ALL incidents from ALL users
✅ Login as EHS_OFFICER → Should see ALL incidents from ALL users
✅ Login as ADMIN → Should see ALL incidents from ALL users

✅ All roles should only see their own notifications
```

---

## URGENT: Missing Backend Endpoints

### Current Frontend Errors (500 Internal Server Error)

The following endpoints are being called by frontend but **NOT IMPLEMENTED** in backend:

#### 1. CAPAS Statistics Endpoint
```
GET /api/capas/statistics
Status: 500 Internal Server Error ❌

Expected Response:
{
  "total": 25,
  "open": 10,
  "inProgress": 8,
  "closed": 7
}
```

#### 2. CAPAS List Endpoint (Paginated)
```
GET /api/capas?page=0&size=10
Status: 500 Internal Server Error ❌

Expected Response:
{
  "content": [
    {
      "id": 1,
      "title": "Fix safety barrier",
      "status": "OPEN",
      "priority": "HIGH",
      "assignedTo": "John Doe",
      "dueDate": "2025-12-20",
      "createdBy": 15,
      "createdAt": "2025-12-01"
    }
  ],
  "totalElements": 25,
  "totalPages": 3,
  "number": 0,
  "size": 10
}
```

#### 3. CAPAS Detail Endpoint
```
GET /api/capas/{id}
Status: Not tested yet (list endpoint failing)

Expected Response:
{
  "id": 1,
  "title": "Fix safety barrier",
  "description": "Install additional safety barrier...",
  "status": "OPEN",
  "priority": "HIGH",
  "assignedTo": "John Doe",
  "dueDate": "2025-12-20",
  "createdBy": 15,
  "createdAt": "2025-12-01",
  "relatedIncidentId": 42
}
```

**ACTION REQUIRED:** Backend team must implement these endpoints before CAPA module can function.

---

## Questions?

Contact: Ronald Monday (Frontend Developer)

---

**Priority:** 
- **CRITICAL:** CAPAS endpoints not implemented (500 errors)
- **HIGH:** WORKER data filtering (security/privacy issue)
