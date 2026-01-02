# HSE Management System - Testing Guide
## Role-Based Access Control & Data Filtering

**Date:** December 15, 2025  
**Status:** Backend filters implemented ✅  
**Frontend:** Synchronized ✅

---

## Test Accounts Required

You'll need test accounts for each role:

```
ADMIN Account:
- Email: admin@hseapp.com
- Password: Admin@123
- Role: ADMIN

EHS Officer Account:
- Email: ehs@hseapp.com
- Password: (ask backend team)
- Role: EHS_OFFICER

Supervisor Account:
- Email: supervisor@hseapp.com
- Password: (ask backend team)
- Role: SUPERVISOR

Worker Account:
- Email: worker@hseapp.com
- Password: (ask backend team)
- Role: WORKER
```

---

## Test Case 1: Page Access Control

### Expected Behavior: Users should only see menu items they have access to

**Steps:**

1. **Login as WORKER**
   - ✅ Should see: Dashboard, Incidents, Notifications, Profile
   - ❌ Should NOT see: CAPAs, Inspections, Risk Assessments, Environmental, Reports, Analytics, Admin Zone, Compliance, Documents, Settings

2. **Login as SUPERVISOR**
   - ✅ Should see: Dashboard, Incidents, CAPAs, Inspections, Risk Assessments, Reports, Notifications, Profile
   - ❌ Should NOT see: Environmental, Analytics, Admin Zone, Compliance, Documents, Email Settings

3. **Login as EHS_OFFICER**
   - ✅ Should see: Everything EXCEPT Admin Zone (Users, Access Requests, Audit Log, Settings)
   - ❌ Should NOT see: Users, Access Requests, Audit Log, Settings

4. **Login as ADMIN**
   - ✅ Should see: EVERYTHING (all menu items visible)

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 2: Direct URL Access Protection

### Expected Behavior: Users blocked from pages even if they type URL directly

**Steps:**

1. **Login as WORKER**
2. Try to navigate directly to: `http://localhost:3002/corrective-actions.html`
3. **Expected:** Alert "Access denied: WORKER cannot access corrective-actions.html" and redirect to dashboard

4. **Login as SUPERVISOR**
5. Try to navigate directly to: `http://localhost:3002/users.html`
6. **Expected:** Alert "Access denied: SUPERVISOR cannot access users.html" and redirect to dashboard

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 3: Data Filtering - Incidents (CRITICAL TEST)

### Expected Behavior: Workers only see their own incidents, others see all

**Setup:**
- Create 3 incidents:
  - Incident A: Created by Worker1 (userId=25)
  - Incident B: Created by Worker2 (userId=26)
  - Incident C: Created by Supervisor (userId=15)

**Steps:**

1. **Login as Worker1 (userId=25)**
   - Navigate to Incidents page
   - **Expected:** Should see ONLY Incident A (created by them)
   - **Count:** 1 incident
   - Open browser DevTools → Network tab
   - Check response from `GET /api/incidents`
   - **Expected Response:** `[{ id: ..., createdBy: 25 }]`

2. **Login as Worker2 (userId=26)**
   - Navigate to Incidents page
   - **Expected:** Should see ONLY Incident B (created by them)
   - **Count:** 1 incident
   - Check response from `GET /api/incidents`
   - **Expected Response:** `[{ id: ..., createdBy: 26 }]`

3. **Login as SUPERVISOR**
   - Navigate to Incidents page
   - **Expected:** Should see ALL 3 incidents (A, B, C)
   - **Count:** 3 incidents
   - Check response from `GET /api/incidents`
   - **Expected Response:** `[{ id: ..., createdBy: 25 }, { id: ..., createdBy: 26 }, { id: ..., createdBy: 15 }]`

4. **Login as EHS_OFFICER**
   - Navigate to Incidents page
   - **Expected:** Should see ALL 3 incidents (A, B, C)
   - **Count:** 3 incidents

5. **Login as ADMIN**
   - Navigate to Incidents page
   - **Expected:** Should see ALL 3 incidents (A, B, C)
   - **Count:** 3 incidents

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 4: Data Filtering - Notifications

### Expected Behavior: All users (including ADMIN) only see their own notifications

**Setup:**
- Create notifications for different users:
  - Notification 1: For Admin (userId=1)
  - Notification 2: For Worker (userId=25)
  - Notification 3: For Supervisor (userId=15)

**Steps:**

1. **Login as ADMIN**
   - Navigate to Notifications page
   - **Expected:** Should see ONLY Notification 1
   - Check API: `GET /api/notifications` should return only userId=1 notifications

2. **Login as WORKER**
   - Navigate to Notifications page
   - **Expected:** Should see ONLY Notification 2
   - Check API: `GET /api/notifications` should return only userId=25 notifications

3. **Login as SUPERVISOR**
   - Navigate to Notifications page
   - **Expected:** Should see ONLY Notification 3
   - Check API: `GET /api/notifications` should return only userId=15 notifications

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 5: CAPAs Access

### Expected Behavior: Workers cannot access CAPAs page or API

**Steps:**

1. **Login as WORKER**
   - Check sidebar: CAPA menu item should be hidden ✅
   - Try direct URL: `http://localhost:3002/corrective-actions.html`
   - **Expected:** Access denied alert ✅
   - Open DevTools → Console → Type: `fetch('http://localhost:8081/api/capas', { headers: { 'Authorization': 'Bearer ' + localStorage.getItem('jwtToken') }})`
   - **Expected:** Backend should return 403 Forbidden or empty result

2. **Login as SUPERVISOR**
   - Navigate to Corrective Actions page
   - **Expected:** Should see ALL CAPAs from all users
   - Can click "Create CAPA" button ✅
   - Should NOT see "Edit" buttons on existing CAPAs ❌

3. **Login as EHS_OFFICER**
   - Navigate to Corrective Actions page
   - **Expected:** Should see ALL CAPAs from all users
   - Can click "Create CAPA" button ✅
   - Should see "Edit" buttons on CAPAs ✅

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 6: Edit Permissions

### Expected Behavior: Supervisors can create but not edit existing records

**Steps:**

1. **Login as SUPERVISOR**
   - Navigate to Incidents page
   - Click on any incident
   - **Expected:** Should see "View Details" button, NOT "Edit" button
   - Try direct URL: `http://localhost:3002/incident-edit.html?id=123`
   - **Expected:** Access denied (not in their allowed pages)

2. **Login as EHS_OFFICER**
   - Navigate to Incidents page
   - Click on any incident
   - **Expected:** Should see "Edit" button ✅
   - Can navigate to edit page successfully ✅

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 7: Admin Zone

### Expected Behavior: Only ADMIN can access admin zone pages

**Steps:**

1. **Login as EHS_OFFICER**
   - Check sidebar: "ADMIN ZONE" section should be hidden
   - Try direct URL: `http://localhost:3002/users.html`
   - **Expected:** Access denied alert

2. **Login as SUPERVISOR**
   - Try direct URL: `http://localhost:3002/settings.html`
   - **Expected:** Access denied alert

3. **Login as ADMIN**
   - Check sidebar: "ADMIN ZONE" section should be visible
   - Navigate to Users page ✅
   - Navigate to Access Requests page ✅
   - Navigate to Audit Log page ✅
   - Navigate to Settings page ✅

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 8: Environmental Module

### Expected Behavior: Only ADMIN and EHS_OFFICER can access environmental data

**Steps:**

1. **Login as SUPERVISOR**
   - Check sidebar: Environmental Data menu should be hidden
   - Try direct URL: `http://localhost:3002/environmental-data.html`
   - **Expected:** Access denied alert

2. **Login as EHS_OFFICER**
   - Navigate to Environmental Data page ✅
   - Should see all environmental records
   - Can create/edit environmental data ✅

**Result:** ✅ PASS / ❌ FAIL

---

## Test Case 9: JWT Token in API Requests

### Expected Behavior: All API requests include JWT token for backend filtering

**Steps:**

1. **Login as any user**
2. Open DevTools → Network tab
3. Navigate to any data page (Incidents, CAPAs, etc.)
4. Check API request headers
5. **Expected:** 
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
6. Backend should decode this token to get userId and userRole
7. Backend should apply filters based on role

**Result:** ✅ PASS / ❌ FAIL

---

## Common Issues & Troubleshooting

### Issue 1: "Access denied" alert but page loads anyway
**Cause:** auth-guard.js not redirecting properly  
**Fix:** Check browser console for errors, ensure auth-guard.js loads before page content

### Issue 2: WORKER sees all incidents instead of just their own
**Cause:** Backend not filtering by createdBy  
**Fix:** Backend needs to implement: `incidentRepository.findByCreatedBy(userId)` for WORKER role

### Issue 3: Menu items still showing for restricted roles
**Cause:** sidebar-manager.js not running or role not set in localStorage  
**Fix:** Check localStorage has 'userRole' key, check console for sidebar-manager errors

### Issue 4: API returns 401 Unauthorized
**Cause:** JWT token expired or invalid  
**Fix:** Logout and login again to get fresh token

### Issue 5: API returns 403 Forbidden for valid requests
**Cause:** Backend role check too strict or JWT role claim incorrect  
**Fix:** Check backend logs, verify JWT token contains correct role claim

---

## Browser DevTools Debugging

### Check Current User Info
```javascript
// Open DevTools Console and run:
console.log('User ID:', localStorage.getItem('userId'));
console.log('User Role:', localStorage.getItem('userRole'));
console.log('User Name:', localStorage.getItem('userName'));
console.log('JWT Token:', localStorage.getItem('jwtToken'));
```

### Test API Manually
```javascript
// Test incidents API with current user's token
fetch('http://localhost:8081/api/incidents', {
    headers: {
        'Authorization': 'Bearer ' + localStorage.getItem('jwtToken')
    }
})
.then(r => r.json())
.then(data => console.log('Incidents:', data));
```

### Check Permissions
```javascript
// Check if current role has access to a page
console.log('Has access to corrective-actions.html:', 
    hasPageAccess(localStorage.getItem('userRole'), 'corrective-actions.html')
);
```

---

## Success Criteria

All test cases should **PASS** for system to be production-ready:

- ✅ Page access control working (users can't access unauthorized pages)
- ✅ Data filtering working (workers only see own records)
- ✅ Edit restrictions working (supervisors can't edit)
- ✅ Admin zone protected (only ADMIN access)
- ✅ JWT tokens sent with all API requests
- ✅ Backend correctly filters data based on role

---

## Report Template

**Tested By:** ________________  
**Date:** ________________  
**Browser:** ________________ (Chrome/Firefox/Safari)  
**Backend URL:** http://localhost:8081  
**Frontend URL:** http://localhost:3002  

| Test Case | Status | Notes |
|-----------|--------|-------|
| 1. Page Access Control | ✅ / ❌ | |
| 2. Direct URL Protection | ✅ / ❌ | |
| 3. Incident Filtering | ✅ / ❌ | |
| 4. Notification Filtering | ✅ / ❌ | |
| 5. CAPAs Access | ✅ / ❌ | |
| 6. Edit Permissions | ✅ / ❌ | |
| 7. Admin Zone | ✅ / ❌ | |
| 8. Environmental Module | ✅ / ❌ | |
| 9. JWT Token Headers | ✅ / ❌ | |

**Overall Status:** ✅ READY FOR PRODUCTION / ❌ NEEDS FIXES

**Issues Found:**
1. 
2. 
3.

---

**Next Steps After Testing:**
1. Fix any failed test cases
2. Retest failed scenarios
3. Document any edge cases discovered
4. Update user documentation with role capabilities
5. Deploy to staging environment for UAT
