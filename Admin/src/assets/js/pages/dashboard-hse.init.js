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

    // Initialize dashboard on page load
    document.addEventListener('DOMContentLoaded', function() {
        loadDashboard();
        
        // Refresh data every 5 minutes
        setInterval(loadDashboard, 300000);
    });

})();
