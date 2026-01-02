# Backend Email Notification Implementation Guide

**Date:** December 16, 2025  
**Project:** HSE Management System  
**Document Purpose:** Complete breakdown of email notification features - what's working vs what needs implementation

---

## 📊 Current Implementation Status

### ✅ **FULLY IMPLEMENTED & WORKING**

#### 1. **Core Email Infrastructure**
- ✅ Email Service with HTML template support
- ✅ Async/non-blocking email sending
- ✅ SMTP configuration via Dashboard UI
- ✅ Test email connection endpoint
- ✅ Professional HTML templates with branding
- ✅ Role-based recipient logic

#### 2. **SMTP Configuration API** ✅
**Base URL:** `/api/settings`

| Method | Endpoint | Status | Description |
|--------|----------|--------|-------------|
| GET | `/api/settings/email` | ✅ Working | Get current email configuration |
| POST | `/api/settings/email` | ✅ Working | Update email settings (no restart needed) |
| POST | `/api/settings/email/test` | ✅ Working | Test SMTP connection |

**Request Body Example (POST /api/settings/email):**
```json
{
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 587,
  "smtp_username": "your-email@gmail.com",
  "smtp_password": "your-app-password",
  "smtp_encryption": "TLS",
  "from_email": "noreply@hseapp.com",
  "admin_email": "admin@hseapp.com"
}
```

**Response Example:**
```json
{
  "success": true,
  "message": "Email settings updated successfully"
}
```

---

#### 3. **Automated Email Notifications** ✅

##### **A. Incident Reported Notification** ✅
**Trigger:** When new incident is created  
**API:** `POST /api/incidents`  
**Recipients:** Incident reporter + All EHS Officers + Admin  
**When:** Immediately after incident creation  

**Email Contains:**
- Incident ID and title
- Severity and type
- Location
- Reported by
- Link to incident detail page

**Backend Method:**
```java
emailService.sendIncidentReportedNotification(incident, reporter, ehsOfficers);
```

---

##### **B. CAPA Assignment Notification** ✅
**Trigger:** When corrective action is assigned  
**API:** `POST /api/corrective-actions`  
**Recipients:** Assigned worker/supervisor  
**When:** Immediately after CAPA creation  

**Email Contains:**
- CAPA ID and title
- Priority level
- Due date
- Description
- Link to CAPA detail page

**Backend Method:**
```java
emailService.sendCapaAssignmentNotification(capa, assignedUser);
```

---

##### **C. CAPA Overdue Notification** ✅
**Trigger:** Scheduled job  
**Schedule:** Daily at 8:00 AM  
**Recipients:** Assigned workers/supervisors with overdue CAPAs  
**Logic:** Finds all CAPAs where `due_date < current_date AND status != COMPLETED`  

**Email Contains:**
- List of overdue CAPAs
- Days overdue
- Priority levels
- Action links

**Backend Scheduled Job:**
```java
@Scheduled(cron = "0 0 8 * * *") // Daily at 8:00 AM
public void sendOverdueCapaReminders() {
    List<CorrectiveAction> overdueCAPAs = capaRepository.findOverdue();
    // Group by assignee and send emails
}
```

---

##### **D. Inspection Scheduled Notification** ✅
**Trigger:** Scheduled job  
**Schedule:** Daily at 8:00 AM  
**Recipients:** Assigned inspectors  
**Logic:** Finds inspections scheduled 3 days from now  

**Email Contains:**
- Inspection details
- Scheduled date and time
- Location
- Inspection type
- Preparation checklist

**Backend Scheduled Job:**
```java
@Scheduled(cron = "0 0 8 * * *") // Daily at 8:00 AM
public void sendUpcomingInspectionReminders() {
    LocalDate threeDaysFromNow = LocalDate.now().plusDays(3);
    List<Inspection> upcomingInspections = inspectionRepository.findByScheduledDate(threeDaysFromNow);
    // Send reminders to inspectors
}
```

---

##### **E. Inspection Due Today Notification** ✅
**Trigger:** Scheduled job  
**Schedule:** Daily at 7:00 AM  
**Recipients:** Assigned inspectors  
**Logic:** Finds inspections scheduled for today  

**Email Contains:**
- Urgent reminder banner
- Inspection details
- Location and time
- Quick access link

**Backend Scheduled Job:**
```java
@Scheduled(cron = "0 0 7 * * *") // Daily at 7:00 AM
public void sendDueTodayInspectionReminders() {
    List<Inspection> todayInspections = inspectionRepository.findByScheduledDate(LocalDate.now());
    // Send urgent reminders
}
```

---

##### **F. High/Extreme Risk Alert** ✅
**Trigger:** When high/extreme risk assessment is created  
**API:** `POST /api/risk-assessments`  
**Recipients:** All EHS Officers + Admin + Supervisor of affected area  
**When:** Immediately after risk assessment creation  
**Condition:** `riskLevel = HIGH or EXTREME`  

**Email Contains:**
- Risk assessment details
- Risk level (highlighted in red)
- Activity/hazard description
- Location
- Immediate action required
- Link to risk assessment

**Backend Method:**
```java
if (riskAssessment.getRiskLevel() == RiskLevel.HIGH || 
    riskAssessment.getRiskLevel() == RiskLevel.EXTREME) {
    emailService.sendHighRiskNotification(riskAssessment, ehsOfficers);
}
```

---

##### **G. Weekly Management Summary** ✅
**Trigger:** Scheduled job  
**Schedule:** Every Monday at 9:00 AM  
**Recipients:** ADMIN role users + Management email list  

**Email Contains:**
- Total incidents (open, closed, in progress)
- Open CAPAs and overdue count
- Pending inspections
- High-risk assessments
- Top 5 incident locations
- Charts/graphs (if available)

**Backend Scheduled Job:**
```java
@Scheduled(cron = "0 0 9 * * MON") // Every Monday at 9:00 AM
public void sendWeeklySummary() {
    DashboardStats stats = dashboardService.getStats();
    List<User> managers = userRepository.findByRole(Role.ADMIN);
    // Send summary to all managers
}
```

---

### 🔧 **Email Service Methods Available**

```java
// Core email sending
emailService.sendHtmlEmail(String to, String subject, String htmlBody)

// Specific notification methods
emailService.sendIncidentReportedNotification(Incident incident, User reporter, List<User> ehsOfficers)
emailService.sendCapaAssignmentNotification(CorrectiveAction capa, User assignedUser)
emailService.sendCapaOverdueNotification(List<CorrectiveAction> overdueCAPAs, User assignee)
emailService.sendInspectionScheduledNotification(Inspection inspection, User inspector)
emailService.sendInspectionDueReminder(List<Inspection> todayInspections, User inspector)
emailService.sendHighRiskNotification(RiskAssessment riskAssessment, List<User> ehsOfficers)
emailService.sendWeeklySummary(DashboardStats stats, List<User> managers)
```

---

### 📅 **Complete Schedule Summary**

| Time | Frequency | Job | Description |
|------|-----------|-----|-------------|
| 7:00 AM | Daily | Inspection Due Today | Urgent reminders for today's inspections |
| 8:00 AM | Daily | Overdue CAPAs + Upcoming Inspections | Overdue action reminders + 3-day advance notice |
| 9:00 AM | Monday | Weekly Summary | Dashboard stats to management |

---

## ❌ **MISSING FEATURES - NEEDS BACKEND IMPLEMENTATION**

### 🚨 **Priority 1: User Notification Preferences (CRITICAL)**

**Current Problem:**
- Frontend has notification preference toggles in `settings.html` (lines 122-175)
- Backend sends emails to ALL eligible users, ignoring preferences
- Users cannot opt-out of specific notification types

**What Needs to Be Built:**

#### **1.1 Database Table: `user_notification_preferences`**
```sql
CREATE TABLE user_notification_preferences (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    
    -- Incident notifications
    incident_assignment_enabled BOOLEAN DEFAULT true,
    incident_status_change_enabled BOOLEAN DEFAULT true,
    
    -- CAPA notifications
    capa_assigned_enabled BOOLEAN DEFAULT true,
    capa_due_date_enabled BOOLEAN DEFAULT true,
    capa_overdue_enabled BOOLEAN DEFAULT true,
    
    -- Inspection notifications
    inspection_scheduled_enabled BOOLEAN DEFAULT true,
    inspection_completed_enabled BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_preferences (user_id)
);
```

#### **1.2 New API Endpoints Required**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user-preferences/notifications` | Get current user's notification preferences |
| POST | `/api/user-preferences/notifications` | Save user's notification preferences |

**Request Body Example (POST):**
```json
{
  "incident_assignment_enabled": true,
  "incident_status_change_enabled": false,
  "capa_assigned_enabled": true,
  "capa_due_date_enabled": true,
  "capa_overdue_enabled": false,
  "inspection_scheduled_enabled": true,
  "inspection_completed_enabled": true
}
```

**Response Example (GET):**
```json
{
  "user_id": 123,
  "incident_assignment_enabled": true,
  "incident_status_change_enabled": false,
  "capa_assigned_enabled": true,
  "capa_due_date_enabled": true,
  "capa_overdue_enabled": false,
  "inspection_scheduled_enabled": true,
  "inspection_completed_enabled": true
}
```

#### **1.3 Email Service Logic Update**

**Before sending any email, check user preferences:**
```java
// Example: Before sending CAPA assignment email
public void sendCapaAssignmentNotification(CorrectiveAction capa, User assignedUser) {
    // NEW: Check user preferences
    UserNotificationPreferences prefs = preferencesRepository.findByUserId(assignedUser.getId());
    
    if (prefs == null || !prefs.isCapaAssignedEnabled()) {
        logger.info("User {} has disabled CAPA assignment notifications", assignedUser.getEmail());
        return; // Skip sending email
    }
    
    // Proceed with email sending
    String subject = "New Corrective Action Assigned: " + capa.getTitle();
    String htmlBody = buildCapaAssignmentTemplate(capa, assignedUser);
    sendHtmlEmail(assignedUser.getEmail(), subject, htmlBody);
}
```

**Apply this logic to ALL notification methods.**

---

### 🎓 **Priority 2: Training Expiry Alerts (HIGH IMPACT)**

**Current Problem:**
- No training module exists
- No way to track employee training records
- No expiry reminders

**What Needs to Be Built:**

#### **2.1 New Database Tables**

```sql
-- Training types/courses
CREATE TABLE training_types (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    validity_period_months INT NOT NULL, -- e.g., 12 for annual renewal
    is_mandatory BOOLEAN DEFAULT false,
    category VARCHAR(50), -- SAFETY, HEALTH, ENVIRONMENTAL, COMPLIANCE
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employee training records
CREATE TABLE training_records (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    training_type_id BIGINT NOT NULL,
    completion_date DATE NOT NULL,
    expiry_date DATE NOT NULL, -- Auto-calculated from completion_date + validity_period
    certificate_url VARCHAR(255),
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, EXPIRED, EXPIRING_SOON
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_type_id) REFERENCES training_types(id) ON DELETE CASCADE,
    
    INDEX idx_expiry_date (expiry_date),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);
```

#### **2.2 New API Endpoints Required**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/training-types` | List all training types |
| POST | `/api/training-types` | Create new training type (Admin only) |
| GET | `/api/training-records` | List training records with filters |
| POST | `/api/training-records` | Create training record |
| GET | `/api/training-records/user/{userId}` | Get user's training history |
| GET | `/api/training-records/expiring` | Get training expiring in next 30 days |
| GET | `/api/training-records/expired` | Get expired training records |
| PATCH | `/api/training-records/{id}/renew` | Renew training (updates completion/expiry dates) |

**Example Request (POST /api/training-records):**
```json
{
  "user_id": 456,
  "training_type_id": 3,
  "completion_date": "2025-12-10",
  "certificate_url": "https://storage.example.com/cert-123.pdf"
}
```

**Response:**
```json
{
  "id": 789,
  "user_id": 456,
  "training_type_id": 3,
  "training_type_name": "Forklift Safety Certification",
  "completion_date": "2025-12-10",
  "expiry_date": "2026-12-10",
  "status": "ACTIVE",
  "days_until_expiry": 359
}
```

#### **2.3 New Scheduled Job: Training Expiry Reminders**

```java
@Scheduled(cron = "0 0 9 * * *") // Daily at 9:00 AM
public void sendTrainingExpiryReminders() {
    LocalDate thirtyDaysFromNow = LocalDate.now().plusDays(30);
    
    // Find training expiring in next 30 days
    List<TrainingRecord> expiringSoon = trainingRecordRepository
        .findByExpiryDateBetweenAndStatus(
            LocalDate.now(), 
            thirtyDaysFromNow, 
            "ACTIVE"
        );
    
    // Group by user and send reminders
    Map<User, List<TrainingRecord>> userTrainingMap = groupByUser(expiringSoon);
    
    for (Map.Entry<User, List<TrainingRecord>> entry : userTrainingMap.entrySet()) {
        User user = entry.getKey();
        List<TrainingRecord> trainings = entry.getValue();
        
        // Check user preferences
        UserNotificationPreferences prefs = preferencesRepository.findByUserId(user.getId());
        if (prefs != null && !prefs.isTrainingExpiryEnabled()) {
            continue; // Skip if user disabled this notification
        }
        
        emailService.sendTrainingExpiryReminder(user, trainings);
    }
    
    // Also find expired training
    List<TrainingRecord> expired = trainingRecordRepository
        .findByExpiryDateBeforeAndStatus(LocalDate.now(), "ACTIVE");
    
    // Update status to EXPIRED
    expired.forEach(record -> {
        record.setStatus("EXPIRED");
        trainingRecordRepository.save(record);
        
        // Send urgent notification
        emailService.sendTrainingExpiredAlert(record.getUser(), record);
    });
}
```

#### **2.4 New Email Template: Training Expiry Reminder**

**Email should contain:**
- List of trainings expiring soon
- Days until expiry for each
- Renewal instructions
- Links to schedule renewal
- Consequences of expiry (e.g., "Cannot operate forklift after expiry")

---

### ⚠️ **Priority 3: Escalation Workflows (HIGH VALUE)**

**Current Problem:**
- Overdue CAPAs only notify the assignee
- No escalation to supervisors or management
- No severity-based escalation rules

**What Needs to Be Built:**

#### **3.1 New Database Table: `escalation_rules`**

```sql
CREATE TABLE escalation_rules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    module VARCHAR(50) NOT NULL, -- CAPA, INSPECTION, INCIDENT
    trigger_condition VARCHAR(100) NOT NULL, -- e.g., 'overdue_by_days'
    threshold_value INT NOT NULL, -- e.g., 7 days
    escalation_level INT NOT NULL, -- 1 = supervisor, 2 = manager, 3 = admin
    notify_roles VARCHAR(255), -- Comma-separated: SUPERVISOR,EHS_OFFICER
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_module (module)
);
```

**Default Rules to Insert:**
```sql
-- CAPA Escalation Rules
INSERT INTO escalation_rules (module, trigger_condition, threshold_value, escalation_level, notify_roles) VALUES
('CAPA', 'overdue_by_days', 7, 1, 'SUPERVISOR'),
('CAPA', 'overdue_by_days', 14, 2, 'SUPERVISOR,EHS_OFFICER'),
('CAPA', 'overdue_by_days', 21, 3, 'ADMIN');

-- Inspection Escalation Rules
INSERT INTO escalation_rules (module, trigger_condition, threshold_value, escalation_level, notify_roles) VALUES
('INSPECTION', 'overdue_by_days', 3, 1, 'SUPERVISOR'),
('INSPECTION', 'overdue_by_days', 7, 2, 'EHS_OFFICER');

-- Incident Escalation Rules (for open incidents)
INSERT INTO escalation_rules (module, trigger_condition, threshold_value, escalation_level, notify_roles) VALUES
('INCIDENT', 'open_for_days', 14, 1, 'SUPERVISOR'),
('INCIDENT', 'open_for_days', 30, 2, 'ADMIN');
```

#### **3.2 Escalation Tracking Table**

```sql
CREATE TABLE escalation_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    module VARCHAR(50) NOT NULL,
    record_id BIGINT NOT NULL, -- ID of the CAPA/Inspection/Incident
    escalation_level INT NOT NULL,
    escalated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    escalated_to_roles VARCHAR(255),
    notified_users TEXT, -- JSON array of user emails
    
    INDEX idx_module_record (module, record_id)
);
```

#### **3.3 New API Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/escalation-rules` | List all escalation rules (Admin only) |
| POST | `/api/escalation-rules` | Create new escalation rule (Admin only) |
| PUT | `/api/escalation-rules/{id}` | Update escalation rule (Admin only) |
| DELETE | `/api/escalation-rules/{id}` | Delete escalation rule (Admin only) |
| GET | `/api/escalation-history?module=CAPA&recordId=123` | View escalation history |

#### **3.4 Enhanced Scheduled Job: CAPA Overdue with Escalation**

```java
@Scheduled(cron = "0 0 8 * * *") // Daily at 8:00 AM
public void sendOverdueCapaRemindersWithEscalation() {
    List<CorrectiveAction> overdueCAPAs = capaRepository.findOverdue();
    
    for (CorrectiveAction capa : overdueCAPAs) {
        long daysOverdue = ChronoUnit.DAYS.between(capa.getDueDate(), LocalDate.now());
        
        // Get applicable escalation rules
        List<EscalationRule> rules = escalationRuleRepository
            .findByModuleAndThresholdValueLessThanEqual("CAPA", (int) daysOverdue);
        
        for (EscalationRule rule : rules) {
            // Check if already escalated at this level
            boolean alreadyEscalated = escalationHistoryRepository
                .existsByModuleAndRecordIdAndEscalationLevel(
                    "CAPA", 
                    capa.getId(), 
                    rule.getEscalationLevel()
                );
            
            if (!alreadyEscalated) {
                // Get users to notify based on roles
                List<User> usersToNotify = getUsersByRoles(rule.getNotifyRoles().split(","));
                
                // Send escalation emails
                emailService.sendCapaEscalationAlert(
                    capa, 
                    daysOverdue, 
                    rule.getEscalationLevel(), 
                    usersToNotify
                );
                
                // Record escalation
                EscalationHistory history = new EscalationHistory();
                history.setModule("CAPA");
                history.setRecordId(capa.getId());
                history.setEscalationLevel(rule.getEscalationLevel());
                history.setEscalatedToRoles(rule.getNotifyRoles());
                history.setNotifiedUsers(getUserEmails(usersToNotify));
                escalationHistoryRepository.save(history);
            }
        }
        
        // Also send regular reminder to assignee
        emailService.sendCapaOverdueNotification(Arrays.asList(capa), capa.getAssignedTo());
    }
}
```

#### **3.5 New Email Templates**

**Level 1 Escalation (7 days overdue):**
```
Subject: Action Required: CAPA {ID} Overdue by 7 Days

Dear Supervisor,

The following Corrective Action is now 7 days overdue:

CAPA ID: {capa_id}
Title: {title}
Assigned To: {assigned_user_name}
Due Date: {due_date}
Days Overdue: 7

Please follow up with the assignee to ensure completion.

[View CAPA Details] [Contact Assignee]
```

**Level 2 Escalation (14 days overdue):**
```
Subject: URGENT: CAPA {ID} Overdue by 14 Days

Dear Manager / EHS Officer,

Critical Alert: The following Corrective Action is now 14 days overdue:

CAPA ID: {capa_id}
Title: {title}
Priority: {priority}
Assigned To: {assigned_user_name}
Supervisor: {supervisor_name}
Due Date: {due_date}
Days Overdue: 14

Immediate action required. Please escalate with the assignee and supervisor.

[View CAPA Details] [View Escalation History]
```

**Level 3 Escalation (21 days overdue):**
```
Subject: CRITICAL: CAPA {ID} Overdue by 21 Days - Admin Intervention Required

Dear Admin,

Critical Escalation: The following Corrective Action is now 21 days overdue:

CAPA ID: {capa_id}
Title: {title}
Priority: {priority}
Assigned To: {assigned_user_name}
Supervisor: {supervisor_name}
Due Date: {due_date}
Days Overdue: 21

Administrative intervention required immediately.

Previous Escalations:
- Day 7: Notified Supervisor
- Day 14: Notified Manager/EHS Officer

[View CAPA Details] [Reassign CAPA] [View Escalation History]
```

---

### 🎨 **Priority 4: Custom Notification Rules (PHASE 2 - COMPLEX)**

**This is a complex feature requiring a rule engine. Recommend for Phase 2 implementation.**

**Concept:**
Allow admins to define custom "if-then" notification rules via UI.

**Example Rules:**
```
IF incident.severity = "CRITICAL"
THEN notify all_ehs_officers + admin
WITHIN 5 minutes
USING template "critical_incident_alert"

IF capa.priority = "HIGH" AND capa.status = "IN_PROGRESS"
THEN notify supervisor
EVERY 3 days
UNTIL status = "COMPLETED"

IF risk_assessment.risk_level = "EXTREME"
THEN notify admin + site_manager + ehs_officers
WITHIN 1 minute
USING template "extreme_risk_alert"
```

#### **4.1 Database Tables Needed**

```sql
-- Custom notification rules
CREATE TABLE notification_rules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    module VARCHAR(50) NOT NULL, -- INCIDENT, CAPA, INSPECTION, RISK_ASSESSMENT
    is_active BOOLEAN DEFAULT true,
    
    -- Trigger conditions (JSON)
    trigger_conditions JSON, -- e.g., {"severity": "CRITICAL", "type": "INJURY"}
    
    -- Notification settings (JSON)
    notification_settings JSON, -- e.g., {"recipients": ["admin", "ehs_officers"], "template": "critical_alert", "delay_minutes": 0}
    
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Email templates
CREATE TABLE email_templates (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    subject VARCHAR(255) NOT NULL,
    html_body TEXT NOT NULL,
    variables JSON, -- List of available placeholders like {{incident_id}}, {{severity}}
    category VARCHAR(50), -- INCIDENT, CAPA, INSPECTION, CUSTOM
    is_system_template BOOLEAN DEFAULT false, -- System templates cannot be deleted
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### **4.2 API Endpoints Needed**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notification-rules` | List all custom rules |
| POST | `/api/notification-rules` | Create custom rule |
| PUT | `/api/notification-rules/{id}` | Update rule |
| DELETE | `/api/notification-rules/{id}` | Delete rule |
| POST | `/api/notification-rules/{id}/test` | Test rule with sample data |
| GET | `/api/email-templates` | List all email templates |
| POST | `/api/email-templates` | Create custom template |
| PUT | `/api/email-templates/{id}` | Update template |
| DELETE | `/api/email-templates/{id}` | Delete template (non-system only) |

#### **4.3 Rule Engine Logic**

```java
@Service
public class NotificationRuleEngine {
    
    public void evaluateRules(String module, Object entity) {
        List<NotificationRule> activeRules = ruleRepository
            .findByModuleAndIsActive(module, true);
        
        for (NotificationRule rule : activeRules) {
            if (matchesConditions(entity, rule.getTriggerConditions())) {
                // Rule matched, send notification
                NotificationSettings settings = rule.getNotificationSettings();
                
                List<User> recipients = resolveRecipients(settings.getRecipients());
                EmailTemplate template = templateRepository.findByName(settings.getTemplate());
                
                String htmlBody = renderTemplate(template, entity);
                
                for (User recipient : recipients) {
                    // Check user preferences
                    if (shouldSendToUser(recipient, module)) {
                        emailService.sendHtmlEmail(
                            recipient.getEmail(),
                            template.getSubject(),
                            htmlBody
                        );
                    }
                }
            }
        }
    }
    
    private boolean matchesConditions(Object entity, JSON conditions) {
        // Parse conditions and evaluate against entity properties
        // Example: if conditions = {"severity": "CRITICAL"}, check if entity.severity == "CRITICAL"
        // Supports: equals, not_equals, greater_than, less_than, contains, in_list
    }
}
```

**Note:** This is a simplified concept. Full implementation requires:
- JSON condition parser
- Template rendering engine (e.g., Thymeleaf, FreeMarker)
- Admin UI for rule builder
- Testing framework for rules
- Audit logging for rule executions

---

## 📋 **IMPLEMENTATION PRIORITY SUMMARY**

### **Must Implement Now (Critical)**
1. ✅ **User Notification Preferences** - Frontend already has UI, backend must respect it
   - Estimated effort: 2-3 days
   - Impact: Prevents spam, improves user experience

### **Should Implement Soon (High Value)**
2. ⏳ **Training Expiry Alerts** - New module, high business value
   - Estimated effort: 5-7 days
   - Impact: Compliance tracking, prevents expired certifications

3. ⏳ **Escalation Workflows** - Automatic management alerts
   - Estimated effort: 3-5 days
   - Impact: Ensures critical items don't fall through cracks

### **Nice to Have (Future Enhancement)**
4. 🔮 **Custom Notification Rules** - Advanced rule engine
   - Estimated effort: 10-15 days
   - Impact: Maximum flexibility, but complex to build and maintain
   - Recommendation: Phase 2 after core features stabilize

---

## 🧪 **TESTING REQUIREMENTS**

### **For Each New Feature:**

1. **Unit Tests:**
   - Email preference checking logic
   - Scheduled job execution
   - Escalation rule matching
   - Template rendering

2. **Integration Tests:**
   - API endpoints for preferences
   - Database operations
   - Email sending (use mock SMTP server)

3. **End-to-End Tests:**
   - Create incident → verify email sent
   - Update preferences → verify emails respect settings
   - Simulate overdue CAPA → verify escalation emails

4. **Manual Testing:**
   - Configure SMTP via dashboard
   - Test email connection
   - Create test data and verify emails received
   - Check email formatting in different clients (Gmail, Outlook, etc.)

---

## 📞 **FRONTEND INTEGRATION NOTES**

### **Already Implemented in Frontend:**

1. ✅ **Email Settings Page** (`email-settings.html`)
   - SMTP configuration form
   - Test connection button
   - Admin-only access

2. ✅ **User Notification Preferences** (`settings.html` lines 122-175)
   - Toggle switches for each notification type
   - Ready to integrate with backend API

3. ✅ **Notifications Display** (`notifications.html`)
   - List of received notifications
   - Mark as read functionality

### **Frontend Changes Needed:**

1. **Connect Settings Page to API:**
```javascript
// In settings.html
async function saveNotificationPreferences() {
    const prefs = {
        incident_assignment_enabled: document.getElementById('incidentAssignment').checked,
        incident_status_change_enabled: document.getElementById('incidentStatusChange').checked,
        capa_assigned_enabled: document.getElementById('capaAssigned').checked,
        capa_due_date_enabled: document.getElementById('capaDueDate').checked,
        capa_overdue_enabled: document.getElementById('capaOverdue').checked,
        inspection_scheduled_enabled: document.getElementById('inspectionScheduled').checked,
        inspection_completed_enabled: document.getElementById('inspectionCompleted').checked
    };
    
    const response = await ApiUtils.post('/api/user-preferences/notifications', prefs);
    
    if (response.ok) {
        showSuccess('Notification preferences saved');
    }
}
```

2. **Add Training Module Pages** (if Priority 2 implemented):
   - `training-records.html` - List of training records
   - `training-detail.html` - Training record detail/renewal
   - `training-types.html` - Admin page to manage training types

3. **Add Escalation History View** (if Priority 3 implemented):
   - Show escalation timeline on CAPA detail page
   - Visual indicator of escalation level (Level 1/2/3)

---

## 📧 **EMAIL CONFIGURATION GUIDE**

### **Gmail Setup (Recommended for Development):**

1. Enable 2-Factor Authentication on your Google account
2. Generate App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Generate password for "Mail"
3. Configure via Dashboard:
   - SMTP Host: `smtp.gmail.com`
   - SMTP Port: `587`
   - Username: `your-email@gmail.com`
   - Password: `[16-character app password]`
   - Encryption: `TLS`

### **Microsoft 365/Outlook Setup:**

- SMTP Host: `smtp.office365.com`
- SMTP Port: `587`
- Username: `your-email@company.com`
- Password: `[your password]`
- Encryption: `TLS`

### **Custom SMTP Server:**

Ensure your SMTP server allows:
- Port 587 (TLS) or 465 (SSL)
- Authentication
- Relay from your application server IP

---

## ✅ **ACCEPTANCE CRITERIA**

### **Priority 1: User Preferences**
- [ ] User can toggle notification preferences via settings page
- [ ] Backend checks preferences before sending any email
- [ ] Default preferences created for new users
- [ ] Admins always receive critical alerts regardless of preferences

### **Priority 2: Training Expiry**
- [ ] Training records can be created via API
- [ ] Expiry date auto-calculated from completion date
- [ ] Daily job sends reminders 30 days before expiry
- [ ] Expired training marked as "EXPIRED" automatically
- [ ] Frontend displays training records and expiry status

### **Priority 3: Escalation Workflows**
- [ ] Escalation rules configurable via API
- [ ] Overdue CAPAs escalate at 7, 14, 21 days
- [ ] Each escalation level notifies appropriate roles
- [ ] Escalation history tracked in database
- [ ] Escalation timeline visible on detail pages

### **Priority 4: Custom Rules** (Phase 2)
- [ ] Admins can create custom notification rules via UI
- [ ] Rule engine evaluates conditions correctly
- [ ] Custom email templates can be created
- [ ] Rules can be tested before activation
- [ ] Audit log tracks rule executions

---

## 📚 **ADDITIONAL RESOURCES**

- **Spring Email Documentation:** https://docs.spring.io/spring-framework/reference/integration/email.html
- **Cron Expression Guide:** https://www.baeldung.com/cron-expressions
- **HTML Email Best Practices:** https://www.campaignmonitor.com/css/
- **Gmail SMTP Settings:** https://support.google.com/mail/answer/7126229

---

## 🎯 **QUICK START FOR BACKEND TEAM**

1. **Day 1-2: User Preferences**
   - Create `user_notification_preferences` table
   - Implement preference API endpoints
   - Update email service to check preferences

2. **Day 3-7: Training Module**
   - Create training tables
   - Implement training API endpoints
   - Create scheduled job for expiry reminders
   - Design email template

3. **Day 8-12: Escalation Workflows**
   - Create escalation rules table
   - Implement escalation API endpoints
   - Enhance CAPA overdue job with escalation logic
   - Design escalation email templates

4. **Phase 2: Custom Rules**
   - Design rule engine architecture
   - Create notification rules and templates tables
   - Build rule evaluation engine
   - Create admin UI for rule management

---

**Document Version:** 1.0  
**Last Updated:** December 16, 2025  
**Author:** Development Team  
**Status:** Ready for Backend Implementation
