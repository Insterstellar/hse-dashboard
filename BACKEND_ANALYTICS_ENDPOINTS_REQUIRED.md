# Backend Analytics Endpoints Required

**To:** Backend Development Team  
**From:** Ronald Monday (Frontend)  
**Date:** December 15, 2025  
**Priority:** MEDIUM  
**Status:** ❌ Not Implemented (All returning 500 errors)

---

## Current Issue

Frontend analytics page is calling these endpoints, all returning **500 Internal Server Error**:

1. `GET /api/analytics/kpi`
2. `GET /api/analytics/incident-trends`
3. `GET /api/analytics/severity-distribution`
4. `GET /api/analytics/department-performance`
5. `GET /api/analytics/capa-completion`
6. `GET /api/analytics/risk-heatmap`
7. `GET /api/analytics/environmental-metrics`
8. `GET /api/analytics/inspection-scores`
9. `GET /api/analytics/high-risk-areas`
10. `GET /api/analytics/top-categories`

---

## Required Endpoints

All endpoints accept date range parameters:
```
?startDate=2025-11-15&endDate=2025-12-15
```

---

### 1. GET /api/analytics/kpi

**Purpose:** Dashboard KPI cards

**Response Format (Example - Use Real Data):**
```json
{
  "totalIncidents": 45,        // ← Count from database, not hardcoded
  "incidentsTrend": -5.2,      // ← Calculate from previous period
  "safetyScore": 92.5,         // ← Calculate based on incidents/severity
  "safetyTrend": 3.1,          // ← Compare to previous period
  "complianceRate": 98.7,      // ← Calculate from compliance records
  "complianceTrend": 1.2,      // ← Compare to previous period
  "avgResponseTime": 4.5,      // ← Calculate from actual incident response times
  "responseTrend": -0.8        // ← Compare to previous period
}
```

**Note:** All numbers shown above are EXAMPLES to illustrate the response structure. Backend must replace these with actual calculated values from the database.

---

### 2. GET /api/analytics/incident-trends

**Purpose:** Line chart showing incidents over time

**Response Format (Example - Use Real Data):**
```json
{
  "labels": ["Nov 15", "Nov 16", "Nov 17", "Nov 18", ...],  // ← Actual dates in range
  "data": [5, 3, 7, 4, 6, ...]                              // ← Count incidents per day from DB
}
```

---

### 3. GET /api/analytics/severity-distribution

**Purpose:** Pie chart showing incidents by severity

**Response Format (Example - Use Real Data):**
```json
{
  "labels": ["High", "Medium", "Low"],  // ← Severity levels
  "data": [12, 25, 8]                   // ← Count incidents by severity from DB
}
```

---

### 4. GET /api/analytics/department-performance

**Purpose:** Bar chart showing incidents by department

**Response:**
```json
{
  "labels": ["Manufacturing", "Warehouse", "Maintenance", "Office"],
  "data": [18, 12, 10, 5]
}
```

---

### 5. GET /api/analytics/capa-completion

**Purpose:** Line chart showing CAPA completion rate

**Response:**
```json
{
  "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
  "data": [75, 82, 88, 95]
}
```

---

### 6. GET /api/analytics/risk-heatmap

**Purpose:** Heatmap showing risk levels by area/activity

**Response:**
```json
{
  "data": [
    { "x": "Welding", "y": "Manufacturing", "value": 8 },
    { "x": "Forklift", "y": "Warehouse", "value": 6 },
    { "x": "Chemical Handling", "y": "Maintenance", "value": 9 }
  ]
}
```

---

### 7. GET /api/analytics/environmental-metrics

**Purpose:** Bar chart showing environmental data compliance

**Response:**
```json
{
  "labels": ["Air Quality", "Water Quality", "Noise Level", "Waste"],
  "compliant": [95, 98, 92, 100],
  "nonCompliant": [5, 2, 8, 0]
}
```

---

### 8. GET /api/analytics/inspection-scores

**Purpose:** Line chart showing average inspection scores

**Response:**
```json
{
  "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
  "data": [85, 88, 90, 92]
}
```

---

### 9. GET /api/analytics/high-risk-areas

**Purpose:** List of areas with highest risk

**Response:**
```json
{
  "areas": [
    { "name": "Welding Station A", "riskScore": 9, "incidentCount": 5 },
    { "name": "Chemical Storage", "riskScore": 8, "incidentCount": 3 },
    { "name": "Loading Dock", "riskScore": 7, "incidentCount": 4 }
  ]
}
```

---

### 10. GET /api/analytics/top-categories

**Purpose:** Bar chart showing top incident categories

**Response:**
```json
{
  "labels": ["Slip/Trip/Fall", "Equipment", "Chemical", "Ergonomic"],
  "data": [15, 12, 8, 5]
}
```

---

## Implementation Priority

These endpoints are **optional** - the analytics page shows graceful defaults (zeros) when they fail.

**Suggested Implementation Order:**

1. **HIGH Priority:**
   - KPI endpoint (dashboard cards)
   - Incident trends (main chart)
   - Severity distribution (common report)

2. **MEDIUM Priority:**
   - Department performance
   - CAPA completion
   - High risk areas

3. **LOW Priority:**
   - Environmental metrics
   - Inspection scores
   - Risk heatmap
   - Top categories

---

## ⚠️ IMPORTANT: Real Data Only

**All analytics endpoints MUST return REAL DATA from the database.**

- ❌ **NO mock/demo/fake data**
- ❌ **NO hardcoded values**
- ✅ **Query actual incidents, CAPAs, inspections, risk assessments from database**
- ✅ **Calculate real trends, percentages, and statistics**
- ✅ **Filter by date range parameters**
- ✅ **Apply role-based filtering (WORKER sees only their data)**

### Example Real Data Calculation:

```java
@GetMapping("/api/analytics/kpi")
public ResponseEntity<KpiResponse> getKpi(
    @RequestParam String startDate,
    @RequestParam String endDate
) {
    // ✅ CORRECT - Query real data
    Long totalIncidents = incidentRepository.countByDateBetween(startDate, endDate);
    Long previousPeriodIncidents = incidentRepository.countByDateBetween(previousStartDate, previousEndDate);
    Double incidentsTrend = calculateTrend(totalIncidents, previousPeriodIncidents);
    
    Double safetyScore = calculateSafetyScore(); // Based on real incidents, severity, frequency
    Double complianceRate = calculateComplianceRate(); // Based on real compliance records
    
    // ❌ WRONG - Don't do this
    // return new KpiResponse(45, -5.2, 92.5, 3.1); // Hardcoded values
    
    return new KpiResponse(
        totalIncidents,
        incidentsTrend,
        safetyScore,
        safetyTrend,
        complianceRate,
        complianceTrend
    );
}
```

### If No Data Exists:

If there are no incidents/CAPAs in the database for the date range:
- Return **zeros** or **empty arrays**
- Don't return fake data to "make it look good"

Example:
```json
{
  "totalIncidents": 0,
  "incidentsTrend": 0,
  "safetyScore": 100,
  "safetyTrend": 0
}
```

---

**Contact:** Ronald Monday (Frontend Developer)
