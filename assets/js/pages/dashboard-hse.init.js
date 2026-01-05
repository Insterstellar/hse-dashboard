/*
 * HSE Management System - Dashboard
 * Main dashboard with statistics, charts, and recent activities
 */

(function() {
    'use strict';

    let incidentTrendChart, statusDistributionChart, severityPieChart, monthlyComparisonChart;

    // Load dashboard data
    async function loadDashboard() {
        try {
            const data = await ApiUtils.get(HSE_CONFIG.API.DASHBOARD.STATS);
            
            // Update statistics cards
            updateStatCards(data);
            
            // Populate recent incidents table
            populateRecentIncidents(data.recentIncidents || []);
            
            // Populate overdue CAPAs
            populateOverdueCAPAs(data.overdueCAPAs || []);
            
            // Load charts
            loadIncidentTrendChart(data.incidentTrend || []);
            loadStatusDistributionChart(data.incidentStats || {});
            loadSeverityPieChart(data.incidentStats || {});
            loadMonthlyComparisonChart(data.monthlyComparison || {});
            
        } catch (error) {
            console.error('Error loading dashboard:', error);
            UIUtils.showError('Failed to load dashboard data');
        }
    }

    // Update statistics cards
    function updateStatCards(data) {
        // Total Incidents
        document.getElementById('totalIncidents').textContent = data.incidentStats?.total || 0;
        
        // Open Incidents
        document.getElementById('openIncidents').textContent = data.incidentStats?.open || 0;
        
        // Open CAPAs
        document.getElementById('openCAPAs').textContent = data.correctiveActionStats?.open || 0;
        
        // Pending Inspections
        document.getElementById('pendingInspections').textContent = data.inspectionStats?.pending || 0;
        
        // Closed Incidents
        document.getElementById('closedIncidents').textContent = data.incidentStats?.closed || 0;
        
        // Completed Inspections
        document.getElementById('completedInspections').textContent = data.inspectionStats?.completed || 0;
        
        // Environmental Records
        document.getElementById('environmentalRecords').textContent = data.environmentalStats?.totalRecords || 0;
        
        // Risk Assessments
        document.getElementById('riskAssessments').textContent = data.riskAssessmentStats?.total || 0;
    }

    // Populate recent incidents table
    function populateRecentIncidents(incidents) {
        const tbody = document.getElementById('recentIncidentsTable');
        
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (incidents.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No recent incidents</td></tr>';
            return;
        }
        
        incidents.forEach(incident => {
            const row = `
                <tr>
                    <td><a href="incident-detail.html?id=${incident.id}" class="text-body fw-medium">${incident.id}</a></td>
                    <td>${UIUtils.truncate(incident.title, 40)}</td>
                    <td><span class="badge bg-${UIUtils.getTypeColor(incident.type)}">${incident.type.replace('_', ' ')}</span></td>
                    <td><span class="badge bg-${UIUtils.getSeverityColor(incident.severity)}">${incident.severity}</span></td>
                    <td><span class="badge bg-${UIUtils.getStatusColor(incident.status)}">${incident.status.replace('_', ' ')}</span></td>
                    <td class="text-muted">${UIUtils.formatDate(incident.reportedAt)}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    // Populate overdue CAPAs
    function populateOverdueCAPAs(capas) {
        const tbody = document.getElementById('overdueCAPAsTable');
        
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (capas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No overdue corrective actions</td></tr>';
            return;
        }
        
        capas.forEach(capa => {
            const row = `
                <tr>
                    <td><a href="corrective-action-detail.html?id=${capa.id}" class="text-body fw-medium">${capa.id}</a></td>
                    <td>${UIUtils.truncate(capa.title, 40)}</td>
                    <td><span class="badge bg-${UIUtils.getStatusColor(capa.status)}">${capa.status.replace('_', ' ')}</span></td>
                    <td class="text-danger">${UIUtils.formatDate(capa.dueDate)}</td>
                    <td>${capa.assignedTo || 'Unassigned'}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    // Load incident trend chart (Line Chart)
    function loadIncidentTrendChart(trendData) {
        const chartElement = document.querySelector("#incidentTrendChart");
        
        if (!chartElement) return;
        
        // Destroy existing chart if any
        if (incidentTrendChart) {
            incidentTrendChart.destroy();
        }
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        // Use real data from backend, or show zeros if no data exists
        const data = trendData.length ? trendData : Array(12).fill(0);
        
        const options = {
            series: [{
                name: 'Incidents',
                data: data
            }],
            chart: {
                type: 'line',
                height: 300,
                toolbar: { show: false }
            },
            stroke: {
                curve: 'smooth',
                width: 3
            },
            xaxis: {
                categories: months
            },
            colors: ['#1f58c7'],
            markers: {
                size: 4
            }
        };
        
        incidentTrendChart = new ApexCharts(chartElement, options);
        incidentTrendChart.render();
    }

    // Load status distribution chart (Donut Chart)
    function loadStatusDistributionChart(incidentStats) {
        const chartElement = document.querySelector("#statusDistributionChart");
        
        if (!chartElement) return;
        
        // Destroy existing chart if any
        if (statusDistributionChart) {
            statusDistributionChart.destroy();
        }
        
        const series = [
            incidentStats.open || 0,
            incidentStats.inProgress || 0,
            incidentStats.closed || 0,
            incidentStats.investigating || 0
        ];
        
        const options = {
            series: series,
            labels: ['Open', 'In Progress', 'Closed', 'Investigating'],
            chart: {
                type: 'donut',
                height: 300
            },
            colors: ['#0d6efd', '#ffc107', '#198754', '#0dcaf0'],
            legend: {
                position: 'bottom'
            },
            dataLabels: {
                enabled: true
            }
        };
        
        statusDistributionChart = new ApexCharts(chartElement, options);
        statusDistributionChart.render();
    }

    // Load severity pie chart
    function loadSeverityPieChart(incidentStats) {
        const chartElement = document.querySelector("#severityPieChart");
        
        if (!chartElement) return;
        
        // Destroy existing chart if any
        if (severityPieChart) {
            severityPieChart.destroy();
        }
        
        const series = [
            incidentStats.severityLow || 0,
            incidentStats.severityMedium || 0,
            incidentStats.severityHigh || 0,
            incidentStats.severityCritical || 0
        ];
        
        const options = {
            series: series,
            labels: ['Low', 'Medium', 'High', 'Critical'],
            chart: {
                type: 'pie',
                height: 300
            },
            colors: ['#198754', '#ffc107', '#dc3545', '#212529'],
            legend: {
                position: 'bottom'
            }
        };
        
        severityPieChart = new ApexCharts(chartElement, options);
        severityPieChart.render();
    }

    // Load monthly comparison chart
    function loadMonthlyComparisonChart(comparisonData) {
        const chartElement = document.querySelector("#monthlyComparisonChart");
        
        if (!chartElement) return;
        
        // Destroy existing chart if any
        if (monthlyComparisonChart) {
            monthlyComparisonChart.destroy();
        }
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        
        const options = {
            series: [
                {
                    name: 'Incidents',
                    data: comparisonData.incidents || Array(6).fill(0)
                },
                {
                    name: 'CAPAs',
                    data: comparisonData.capas || Array(6).fill(0)
                },
                {
                    name: 'Inspections',
                    data: comparisonData.inspections || Array(6).fill(0)
                }
            ],
            chart: {
                type: 'bar',
                height: 300,
                toolbar: { show: false }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '55%',
                    endingShape: 'rounded'
                }
            },
            dataLabels: {
                enabled: false
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            xaxis: {
                categories: months
            },
            colors: ['#1f58c7', '#ffc107', '#198754'],
            legend: {
                position: 'top'
            },
            fill: {
                opacity: 1
            }
        };
        
        monthlyComparisonChart = new ApexCharts(chartElement, options);
        monthlyComparisonChart.render();
    }

    // Load Training Alerts Widgets
    async function loadTrainingAlerts() {
        console.log('Loading training alerts...');
        
        const token = localStorage.getItem('jwtToken');
        const API_BASE_URL = window.HSE_CONFIG?.API?.BASE_URL || 'http://localhost:8081';
        
        const expiringCountEl = document.getElementById('expiringCount');
        const expiredCountEl = document.getElementById('expiredCount');
        if (expiringCountEl) expiringCountEl.textContent = '0';
        if (expiredCountEl) expiredCountEl.textContent = '0';

        try {
            // Load expiring training
            try {
                console.log('Fetching expiring training from:', `${API_BASE_URL}/api/training/records/expiring?daysAhead=30`);
                
                const controller = new AbortController();
                const timeoutId = setTimeout(() => {
                    console.warn('Fetch timeout - aborting expiring request');
                    controller.abort();
                }, 5000);
                
                const expiringResponse = await fetch(`${API_BASE_URL}/api/training/records/expiring?daysAhead=30`, {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                console.log('Expiring training response status:', expiringResponse.status);

                if (expiringResponse.ok) {
                    const expiringData = await expiringResponse.json();
                    console.log('Expiring training data received:', expiringData);
                    renderExpiringWidget(expiringData);
                    if (expiringCountEl) {
                        expiringCountEl.textContent = Array.isArray(expiringData) ? expiringData.length : 0;
                    }
                } else {
                    const errorText = await expiringResponse.text();
                    console.warn('Expiring training response not OK:', expiringResponse.status, errorText);
                    document.getElementById('expiringTrainingWidget').innerHTML = `
                        <div class="text-center py-4">
                            <i class="bx bx-info-circle font-size-36 text-muted mb-3"></i>
                            <p class="text-muted mb-0">API Error (${expiringResponse.status})</p>
                            <small class="text-muted d-block mt-2">Check backend endpoint</small>
                        </div>
                    `;
                }
            } catch (expError) {
                console.error('Error loading expiring training:', expError);
                const errorMsg = expError.name === 'AbortError' ? 'Request timeout (5s)' : expError.message;
                document.getElementById('expiringTrainingWidget').innerHTML = `
                    <div class="text-center py-4">
                        <i class="bx bx-error-circle font-size-36 text-warning mb-3"></i>
                        <p class="text-muted mb-0">Connection Error</p>
                        <small class="text-muted d-block mt-2">${errorMsg}</small>
                    </div>
                `;
            }

            // Load expired training
            try {
                console.log('Fetching expired training from:', `${API_BASE_URL}/api/training/records/expired`);
                
                const controller = new AbortController();
                const timeoutId = setTimeout(() => {
                    console.warn('Fetch timeout - aborting expired request');
                    controller.abort();
                }, 5000);
                
                const expiredResponse = await fetch(`${API_BASE_URL}/api/training/records/expired`, {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                console.log('Expired training response status:', expiredResponse.status);

                if (expiredResponse.ok) {
                    const expiredData = await expiredResponse.json();
                    console.log('Expired training data received:', expiredData);
                    renderExpiredWidget(expiredData);
                    if (expiredCountEl) {
                        expiredCountEl.textContent = Array.isArray(expiredData) ? expiredData.length : 0;
                    }
                } else {
                    const errorText = await expiredResponse.text();
                    console.warn('Expired training response not OK:', expiredResponse.status, errorText);
                    document.getElementById('expiredTrainingWidget').innerHTML = `
                        <div class="text-center py-4">
                            <i class="bx bx-info-circle font-size-36 text-muted mb-3"></i>
                            <p class="text-muted mb-0">API Error (${expiredResponse.status})</p>
                            <small class="text-muted d-block mt-2">Check backend endpoint</small>
                        </div>
                    `;
                }
            } catch (expError) {
                console.error('Error loading expired training:', expError);
                const errorMsg = expError.name === 'AbortError' ? 'Request timeout (5s)' : expError.message;
                document.getElementById('expiredTrainingWidget').innerHTML = `
                    <div class="text-center py-4">
                        <i class="bx bx-error-circle font-size-36 text-danger mb-3"></i>
                        <p class="text-muted mb-0">Connection Error</p>
                        <small class="text-muted d-block mt-2">${errorMsg}</small>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Fatal error loading training alerts:', error);
        }
    }

    function renderExpiringWidget(data) {
        const widget = document.getElementById('expiringTrainingWidget');
        if (!widget) return;
        
        if (!data || data.length === 0) {
            widget.innerHTML = `
                <div class="text-center py-4">
                    <i class="bx bx-check-circle font-size-48 text-success mb-3"></i>
                    <h6 class="text-success">All Clear!</h6>
                    <p class="text-muted mb-0">No training expiring in next 30 days</p>
                </div>
            `;
            return;
        }

        let html = '<div class="table-responsive">';
        html += '<table class="table table-hover table-centered table-nowrap mb-0">';

        data.slice(0, 5).forEach((record) => {
            const daysText = record.days_until_expiry === 1 ? '1 day' : `${record.days_until_expiry} days`;
            const userName = record.user_name || 'Unknown User';
            const trainingName = record.training_type_name || 'Training';
            const expiryDate = new Date(record.expiry_date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            html += `
                <tr>
                    <td style="width: 60px;">
                        <div class="avatar-sm">
                            <span class="avatar-title rounded-circle bg-warning-subtle text-warning font-size-16">
                                ${userName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    </td>
                    <td>
                        <h6 class="mb-1 font-size-14">${userName}</h6>
                        <p class="text-muted mb-0 font-size-12">${trainingName}</p>
                    </td>
                    <td class="text-end">
                        <div class="badge badge-soft-warning font-size-12 mb-1">${daysText}</div>
                        <p class="text-muted mb-0 font-size-11">${expiryDate}</p>
                    </td>
                </tr>
            `;
        });

        html += '</table></div>';
        
        if (data.length > 5) {
            html += `
                <div class="text-center mt-3 pt-3 border-top">
                    <a href="training-records.html?status=EXPIRING_SOON" class="btn btn-sm btn-warning">
                        <i class="bx bx-list-ul align-middle me-1"></i> View All ${data.length} Records
                    </a>
                </div>
            `;
        }

        widget.innerHTML = html;
    }

    function renderExpiredWidget(data) {
        const widget = document.getElementById('expiredTrainingWidget');
        if (!widget) return;
        
        if (!data || data.length === 0) {
            widget.innerHTML = `
                <div class="text-center py-4">
                    <i class="bx bx-check-circle font-size-48 text-success mb-3"></i>
                    <h6 class="text-success">All Current!</h6>
                    <p class="text-muted mb-0">No expired training certifications</p>
                </div>
            `;
            return;
        }

        let html = '<div class="table-responsive">';
        html += '<table class="table table-hover table-centered table-nowrap mb-0">';

        data.slice(0, 5).forEach((record) => {
            const daysText = Math.abs(record.days_since_expiry) === 1 ? '1 day ago' : `${Math.abs(record.days_since_expiry)} days ago`;
            const userName = record.user_name || 'Unknown User';
            const trainingName = record.training_type_name || 'Training';
            const expiryDate = new Date(record.expiry_date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            html += `
                <tr>
                    <td style="width: 60px;">
                        <div class="avatar-sm">
                            <span class="avatar-title rounded-circle bg-danger-subtle text-danger font-size-16">
                                ${userName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    </td>
                    <td>
                        <h6 class="mb-1 font-size-14">${userName}</h6>
                        <p class="text-muted mb-0 font-size-12">${trainingName}</p>
                    </td>
                    <td class="text-end">
                        <div class="badge badge-soft-danger font-size-12 mb-1">${daysText}</div>
                        <p class="text-muted mb-0 font-size-11">${expiryDate}</p>
                    </td>
                </tr>
            `;
        });

        html += '</table></div>';
        
        if (data.length > 5) {
            html += `
                <div class="text-center mt-3 pt-3 border-top">
                    <a href="training-records.html?status=EXPIRED" class="btn btn-sm btn-danger">
                        <i class="bx bx-list-ul align-middle me-1"></i> View All ${data.length} Records
                    </a>
                </div>
            `;
        }

        widget.innerHTML = html;
    }

    // Initialize dashboard on page load
    document.addEventListener('DOMContentLoaded', function() {
        loadDashboard();
        
        // Load training alerts after a short delay
        setTimeout(function() {
            console.log('Checking for training widget elements...');
            if (document.getElementById('expiringTrainingWidget') && document.getElementById('expiredTrainingWidget')) {
                console.log('Training widgets found, loading data...');
                loadTrainingAlerts();
            } else {
                console.warn('Training widgets not found on page');
            }
        }, 1000);
        
        // Refresh data every 5 minutes
        setInterval(loadDashboard, 300000);
    });

})();
