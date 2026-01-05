/*
 * HSE Management System - Analytics Page
 */

(function() {
    'use strict';

    let charts = {};

    function getDateRange() {
        const period = document.getElementById('timePeriod').value;
        const endDate = new Date();
        let startDate = new Date();

        if (period === 'custom') {
            const customStart = document.getElementById('startDate').value;
            const customEnd = document.getElementById('endDate').value;
            if (customStart && customEnd) {
                return {
                    startDate: customStart,
                    endDate: customEnd
                };
            }
        }

        startDate.setDate(startDate.getDate() - parseInt(period));
        
        return {
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0]
        };
    }

    async function loadKPIs() {
        try {
            const dateRange = getDateRange();
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.KPI, dateRange);

            document.getElementById('kpiIncidents').textContent = response.totalIncidents || 0;
            document.getElementById('kpiSafetyScore').textContent = `${response.safetyScore || 0}%`;
            document.getElementById('kpiComplianceRate').textContent = `${response.complianceRate || 0}%`;
            document.getElementById('kpiAvgResponseTime').textContent = `${response.avgResponseTime || 0}h`;

            updateTrend('incidentsTrend', response.incidentsTrend, true);
            updateTrend('safetyTrend', response.safetyTrend);
            updateTrend('complianceTrend', response.complianceTrend);
            updateTrend('responseTrend', response.responseTrend, true);

        } catch (error) {
            console.error('Error loading KPIs:', error);
        }
    }

    function updateTrend(elementId, trendValue, inverse = false) {
        const element = document.getElementById(elementId);
        const value = Math.abs(trendValue || 0);
        const isPositive = inverse ? trendValue < 0 : trendValue > 0;
        
        element.className = isPositive ? 'text-success' : 'text-danger';
        element.innerHTML = `
            <i class="bx bx-${isPositive ? 'up' : 'down'}-arrow-alt"></i> 
            ${value.toFixed(1)}% vs last period
        `;
    }

    async function loadIncidentTrends() {
        const defaultLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const defaultData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        
        try {
            const dateRange = getDateRange();
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.INCIDENT_TRENDS, dateRange);

            const options = {
                series: [{
                    name: 'Incidents',
                    data: (response && response.data) ? response.data : defaultData
                }],
                chart: {
                    type: 'area',
                    height: 350,
                    toolbar: { show: false }
                },
                dataLabels: { enabled: false },
                stroke: { curve: 'smooth', width: 2 },
                colors: ['#dc3545'],
                xaxis: {
                    categories: (response && response.labels) ? response.labels : defaultLabels,
                    labels: { rotate: -45 }
                },
                tooltip: {
                    x: { format: 'dd MMM yyyy' }
                },
                fill: {
                    type: 'gradient',
                    gradient: {
                        shadeIntensity: 1,
                        opacityFrom: 0.7,
                        opacityTo: 0.3
                    }
                }
            };

            renderChart('incidentTrendsChart', options);
        } catch (error) {
            console.error('Error loading incident trends:', error);
            // Render with default data
            const options = {
                series: [{ name: 'Incidents', data: defaultData }],
                chart: { type: 'area', height: 350, toolbar: { show: false } },
                dataLabels: { enabled: false },
                stroke: { curve: 'smooth', width: 2 },
                colors: ['#dc3545'],
                xaxis: { categories: defaultLabels, labels: { rotate: -45 } },
                fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.3 } }
            };
            renderChart('incidentTrendsChart', options);
        }
    }

    async function loadSeverityDistribution() {
        const defaultLabels = ['Low', 'Medium', 'High', 'Critical'];
        const defaultData = [0, 0, 0, 0];
        
        try {
            const dateRange = getDateRange();
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.SEVERITY_DISTRIBUTION, dateRange);

            const options = {
                series: (response && response.data && response.data.length > 0) ? response.data : defaultData,
                chart: {
                    type: 'donut',
                    height: 300
                },
                labels: (response && response.labels && response.labels.length > 0) ? response.labels : defaultLabels,
                colors: ['#198754', '#ffc107', '#fd7e14', '#dc3545'],
                legend: {
                    position: 'bottom'
                },
                dataLabels: {
                    enabled: true,
                    formatter: function (val) {
                        return val.toFixed(1) + '%';
                    }
                }
            };

            renderChart('severityChart', options);
        } catch (error) {
            console.error('Error loading severity distribution:', error);
            const options = {
                series: defaultData,
                chart: { type: 'donut', height: 300 },
                labels: defaultLabels,
                colors: ['#198754', '#ffc107', '#fd7e14', '#dc3545'],
                legend: { position: 'bottom' },
                dataLabels: { enabled: true }
            };
            renderChart('severityChart', options);
        }
    }

    async function loadDepartmentPerformance() {
        const defaultLabels = ['Operations', 'Maintenance', 'Engineering', 'Admin'];
        const defaultData = [0, 0, 0, 0];
        
        try {
            const dateRange = getDateRange();
            console.log('Loading department performance with date range:', dateRange);
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.DEPARTMENT_PERFORMANCE, dateRange);
            console.log('Department performance response:', response);

            const options = {
                series: [{
                    name: 'Safety Score',
                    data: (response && response.data) ? response.data : defaultData
                }],
                chart: {
                    type: 'bar',
                    height: 350,
                    toolbar: { show: false }
                },
                plotOptions: {
                    bar: {
                        horizontal: true,
                        dataLabels: { position: 'top' }
                    }
                },
                dataLabels: {
                    enabled: true,
                    formatter: function (val) {
                        return val + '%';
                    },
                    offsetX: -6,
                    style: {
                        fontSize: '12px',
                        colors: ['#fff']
                    }
                },
                colors: ['#0d6efd'],
                xaxis: {
                    categories: (response && response.labels) ? response.labels : defaultLabels,
                    max: 100
                }
            };

            renderChart('departmentChart', options);
        } catch (error) {
            console.error('Error loading department performance:', error);
            const options = {
                series: [{ name: 'Safety Score', data: defaultData }],
                chart: { type: 'bar', height: 350, toolbar: { show: false } },
                plotOptions: { bar: { horizontal: true } },
                colors: ['#0d6efd'],
                xaxis: { categories: defaultLabels, max: 100 }
            };
            renderChart('departmentChart', options);
        }
    }

    async function loadCapaCompletion() {
        const defaultLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        const defaultData = [0, 0, 0, 0];
        
        try {
            const dateRange = getDateRange();
            console.log('Loading CAPA completion with date range:', dateRange);
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.CAPA_COMPLETION, dateRange);
            console.log('CAPA completion response:', response);

            // Handle backend format: {data: [...], labels: [...]}
            const capaData = (response && response.data) ? response.data : defaultData;
            
            const options = {
                series: [{
                    name: 'Tasks',
                    data: capaData
                }],
                chart: {
                    type: 'bar',
                    height: 350,
                    stacked: true,
                    toolbar: { show: false }
                },
                colors: ['#198754', '#ffc107', '#dc3545'],
                xaxis: {
                    categories: (response && response.labels) ? response.labels : defaultLabels
                },
                legend: {
                    position: 'top'
                },
                fill: {
                    opacity: 1
                }
            };

            renderChart('capaCompletionChart', options);
        } catch (error) {
            console.error('Error loading CAPA completion:', error);
            const options = {
                series: [{ name: 'Completed', data: defaultData }, { name: 'Pending', data: defaultData }, { name: 'Overdue', data: defaultData }],
                chart: { type: 'bar', height: 350, stacked: true, toolbar: { show: false } },
                colors: ['#198754', '#ffc107', '#dc3545'],
                xaxis: { categories: defaultLabels },
                legend: { position: 'top' }
            };
            renderChart('capaCompletionChart', options);
        }
    }

    async function loadRiskHeatmap() {
        const defaultSeries = [
            { name: 'Insignificant', data: [0, 0, 0, 0, 0] },
            { name: 'Minor', data: [0, 0, 0, 0, 0] },
            { name: 'Moderate', data: [0, 0, 0, 0, 0] },
            { name: 'Major', data: [0, 0, 0, 0, 0] },
            { name: 'Catastrophic', data: [0, 0, 0, 0, 0] }
        ];
        
        try {
            const dateRange = getDateRange();
            console.log('Loading risk heatmap with date range:', dateRange);
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.RISK_HEATMAP, dateRange);
            console.log('Risk heatmap response:', response);

            // Backend sends {data: [{x, y, value}...]} - convert to heatmap format
            let series = defaultSeries;
            if (response && response.data && response.data.length > 0) {
                // Group data by category/location
                const grouped = {};
                response.data.forEach(item => {
                    if (!grouped[item.x]) grouped[item.x] = [];
                    grouped[item.x].push({x: item.y, y: item.value});
                });
                series = Object.keys(grouped).map(key => ({
                    name: key,
                    data: grouped[key]
                }));
            }

            const options = {
                series: series,
                chart: {
                    type: 'heatmap',
                    height: 350,
                    toolbar: { show: false }
                },
                dataLabels: { enabled: false },
                colors: ['#008FFB'],
                xaxis: {
                    categories: ['Rare', 'Unlikely', 'Possible', 'Likely', 'Certain']
                },
                plotOptions: {
                    heatmap: {
                        colorScale: {
                            ranges: [{
                                from: 0,
                                to: 5,
                                color: '#198754',
                                name: 'Low'
                            }, {
                                from: 6,
                                to: 12,
                                color: '#ffc107',
                                name: 'Medium'
                            }, {
                                from: 13,
                                to: 25,
                                color: '#dc3545',
                                name: 'High'
                            }]
                        }
                    }
                }
            };

            renderChart('riskHeatmapChart', options);
        } catch (error) {
            console.error('Error loading risk heatmap:', error);
            const options = {
                series: defaultSeries,
                chart: { type: 'heatmap', height: 350, toolbar: { show: false } },
                dataLabels: { enabled: false },
                xaxis: { categories: ['Rare', 'Unlikely', 'Possible', 'Likely', 'Certain'] },
                plotOptions: { heatmap: { colorScale: { ranges: [{ from: 0, to: 5, color: '#198754' }, { from: 6, to: 12, color: '#ffc107' }, { from: 13, to: 25, color: '#dc3545' }] } } }
            };
            renderChart('riskHeatmapChart', options);
        }
    }

    async function loadInspectionScores() {
        const defaultLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
        const defaultData = [0, 0, 0, 0, 0, 0];
        
        try {
            const dateRange = getDateRange();
            console.log('Loading inspection scores with date range:', dateRange);
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.INSPECTION_SCORES, dateRange);
            console.log('Inspection scores response:', response);

            const options = {
                series: [{
                    name: 'Average Score',
                    data: (response && response.data) ? response.data : defaultData
                }],
                chart: {
                    type: 'line',
                    height: 350,
                    toolbar: { show: false }
                },
                stroke: {
                    curve: 'smooth',
                    width: 3
                },
                colors: ['#0dcaf0'],
                xaxis: {
                    categories: (response && response.labels) ? response.labels : defaultLabels
                },
                yaxis: {
                    min: 0,
                    max: 100
                },
                markers: {
                    size: 5
                }
            };

            renderChart('inspectionScoresChart', options);
        } catch (error) {
            console.error('Error loading inspection scores:', error);
            const options = {
                series: [{ name: 'Average Score', data: defaultData }],
                chart: { type: 'line', height: 350, toolbar: { show: false } },
                stroke: { curve: 'smooth', width: 3 },
                colors: ['#0dcaf0'],
                xaxis: { categories: defaultLabels },
                yaxis: { min: 0, max: 100 },
                markers: { size: 5 }
            };
            renderChart('inspectionScoresChart', options);
        }
    }

    async function loadEnvironmentalMetrics() {
        const defaultLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const defaultSeries = [
            { name: 'Air Quality', data: [0, 0, 0, 0, 0, 0] },
            { name: 'Water Quality', data: [0, 0, 0, 0, 0, 0] },
            { name: 'Waste Management', data: [0, 0, 0, 0, 0, 0] }
        ];
        
        try {
            const dateRange = getDateRange();
            console.log('Loading environmental metrics with date range:', dateRange);
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.ENVIRONMENTAL_METRICS, dateRange);
            console.log('Environmental metrics response:', response);

            // Backend sends {compliant: [], nonCompliant: [], labels: []}
            const series = (response && response.compliant && response.nonCompliant) ? [
                { name: 'Compliant', data: response.compliant },
                { name: 'Non-Compliant', data: response.nonCompliant }
            ] : defaultSeries;

            const options = {
                series: series,
                chart: {
                    type: 'line',
                    height: 350,
                    toolbar: { show: false }
                },
                stroke: {
                    curve: 'smooth',
                    width: 2
                },
                xaxis: {
                    categories: (response && response.labels) ? response.labels : defaultLabels
                },
                legend: {
                    position: 'top'
                },
                markers: {
                    size: 4
                }
            };

            renderChart('environmentalChart', options);
        } catch (error) {
            console.error('Error loading environmental metrics:', error);
            const options = {
                series: defaultSeries,
                chart: { type: 'line', height: 350, toolbar: { show: false } },
                stroke: { curve: 'smooth', width: 2 },
                xaxis: { categories: defaultLabels },
                legend: { position: 'top' },
                markers: { size: 4 }
            };
            renderChart('environmentalChart', options);
        }
    }

    async function loadTopCategories() {
        const tbody = document.getElementById('topCategoriesTable');
        
        if (!tbody) {
            console.error('Top categories table body not found');
            return;
        }

        try {
            const dateRange = getDateRange();
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.TOP_CATEGORIES, dateRange);

            if (!response || !response.labels || !response.data || response.labels.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-3">No incident categories data available</td></tr>';
                return;
            }

            // Calculate total for percentages
            const total = response.data.reduce((sum, val) => sum + val, 0);

            tbody.innerHTML = response.labels.map((category, index) => {
                const count = response.data[index];
                const percentage = total > 0 ? (count / total * 100) : 0;
                return `
                    <tr>
                        <td>${category}</td>
                        <td><span class="badge bg-primary">${count}</span></td>
                        <td>
                            <div class="progress" style="height: 20px;">
                                <div class="progress-bar" role="progressbar" style="width: ${percentage}%">
                                    ${percentage.toFixed(1)}%
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        } catch (error) {
            console.error('Error loading top categories:', error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-3">Failed to load data</td></tr>';
        }
    }

    async function loadHighRiskAreas() {
        const tbody = document.getElementById('highRiskAreasTable');
        
        if (!tbody) {
            console.error('High risk areas table body not found');
            return;
        }

        try {
            const dateRange = getDateRange();
            const response = await ApiUtils.get(HSE_CONFIG.API.ANALYTICS.HIGH_RISK_AREAS, dateRange);

            if (!response || !response.areas || response.areas.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">No high risk areas identified</td></tr>';
                return;
            }

            tbody.innerHTML = response.areas.map(item => `
                <tr>
                    <td>${item.location}</td>
                    <td>${getRiskScoreBadge(item.riskScore)}</td>
                    <td><span class="badge bg-danger">${item.incidentCount}</span></td>
                    <td><span class="badge bg-warning">${item.openCAPAs || 0}</span></td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading high risk areas:', error);
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Failed to load data</td></tr>';
        }
    }

    function getRiskScoreBadge(score) {
        if (score >= 70) {
            return `<span class="badge bg-danger">${score}</span>`;
        } else if (score >= 40) {
            return `<span class="badge bg-warning">${score}</span>`;
        } else {
            return `<span class="badge bg-success">${score}</span>`;
        }
    }

    function getRiskBadge(level) {
        const badges = {
            'HIGH': '<span class="badge bg-danger">High</span>',
            'MEDIUM': '<span class="badge bg-warning">Medium</span>',
            'LOW': '<span class="badge bg-success">Low</span>'
        };
        return badges[level] || '<span class="badge bg-secondary">Unknown</span>';
    }

    function renderChart(elementId, options) {
        const element = document.getElementById(elementId);
        
        if (!element) {
            console.error(`Chart element not found: ${elementId}`);
            return;
        }
        
        if (charts[elementId]) {
            charts[elementId].destroy();
        }

        charts[elementId] = new ApexCharts(element, options);
        charts[elementId].render();
    }

    window.loadAllAnalytics = function() {
        loadKPIs();
        loadIncidentTrends();
        loadSeverityDistribution();
        loadDepartmentPerformance();
        loadCapaCompletion();
        loadRiskHeatmap();
        loadInspectionScores();
        loadEnvironmentalMetrics();
        loadTopCategories();
        loadHighRiskAreas();
    };

    document.addEventListener('DOMContentLoaded', function() {
        // Show/hide custom date range
        document.getElementById('timePeriod').addEventListener('change', function() {
            const customRange = document.getElementById('customDateRange');
            const customRange2 = document.getElementById('customDateRange2');
            if (this.value === 'custom') {
                customRange.style.display = 'block';
                customRange2.style.display = 'block';
            } else {
                customRange.style.display = 'none';
                customRange2.style.display = 'none';
            }
        });

        loadAllAnalytics();
    });

})();
