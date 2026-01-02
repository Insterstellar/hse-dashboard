# Role-Based Access Control (RBAC) Summary

## Synchronized Permissions
Both `permissions.js` and `sidebar-manager.js` are now perfectly aligned.

---

## ADMIN (Administrator)
**Full system access with all privileges**

### Accessible Pages:
- ✅ Dashboard (index.html, dashboard-sales.html)
- ✅ User Management (users.html, user-create/edit/detail.html) - **ADMIN ONLY**
- ✅ Incidents (incidents.html, incident-create/edit/detail.html)
- ✅ Corrective Actions (corrective-actions.html, capa-create/edit/detail.html)
- ✅ Inspections (inspections.html, inspection-create/edit/detail.html)
- ✅ Risk Assessments (risk-assessments.html, risk-assessment-create/edit/detail.html)
- ✅ Environmental (environmental-data.html, environmental-data-create/edit/detail.html)
- ✅ Reports & Analytics (reports.html, analytics.html)
- ✅ Admin Zone (access-requests.html, audit-log.html, settings.html) - **ADMIN ONLY**
- ✅ Compliance (compliance-calendar.html)
- ✅ Documents (document-management.html)
- ✅ Notifications (notifications.html)
- ✅ Email Settings (email-settings.html)
- ✅ Profile (profile.html)

**Permissions:** CREATE, READ, UPDATE, DELETE on all resources

---

## EHS_OFFICER (EHS Officer)
**HSE operations management without admin privileges**

### Accessible Pages:
- ✅ Dashboard (index.html, dashboard-sales.html)
- ✅ Incidents (incidents.html, incident-create/edit/detail.html)
- ✅ Corrective Actions (corrective-actions.html, capa-create/edit/detail.html)
- ✅ Inspections (inspections.html, inspection-create/edit/detail.html)
- ✅ Risk Assessments (risk-assessments.html, risk-assessment-create/edit/detail.html)
- ✅ Environmental (environmental-data.html, environmental-data-create/edit/detail.html)
- ✅ Reports & Analytics (reports.html, analytics.html)
- ✅ Compliance (compliance-calendar.html)
- ✅ Documents (document-management.html)
- ✅ Notifications (notifications.html)
- ✅ Email Settings (email-settings.html)
- ✅ Profile (profile.html)

### Restricted From:
- ❌ User Management (ADMIN ONLY)
- ❌ Admin Zone (access-requests, audit-log, settings) (ADMIN ONLY)

**Permissions:** CREATE, READ, UPDATE, DELETE on HSE resources

---

## SUPERVISOR
**Field operations with create and view access**

### Accessible Pages:
- ✅ Dashboard (index.html, dashboard-sales.html)
- ✅ Incidents (incidents.html, incident-create.html, incident-detail.html) - **CREATE & VIEW ONLY**
- ✅ Corrective Actions (corrective-actions.html, capa-create.html, capa-detail.html) - **CREATE & VIEW ONLY**
- ✅ Inspections (inspections.html, inspection-create.html, inspection-detail.html) - **CREATE & VIEW ONLY**
- ✅ Risk Assessments (risk-assessments.html, risk-assessment-create.html, risk-assessment-detail.html) - **CREATE & VIEW ONLY**
- ✅ Reports (reports.html) - **VIEW ONLY**
- ✅ Notifications (notifications.html)
- ✅ Profile (profile.html)

### Restricted From:
- ❌ User Management
- ❌ Admin Zone
- ❌ Environmental Data
- ❌ Analytics
- ❌ Compliance Calendar
- ❌ Document Management
- ❌ Email Settings
- ❌ All EDIT pages (cannot edit existing records, only create new ones)

**Permissions:** CREATE, READ on own submissions; UPDATE team data

---

## WORKER
**Limited access - reporting only**

### Accessible Pages:
- ✅ Dashboard (index.html, dashboard-sales.html)
- ✅ Incidents (incidents.html, incident-create.html, incident-detail.html) - **REPORT & VIEW OWN ONLY**
- ✅ Notifications (notifications.html)
- ✅ Profile (profile.html)

### Restricted From:
- ❌ All other HSE operations pages
- ❌ User Management
- ❌ Admin Zone
- ❌ Environmental, Reports, Analytics
- ❌ Compliance, Documents, Settings
- ❌ All EDIT pages

**Permissions:** CREATE (own incidents), READ (own records)

---

## Key Security Rules

1. **Sidebar Visibility:** If a role cannot access a page, the menu item is hidden
2. **Page Access Guard:** If a user tries to directly navigate to a restricted page, they are blocked
3. **Edit Restrictions:** 
   - SUPERVISORS can CREATE but not EDIT existing records
   - WORKERS can only CREATE and VIEW their own incidents
4. **Admin Zone:** Only ADMIN role can access user management, access requests, audit logs, and system settings
5. **Environmental Module:** Only ADMIN and EHS_OFFICER roles
6. **Analytics:** Only ADMIN and EHS_OFFICER roles

---

## File Synchronization Status

✅ **permissions.js** - Updated with actual filenames (capa-*.html, environmental-data-*.html, profile.html)
✅ **sidebar-manager.js** - Updated to match permissions.js exactly
✅ **All roles aligned** - No conflicts between permission systems
✅ **Removed non-existent pages** - training-*.html (not in project)
✅ **Added missing pages** - environmental-data-create/edit/detail.html

**Last Updated:** December 15, 2025
