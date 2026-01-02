# Backend Reports API Requirements

**To:** Backend Development Team  
**From:** Ronald Monday (Frontend)  
**Date:** December 15, 2025  
**Priority:** MEDIUM  
**Status:** ❌ Not Implemented (500 Error)

---

## Current Issue

Frontend calling: `POST /api/reports/generate`  
Backend response: **500 Internal Server Error**

---

## Required API Endpoint

### **POST /api/reports/generate**

Generates a downloadable report (PDF/Excel) based on parameters.

---

## Request Format

```json
POST /api/reports/generate
Content-Type: application/json
Authorization: Bearer <jwt_token>

{
  "type": "INCIDENT",
  "startDate": "2025-01-01",
  "endDate": "2025-12-15",
  "format": "PDF",
  "filters": {
    "severity": "HIGH",
    "department": "Manufacturing"
  }
}
```

### Request Parameters:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | String | ✅ Yes | Report type: `INCIDENT`, `CAPA`, `INSPECTION`, `RISK_ASSESSMENT`, `COMPLIANCE`, `ENVIRONMENTAL`, `DASHBOARD` |
| `startDate` | String (ISO Date) | ✅ Yes | Start date for report data (e.g., "2025-01-01") |
| `endDate` | String (ISO Date) | ✅ Yes | End date for report data (e.g., "2025-12-15") |
| `format` | String | ✅ Yes | Output format: `PDF` or `EXCEL` |
| `filters` | Object | ❌ No | Type-specific filters (see below) |

### Type-Specific Filters:

**INCIDENT Reports:**
```json
{
  "filters": {
    "severity": "HIGH" | "MEDIUM" | "LOW" | null,
    "status": "OPEN" | "CLOSED" | null,
    "department": "string" | null
  }
}
```

**CAPA Reports:**
```json
{
  "filters": {
    "status": "OPEN" | "IN_PROGRESS" | "CLOSED" | null,
    "priority": "HIGH" | "MEDIUM" | "LOW" | null
  }
}
```

**ENVIRONMENTAL Reports:**
```json
{
  "filters": {
    "dataType": "AIR_QUALITY" | "WATER_QUALITY" | "NOISE_LEVEL" | "WASTE_MANAGEMENT" | "EMISSIONS" | "ENERGY_CONSUMPTION" | null
  }
}
```

---

## Response Format

### **Option 1: Immediate Download (Recommended)**

Backend generates file and returns download URL:

```json
HTTP 200 OK
Content-Type: application/json

{
  "reportUrl": "http://localhost:8081/api/reports/download/report-abc123.pdf",
  "fileName": "Incident_Report_2025-01-01_to_2025-12-15.pdf",
  "size": "2.5 MB",
  "generatedAt": "2025-12-15T18:30:00Z"
}
```

Frontend will auto-download the file from `reportUrl`.

---

### **Option 2: Async Generation (For Large Reports)**

Backend queues report generation and returns job ID:

```json
HTTP 202 Accepted
Content-Type: application/json

{
  "id": "report-job-12345",
  "status": "PROCESSING",
  "estimatedTime": 30
}
```

Frontend will poll: `GET /api/reports/{id}/status` until complete.

---

## Report Content Requirements

Each report type should include:

### **INCIDENT Report**
- Summary statistics (total incidents, by severity, by department)
- Incident list table with: Date, Title, Severity, Status, Department, Reported By
- Trend chart (incidents over time)
- Top incident types

### **CAPA Report**
- Summary statistics (total CAPAs, open, closed, overdue)
- CAPA list table with: ID, Title, Status, Priority, Assigned To, Due Date
- Completion rate chart
- Overdue CAPAs highlighted

### **INSPECTION Report**
- Summary statistics (total inspections, completed, pending)
- Inspection list table with: Date, Type, Location, Inspector, Findings Count
- Compliance rate chart

### **RISK ASSESSMENT Report**
- Summary statistics (total assessments, by risk level)
- Risk list table with: ID, Activity, Risk Level, Mitigation, Status
- Risk matrix heatmap

### **COMPLIANCE Report**
- Summary statistics (total requirements, met, overdue)
- Compliance list table with: Requirement, Due Date, Status, Owner
- Compliance percentage chart

### **ENVIRONMENTAL Report**
- Summary statistics (total records, by data type, non-compliant count)
- Data list table with: Date, Type, Measurement, Limit, Status
- Trend charts by data type

### **DASHBOARD Report**
- All KPIs from dashboard
- Summary of all modules (incidents, CAPAs, inspections, etc.)
- Overall HSE performance metrics

---

## Example Backend Implementation (Java Spring Boot)

```java
@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @PostMapping("/generate")
    public ResponseEntity<?> generateReport(
        @RequestBody ReportRequest request,
        @RequestHeader("Authorization") String token
    ) {
        try {
            // Get user from JWT
            Long userId = jwtUtil.getUserIdFromToken(token);
            String userRole = jwtUtil.getRoleFromToken(token);
            
            // Validate request
            if (request.getType() == null || request.getStartDate() == null || 
                request.getEndDate() == null || request.getFormat() == null) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Missing required fields"));
            }
            
            // Generate report
            Report report = reportService.generateReport(
                request.getType(),
                request.getStartDate(),
                request.getEndDate(),
                request.getFormat(),
                request.getFilters(),
                userId,
                userRole
            );
            
            // Return download URL
            ReportResponse response = new ReportResponse();
            response.setReportUrl("/api/reports/download/" + report.getFileName());
            response.setFileName(report.getFileName());
            response.setSize(report.getSize());
            response.setGeneratedAt(report.getGeneratedAt());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error generating report", e);
            return ResponseEntity.status(500)
                .body(new ErrorResponse("Failed to generate report: " + e.getMessage()));
        }
    }
    
    @GetMapping("/download/{fileName}")
    public ResponseEntity<Resource> downloadReport(@PathVariable String fileName) {
        try {
            // Load file
            Path filePath = Paths.get("reports/" + fileName);
            Resource resource = new UrlResource(filePath.toUri());
            
            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }
            
            // Determine content type
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                contentType = "application/octet-stream";
            }
            
            return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                    "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
                
        } catch (Exception e) {
            log.error("Error downloading report", e);
            return ResponseEntity.status(500).build();
        }
    }
}
```

---

## Libraries for Report Generation

### **For PDF:**
- **iText** - `com.itextpdf:itext7-core:7.2.5`
- **Apache PDFBox** - `org.apache.pdfbox:pdfbox:2.0.27`
- **JasperReports** - `net.sf.jasperreports:jasperreports:6.20.0`

### **For Excel:**
- **Apache POI** - `org.apache.poi:poi-ooxml:5.2.3`

---

## Testing

### Manual Test with Postman/cURL:

```bash
curl -X POST http://localhost:8081/api/reports/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_jwt_token>" \
  -d '{
    "type": "INCIDENT",
    "startDate": "2025-01-01",
    "endDate": "2025-12-15",
    "format": "PDF",
    "filters": {
      "severity": "HIGH"
    }
  }'
```

**Expected Response:**
```json
{
  "reportUrl": "http://localhost:8081/api/reports/download/Incident_Report_2025-01-01_to_2025-12-15_abc123.pdf",
  "fileName": "Incident_Report_2025-01-01_to_2025-12-15.pdf",
  "size": "2.5 MB",
  "generatedAt": "2025-12-15T18:30:00Z"
}
```

---

## Error Handling

Return appropriate HTTP status codes:

| Status Code | Scenario |
|------------|----------|
| 200 OK | Report generated successfully |
| 202 Accepted | Report queued for async generation |
| 400 Bad Request | Invalid parameters (missing fields, invalid dates, etc.) |
| 401 Unauthorized | Missing or invalid JWT token |
| 403 Forbidden | User role not authorized to generate this report type |
| 404 Not Found | Report file not found (for download endpoint) |
| 500 Internal Server Error | Report generation failed (database error, file system error, etc.) |

---

## Role-Based Access Control

Ensure reports respect user roles:

- **WORKER**: Can only generate reports for THEIR OWN incidents (filter by userId)
- **SUPERVISOR**: Can generate reports for THEIR TEAM/DEPARTMENT
- **EHS_OFFICER**: Can generate reports for ALL data
- **ADMIN**: Can generate reports for ALL data

**Implementation:**
```java
// Filter data based on user role
if (userRole.equals("WORKER")) {
    // Only include incidents created by this user
    incidents = incidentRepository.findByCreatedBy(userId);
} else {
    // ADMIN, EHS_OFFICER, SUPERVISOR see all
    incidents = incidentRepository.findAll();
}
```

---

## Questions?

Contact: Ronald Monday (Frontend Developer)

---

**Next Steps:**
1. Backend team implements `/api/reports/generate` endpoint
2. Choose PDF/Excel library
3. Implement report templates for each type
4. Add role-based filtering
5. Test with frontend
