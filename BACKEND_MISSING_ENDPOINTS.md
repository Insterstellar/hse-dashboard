# Backend Missing Endpoints - FINAL LIST

**To:** Backend Development Team  
**From:** Ronald Monday (Frontend)  
**Date:** December 15, 2025  
**Status:** ⚠️ CRITICAL - Blocking Dashboard & Reports Functionality

---

## Summary

Based on backend confirmation, analytics endpoints exist with different names. The **actual missing endpoints** are:

1. **Dashboard Statistics** (1 endpoint)
2. **Module Statistics** (7 endpoints) 
3. **Environmental Reports** (2 endpoints)

---

## 🔴 CRITICAL Priority

### 1. Dashboard Statistics Endpoint

**`GET /api/dashboard/stats`**

**Purpose:** Main dashboard page (index.html) - shows all KPIs, charts, and recent data

**Required Response Structure:**
```json
{
  "incidentStats": {
    "total": 150,
    "open": 12,
    "inProgress": 8,
    "closed": 130,
    "investigating": 5,
    "severityLow": 80,
    "severityMedium": 45,
    "severityHigh": 20,
    "severityCritical": 5
  },
  "correctiveActionStats": {
    "total": 85,
    "open": 15,
    "inProgress": 20,
    "completed": 50
  },
  "inspectionStats": {
    "total": 200,
    "pending": 10,
    "scheduled": 25,
    "inProgress": 15,
    "completed": 150
  },
  "riskAssessmentStats": {
    "total": 120,
    "highRisk": 10,
    "mediumRisk": 45,
    "lowRisk": 55,
    "pendingReview": 10
  },
  "environmentalStats": {
    "totalRecords": 95,
    "airQualityCount": 35,
    "waterQualityCount": 30,
    "noiseCount": 15,
    "wasteCount": 15,
    "nonCompliantCount": 5
  },
  "incidentTrend": [10, 15, 12, 18, 22, 20, 25, 23, 28, 30, 27, 32],
  "monthlyComparison": {
    "incidents": [10, 15, 12, 18, 22, 20],
    "capas": [8, 12, 10, 14, 18, 16],
    "inspections": [5, 8, 7, 10, 12, 11]
  },
  "recentIncidents": [
    {
      "id": 1,
      "title": "Incident Title",
      "type": "NEAR_MISS",
      "severity": "MEDIUM",
      "status": "OPEN",
      "reportedAt": "2025-12-15T10:30:00"
    }
  ],
  "overdueCAPAs": [
    {
      "id": 1,
      "title": "CAPA Title",
      "status": "IN_PROGRESS",
      "dueDate": "2025-12-10",
      "assignedTo": "John Doe"
    }
  ]
}
```

**Notes:**
- All arrays should contain REAL data from database
- `incidentTrend`: 12 months of incident counts
- `monthlyComparison`: Last 6 months of data
- `recentIncidents`: Latest 5-10 incidents
- `overdueCAPAs`: CAPAs past their due date
- If no data exists, return zeros/empty arrays (NOT demo data)

---

## 🟡 MEDIUM Priority - Module Statistics

These endpoints can return data specific to each module page:

### 2. Access Requests Statistics

**`GET /api/access-requests/stats`**

**Response:**
```json
{
  "total": 45,
  "pending": 12,
  "approved": 28,
  "rejected": 5
}
```

---

### 3. Corrective Actions Statistics

**`GET /api/corrective-actions/statistics`**

**Response:**
```json
{
  "total": 85,
  "open": 15,
  "pending": 10,
  "inProgress": 20,
  "completed": 50,
  "overdue": 5,
  "verified": 45
}
```

---

### 4. Inspections Statistics

**`GET /api/inspections/statistics`**

**Response:**
```json
{
  "total": 200,
  "scheduled": 25,
  "inProgress": 15,
  "completed": 150,
  "pending": 10,
  "failed": 8,
  "averageScore": 88.5
}
```

---

### 5. Risk Assessments Statistics

**`GET /api/risk-assessments/statistics`**

**Response:**
```json
{
  "total": 120,
  "highRisk": 10,
  "mediumRisk": 45,
  "lowRisk": 55,
  "pendingReview": 10,
  "approved": 100,
  "expired": 5
}
```

---

### 6. Environmental Data Statistics

**`GET /api/environmental-data/statistics`**

**Response:**
```json
{
  "totalRecords": 95,
  "airQualityCount": 35,
  "waterQualityCount": 30,
  "noiseCount": 15,
  "wasteCount": 15,
  "nonCompliantCount": 5,
  "lastRecordedDate": "2025-12-15"
}
```

---

### 7. Audit Log Statistics

**`GET /api/audit-log/stats`** ⚠️ 500 error

**Response:**
```json
{
  "total": 1250,
  "today": 45,
  "uniqueUsers": 28,
  "critical": 5
}
```

---

### 8. Audit Log List

**`GET /api/audit-log`** ⚠️ 500 error

**Query Parameters:**
- `page` (default: 0)
- `size` (default: 20)
- `sort` (default: "timestamp,desc")
- `search` (optional): Search by username or entity
- `action` (optional): Filter by action (CREATE, UPDATE, DELETE, LOGIN, LOGOUT, etc.)
- `entityType` (optional): Filter by entity type (INCIDENT, CAPA, INSPECTION, etc.)
- `startDate` (optional): Filter from date
- `endDate` (optional): Filter to date

**Response:**
```json
{
  "content": [
    {
      "id": 1,
      "userId": 5,
      "username": "john.doe@example.com",
      "action": "CREATE",
      "entityType": "INCIDENT",
      "entityId": 123,
2. **MEDIUM:** Module statistics endpoints (7 total):
   - `/api/access-requests/stats` ⚠️ 404 error
   - `/api/corrective-actions/statistics` ✅ Implemented
   - `/api/inspections/statistics` ✅ Implemented
   - `/api/risk-assessments/statistics` ✅ Implemented
   - `/api/environmental-data/statistics` ✅ Implemented
   - `/api/audit-log/stats` ⚠️ 500 error
   - `/api/audit-log` (list endpoint) ⚠️ 500 error
3. **LOW:** Environmental reports - Only needed when users generate environmental reports
  "size": 20,
  "totalElements": 1250,
  "totalPages": 63
}
```

---

## 🔵 LOW Priority - Environmental Reports

These 2 endpoints are for generating Environmental Data reports:

### 7. Environmental Data PDF Report

**`GET /api/reports/environmental-data/pdf`**

**Query Parameters:**
- `startDate` (required): ISO datetime (e.g., `2025-11-15T00:00:00`)
- `endDate` (required): ISO datetime (e.g., `2025-12-15T23:59:59`)
- `type` (optional): Filter by environmental data type (AIR_QUALITY, WATER_QUALITY, NOISE, WASTE)
- `compliant` (optional): Filter by compliance status (true/false)

**Response:** PDF file download with appropriate headers
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="environmental_report_2025-12-15.pdf"
```

---

### 8. Environmental Data Excel Report

**`GET /api/reports/environmental-data/excel`**

**Query Parameters:** (Same as PDF)

**Response:** Excel file download with appropriate headers
```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="environmental_report_2025-12-15.xlsx"
```

---

## Implementation Notes

### Priority Order:

1. **CRITICAL:** `/api/dashboard/stats` - Without this, main dashboard shows all zeros
2. **MEDIUM:** Module statistics endpoints (5 total):
   - `/api/access-requests/stats` ⚠️ 404 error
   - `/api/corrective-actions/statistics` ✅ Implemented
   - `/api/inspections/statistics` ✅ Implemented
   - `/api/risk-assessments/statistics` ✅ Implemented
   - `/api/environmental-data/statistics` ✅ Implemented
3. **LOW:** Environmental reports - Only needed when users generate environmental reports

### Data Requirements:

- ✅ **All data must be REAL** - Query from database
- ✅ **Apply role-based filtering** - WORKER role sees only their own data
- ✅ **Return zeros/empty arrays** - When no data exists (NO demo data)
- ✅ **Use proper date filtering** - Support startDate/endDate parameters where applicable

### Existing Working Endpoints:

These are already working (no action needed):
- ✅ `/api/reports/incidents/pdf` and `/api/reports/incidents/excel`
- ✅ `/api/reports/corrective-actions/pdf` and `/api/reports/corrective-actions/excel`
- ✅ `/api/reports/inspections/pdf` and `/api/reports/inspections/excel`
- ✅ `/api/reports/risk-assessments/pdf` and `/api/reports/risk-assessments/excel`

### Analytics Endpoints:

Backend says these exist with different names. Please provide the correct endpoint paths:
- `/api/analytics/kpi`
- `/api/analytics/incident-trends`
- `/api/analytics/severity-distribution`
- `/api/analytics/department-performance`
- `/api/analytics/capa-completion`
- `/api/analytics/risk-heatmap`
- `/api/analytics/inspection-scores`
- `/api/analytics/environmental-metrics`
- `/api/analytics/top-categories`
- `/api/analytics/high-risk-areas`

**Action needed:** Please share the actual analytics endpoint names so frontend config can be updated.

---

## Testing After Implementation

Once implemented, test with:
1. Empty database → Should return zeros/empty arrays
2. With real data → Should return actual calculated values
3. As WORKER role → Should see only their own data
4. Date range filters → Should respect date parameters

---

**Contact:** Ronald Monday (Frontend Developer)
