# Analytics API Endpoints Documentation

This document provides the complete specification for all analytics API endpoints required by the HSE Management System frontend.

**Base URL:** `http://localhost:8081`

---

## 1. KPI Overview

**Endpoint:** `GET /api/analytics/kpi`

**Query Parameters:**
- `startDate` (optional): ISO date format (e.g., "2025-01-01")
- `endDate` (optional): ISO date format (e.g., "2025-12-31")

**Response:**
```json
{
  "totalIncidents": 125,
  "incidentsTrend": -15.5,
  "safetyScore": 87,
  "safetyTrend": 5.2,
  "complianceRate": 92,
  "complianceTrend": 3.1,
  "avgResponseTime": 24,
  "responseTrend": -8.3
}
```

**Field Descriptions:**
- `totalIncidents`: Total number of incidents in the period
- `incidentsTrend`: Percentage change vs previous period (negative is good)
- `safetyScore`: Overall safety score percentage (0-100)
- `safetyTrend`: Percentage change in safety score (positive is good)
- `complianceRate`: Compliance percentage (0-100)
- `complianceTrend`: Percentage change in compliance (positive is good)
- `avgResponseTime`: Average incident response time in hours
- `responseTrend`: Percentage change in response time (negative is good)

---

## 2. Incident Trends (Time Series)

**Endpoint:** `GET /api/analytics/incident-trends`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  "data": [15, 12, 18, 22, 20, 25, 23, 28, 30, 27, 32, 29]
}
```

**Field Descriptions:**
- `labels`: Array of time period labels (months, weeks, or days depending on date range)
- `data`: Array of incident counts corresponding to each label

**Logic:**
- If date range <= 30 days: Show daily data
- If date range <= 90 days: Show weekly data
- If date range > 90 days: Show monthly data

---

## 3. Incidents by Severity (Distribution)

**Endpoint:** `GET /api/analytics/severity-distribution`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "labels": ["Low", "Medium", "High", "Critical"],
  "data": [45, 30, 20, 5]
}
```

**Field Descriptions:**
- `labels`: Array of severity levels ["Low", "Medium", "High", "Critical"]
- `data`: Array of percentage values (must sum to 100 or close to it)

**Calculation:**
```
For each severity:
  count = number of incidents with that severity in date range
  percentage = (count / total incidents) * 100
```

---

## 4. Safety Performance by Department

**Endpoint:** `GET /api/analytics/department-performance`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "labels": ["Operations", "Maintenance", "Engineering", "Administration", "Logistics"],
  "data": [85, 78, 92, 88, 80]
}
```

**Field Descriptions:**
- `labels`: Array of department names
- `data`: Array of safety score percentages (0-100) for each department

**Safety Score Calculation:**
```
For each department:
  total_inspections = completed inspections in period
  passed_inspections = inspections with score >= 80
  incidents_count = number of incidents
  
  safety_score = (passed_inspections / total_inspections) * 100
  safety_score -= (incidents_count * 5)  // Penalty for incidents
  safety_score = max(0, min(100, safety_score))  // Clamp between 0-100
```

---

## 5. CAPA Completion Rate (Stacked Bar Chart)

**Endpoint:** `GET /api/analytics/capa-completion`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
  "completed": [12, 15, 18, 20],
  "pending": [8, 7, 5, 6],
  "overdue": [3, 2, 4, 3]
}
```

**Field Descriptions:**
- `labels`: Array of time period labels (weeks or months)
- `completed`: Array of completed CAPA counts per period
- `pending`: Array of pending CAPA counts per period
- `overdue`: Array of overdue CAPA counts per period

**Logic:**
- Break date range into 4 equal periods (weeks or months)
- Count CAPAs by status for each period
- Status determination:
  - `completed`: status = 'COMPLETED' or 'VERIFIED'
  - `pending`: status = 'PENDING' or 'IN_PROGRESS' and not overdue
  - `overdue`: dueDate < today and status not completed

---

## 6. Risk Assessment Heat Map

**Endpoint:** `GET /api/analytics/risk-heatmap`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "data": [
    {"likelihood": "Rare", "consequence": "Insignificant", "count": 12},
    {"likelihood": "Rare", "consequence": "Minor", "count": 8},
    {"likelihood": "Rare", "consequence": "Moderate", "count": 5},
    {"likelihood": "Rare", "consequence": "Major", "count": 2},
    {"likelihood": "Rare", "consequence": "Catastrophic", "count": 0},
    {"likelihood": "Unlikely", "consequence": "Insignificant", "count": 10},
    {"likelihood": "Unlikely", "consequence": "Minor", "count": 15},
    {"likelihood": "Unlikely", "consequence": "Moderate", "count": 8},
    {"likelihood": "Unlikely", "consequence": "Major", "count": 3},
    {"likelihood": "Unlikely", "consequence": "Catastrophic", "count": 1},
    {"likelihood": "Possible", "consequence": "Insignificant", "count": 7},
    {"likelihood": "Possible", "consequence": "Minor", "count": 12},
    {"likelihood": "Possible", "consequence": "Moderate", "count": 18},
    {"likelihood": "Possible", "consequence": "Major", "count": 6},
    {"likelihood": "Possible", "consequence": "Catastrophic", "count": 2},
    {"likelihood": "Likely", "consequence": "Insignificant", "count": 4},
    {"likelihood": "Likely", "consequence": "Minor", "count": 7},
    {"likelihood": "Likely", "consequence": "Moderate", "count": 10},
    {"likelihood": "Likely", "consequence": "Major", "count": 8},
    {"likelihood": "Likely", "consequence": "Catastrophic", "count": 3},
    {"likelihood": "Almost Certain", "consequence": "Insignificant", "count": 2},
    {"likelihood": "Almost Certain", "consequence": "Minor", "count": 3},
    {"likelihood": "Almost Certain", "consequence": "Moderate", "count": 5},
    {"likelihood": "Almost Certain", "consequence": "Major", "count": 4},
    {"likelihood": "Almost Certain", "consequence": "Catastrophic", "count": 1}
  ]
}
```

**Field Descriptions:**
- `data`: Array of objects representing risk matrix cells
- Each object has:
  - `likelihood`: One of ["Rare", "Unlikely", "Possible", "Likely", "Almost Certain"]
  - `consequence`: One of ["Insignificant", "Minor", "Moderate", "Major", "Catastrophic"]
  - `count`: Number of risk assessments in that cell

---

## 7. Inspection Scores Trend

**Endpoint:** `GET /api/analytics/inspection-scores`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "labels": ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"],
  "data": [78, 82, 85, 88, 86, 90]
}
```

**Field Descriptions:**
- `labels`: Array of time period labels
- `data`: Array of average inspection scores (0-100) per period

**Calculation:**
```
For each time period:
  completed_inspections = inspections with status 'COMPLETED'
  average_score = sum(inspection.score) / count(completed_inspections)
```

---

## 8. Environmental Metrics (Multi-Line Chart)

**Endpoint:** `GET /api/analytics/environmental-metrics`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format

**Response:**
```json
{
  "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  "datasets": [
    {
      "name": "Air Quality Index",
      "data": [45, 42, 48, 40, 38, 35]
    },
    {
      "name": "Water Quality Score",
      "data": [85, 88, 87, 90, 92, 89]
    },
    {
      "name": "Waste Management %",
      "data": [72, 75, 78, 80, 82, 85]
    }
  ]
}
```

**Field Descriptions:**
- `labels`: Array of time period labels (months)
- `datasets`: Array of metric objects, each containing:
  - `name`: Metric name
  - `data`: Array of values corresponding to labels

---

## 9. Top Incident Categories

**Endpoint:** `GET /api/analytics/top-categories`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format
- `limit` (optional): Number of top categories to return (default: 5)

**Response:**
```json
{
  "labels": ["Slip/Trip/Fall", "Equipment Malfunction", "Near Miss", "Chemical Spill", "Fire Safety"],
  "data": [35, 28, 22, 18, 12]
}
```

---

## 10. High Risk Areas

**Endpoint:** `GET /api/analytics/high-risk-areas`

**Query Parameters:**
- `startDate` (optional): ISO date format
- `endDate` (optional): ISO date format
- `limit` (optional): Number of areas to return (default: 10)

**Response:**
```json
{
  "areas": [
    {
      "location": "Warehouse A - Loading Bay",
      "riskScore": 85,
      "incidentCount": 12,
      "openCAPAs": 5
    },
    {
      "location": "Manufacturing Floor - Zone 3",
      "riskScore": 78,
      "incidentCount": 8,
      "openCAPAs": 3
    },
    {
      "location": "Chemical Storage Area",
      "riskScore": 72,
      "incidentCount": 6,
      "openCAPAs": 4
    }
  ]
}
```

**Risk Score Calculation:**
```
For each location:
  incident_score = incident_count * 10
  severity_score = sum(incident.severity_weight) / incident_count
  capa_score = open_capas * 5
  
  risk_score = incident_score + severity_score + capa_score
  risk_score = min(100, risk_score)  // Cap at 100
```

**Severity Weights:**
- LOW: 1
- MEDIUM: 2
- HIGH: 3
- CRITICAL: 4

---

## Implementation Notes

### Authentication
All endpoints require JWT authentication:
```
Authorization: Bearer <jwt_token>
```

### Date Range Handling
- If no dates provided, default to last 30 days
- If only startDate provided, use today as endDate
- If only endDate provided, use 30 days before endDate as startDate

### Error Responses
```json
{
  "timestamp": "2025-12-12T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Invalid date range",
  "path": "/api/analytics/kpi"
}
```

### Performance Considerations
- Cache results for 5-10 minutes
- Use database views or materialized views for complex aggregations
- Index on: `createdAt`, `reportedAt`, `status`, `severity`, `department`, `location`

---

## Database Queries Examples

### Example 1: Incident Trends (Monthly)
```sql
SELECT 
    DATE_FORMAT(reported_at, '%Y-%m') as month,
    COUNT(*) as incident_count
FROM incidents
WHERE reported_at BETWEEN :startDate AND :endDate
GROUP BY DATE_FORMAT(reported_at, '%Y-%m')
ORDER BY month;
```

### Example 2: Severity Distribution
```sql
SELECT 
    severity,
    COUNT(*) as count,
    ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER()), 2) as percentage
FROM incidents
WHERE reported_at BETWEEN :startDate AND :endDate
GROUP BY severity;
```

### Example 3: CAPA Completion by Week
```sql
SELECT 
    WEEK(created_at) as week_num,
    CONCAT('Week ', WEEK(created_at) - WEEK(:startDate) + 1) as week_label,
    SUM(CASE WHEN status IN ('COMPLETED', 'VERIFIED') THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status IN ('PENDING', 'IN_PROGRESS') AND due_date >= CURDATE() THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status NOT IN ('COMPLETED', 'VERIFIED') AND due_date < CURDATE() THEN 1 ELSE 0 END) as overdue
FROM corrective_actions
WHERE created_at BETWEEN :startDate AND :endDate
GROUP BY WEEK(created_at)
ORDER BY week_num;
```

---

## Testing Checklist

- [ ] All endpoints return data for valid date ranges
- [ ] Endpoints return default data when no records exist
- [ ] Date range validation works correctly
- [ ] Authentication is enforced on all endpoints
- [ ] Percentage calculations sum to ~100 for distributions
- [ ] Trend calculations are correct (positive/negative indicators)
- [ ] Empty date parameters use sensible defaults
- [ ] Response times are acceptable (< 1 second)
- [ ] Data aggregations match manual calculations
- [ ] Cross-department filtering works correctly

---

**Last Updated:** December 12, 2025  
**Frontend Version:** 1.0.0  
**Backend Required Version:** 1.2.0+
