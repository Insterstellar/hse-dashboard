/*
Template Name: webadmin - Admin & Dashboard Template
Author: Themesdesign
Website: https://Themesdesign.com/
Contact: Themesdesign@gmail.com
File: Dashboard Ecommerce
*/


function getChartColorsArray(chartId) {
  if (document.getElementById(chartId) !== null) {
    var colors = document.getElementById(chartId).getAttribute("data-colors");
    colors = JSON.parse(colors);
    return colors.map(function (value) {
      var newValue = value.replace(" ", "");
      if (newValue.indexOf("--") != -1) {
        var color = getComputedStyle(document.documentElement).getPropertyValue(
          newValue
        );
        if (color) return color;
      } else {
        return newValue;
      }
    });
  }
}

// Chart Mini-1
var barchartColors = getChartColorsArray("mini-1");
var sparklineoptions1 = {
  series: [{
    data: [12, 14, 2, 47, 42, 15, 47, 75, 65, 19, 14]
  }],
  chart: {
    type: 'area',
    width: 110,
    height: 35,
    sparkline: {
      enabled: true
    }
  },
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      inverseColors: false,
      opacityFrom: 0.45,
      opacityTo: 0.05,
      stops: [20, 100, 100, 100]
    },
  },
  stroke: {
    curve: 'smooth',
    width: 2,
  },
  colors: barchartColors,
  tooltip: {
    fixed: {
      enabled: false
    },
    x: {
      show: false
    },
    y: {
      title: {
        formatter: function (seriesName) {
          return ''
        }
      }
    },
    marker: {
      show: false
    }
  }
};

var sparklinechart1 = new ApexCharts(document.querySelector("#mini-1"), sparklineoptions1);
sparklinechart1.render();


// Chart Mini-2
var barchartColors = getChartColorsArray("mini-2");
var sparklineoptions1 = {
    series: [{
      data: [65, 14, 2, 47, 42, 15, 47, 75, 65, 19, 14]
    }],
    chart: {
      type: 'area',
      width: 110,
      height: 35,
      sparkline: {
        enabled: true
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        inverseColors: false,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100, 100]
      },
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    colors: barchartColors,
    tooltip: {
      fixed: {
        enabled: false
      },
      x: {
        show: false
      },
      y: {
        title: {
          formatter: function (seriesName) {
            return ''
          }
        }
      },
      marker: {
        show: false
      }
    }
  };
  
  var sparklinechart1 = new ApexCharts(document.querySelector("#mini-2"), sparklineoptions1);
  sparklinechart1.render();

// Chart Mini-3
var barchartColors = getChartColorsArray("mini-3");
  var sparklineoptions1 = {
    series: [{
      data: [12, 75, 2, 47, 42, 15, 47, 75, 65, 19, 14]
    }],
    chart: {
      type: 'area',
      width: 110,
      height: 35,
      sparkline: {
        enabled: true
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        inverseColors: false,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100, 100]
      },
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    colors: barchartColors,
    tooltip: {
      fixed: {
        enabled: false
      },
      x: {
        show: false
      },
      y: {
        title: {
          formatter: function (seriesName) {
            return ''
          }
        }
      },
      marker: {
        show: false
      }
    }
  };
  
  var sparklinechart1 = new ApexCharts(document.querySelector("#mini-3"), sparklineoptions1);
  sparklinechart1.render();

  // Chart Mini-4
  var barchartColors = getChartColorsArray("mini-4");
var sparklineoptions1 = {
    series: [{
      data: [12, 14, 2, 47, 42, 15, 47, 75, 65, 19, 70]
    }],
    chart: {
      type: 'area',
      width: 110,
      height: 35,
      sparkline: {
        enabled: true
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        inverseColors: false,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100, 100]
      },
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    colors: barchartColors,
    tooltip: {
      fixed: {
        enabled: false
      },
      x: {
        show: false
      },
      y: {
        title: {
          formatter: function (seriesName) {
            return ''
          }
        }
      },
      marker: {
        show: false
      }
    }
  };
  
  var sparklinechart1 = new ApexCharts(document.querySelector("#mini-4"), sparklineoptions1);
  sparklinechart1.render();

  
//  Sales Statistics
var barchartColors = getChartColorsArray("overview");
var options = {
    series: [{
        data: [4, 6, 10, 17, 15, 19, 23, 27, 29, 25, 32, 35]
    }],
    chart: {
        toolbar: {
            show: false,
        },
        height: 323,
        type: 'bar',
        events: {
            click: function (chart, w, e) {
            }
        }
    },
   
    plotOptions: {
        bar: {
            columnWidth: '80%',
            distributed: true,
            horizontal: false,
            borderRadius: 8,
        }
    },
    

    fill: {
      opacity: 1,
    },

    stroke: {
      show: false, 
    },
    dataLabels: {
        enabled: false,
    },
    legend: {
        show: false
    },
    colors: barchartColors,
    xaxis: {
        categories: ['Jan', 'Feb','Mar','Apr','May', 'jun', 'Jul','Aug', 'Sep', 'Oct','Nov', 'Dec'],
    }
};

var chart = new ApexCharts(document.querySelector("#overview"), options);
chart.render();


// Saleing Categories

var barchartColors = getChartColorsArray("saleing-categories");
var options = {
  chart: {
      height: 350,
      type: 'donut',
  }, 
  series: [24, 18, 13, 15],
  labels: ["Fashion", "Beauty", "Clothing", "Others"],
  colors: barchartColors,
  plotOptions: {
        pie: {
          startAngle: 25,
          donut: {
            size: '72%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Products',
                fontSize: '22px',
                fontFamily: 'Montserrat,sans-serif',
                fontWeight: 600,
              }
            }
          }
        }
  },

  legend: {
      show: false,
      position: 'bottom',
      horizontalAlign: 'center',
      verticalAlign: 'middle',
      floating: false,
      fontSize: '14px',
      offsetX: 0,
      
  },

  dataLabels: {
        style: {
          fontSize: '11px',
          fontFamily: 'Montserrat,sans-serif',
          fontWeight: 'bold',
          colors: undefined
         },
    
        background: {
          enabled: true,
          foreColor: '#fff',
          padding: 4,
          borderRadius: 2,
          borderWidth: 1,
          borderColor: '#fff',
          opacity: 1,
        },
  },
  responsive: [{
      breakpoint: 600,
      options: {
          chart: {
              height: 240
          },
          legend: {
              show: false
          },
      }
  }]
  }
  
  var chart = new ApexCharts(
  document.querySelector("#saleing-categories"),
  options
  );
  
  chart.render();

// world map with markers
var worldemapmarkers = new jsVectorMap({
	map: 'world_merc',
	selector: '#world-map-markers',
	zoomOnScroll: false,
	zoomButtons: false,
	selectedMarkers: [0, 2],
	markersSelectable: true,
  regionStyle : {
    initial : {
        fill : '#cfd9ed'
    }
},
	markers:[
	  { name: "United States", coords: [31.9474,35.2272] },
	  { name: "Italy", coords: [61.524,105.3188] },
	  { name: "French", coords: [56.1304,-106.3468] },
	  { name: "Spain", coords: [71.7069,-42.6043] },
	],
	markerStyle:{
	  initial: { fill: "#1f58c7" },
	  selected: { fill: "#1f58c7" }
	},
	labels: {
	  	markers: {
			render: function(marker){
				return marker.name
			}
	  	}
	}
})

/**
 * Load Training Alerts Widgets
 */
async function loadTrainingAlerts() {
    console.log('Loading training alerts...');
    
    const token = localStorage.getItem('jwtToken');
    const API_BASE_URL = window.HSE_CONFIG?.API?.BASE_URL || 'http://localhost:8081';
    
    // Always set counts to 0 initially
    const expiringCountEl = document.getElementById('expiringCount');
    const expiredCountEl = document.getElementById('expiredCount');
    if (expiringCountEl) expiringCountEl.textContent = '0';
    if (expiredCountEl) expiredCountEl.textContent = '0';

    try {
        // Load expiring training (30 days ahead)
        try {
            console.log('Fetching expiring training from:', `${API_BASE_URL}/api/training/records/expiring?daysAhead=30`);
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => {
                console.warn('Fetch timeout - aborting request');
                controller.abort();
            }, 5000); // 5 second timeout
            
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
                console.warn('Fetch timeout - aborting request');
                controller.abort();
            }, 5000); // 5 second timeout
            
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
        showTrainingNotAvailable();
    }
}

function showTrainingNotAvailable() {
    const notAvailableHTML = `
        <div class="text-center py-4">
            <i class="bx bx-data font-size-48 text-muted mb-3"></i>
            <h6 class="text-muted">Training Module</h6>
            <p class="text-muted mb-0">Backend service not available</p>
            <small class="text-muted">Connect backend to view training alerts</small>
        </div>
    `;
    const expiringWidget = document.getElementById('expiringTrainingWidget');
    const expiredWidget = document.getElementById('expiredTrainingWidget');
    
    if (expiringWidget) {
        expiringWidget.innerHTML = notAvailableHTML;
    }
    if (expiredWidget) {
        expiredWidget.innerHTML = notAvailableHTML;
    }
    if (document.getElementById('expiringCount')) {
        document.getElementById('expiringCount').innerHTML = '<i class="bx bx-minus"></i>';
    }
    if (document.getElementById('expiredCount')) {
        document.getElementById('expiredCount').innerHTML = '<i class="bx bx-minus"></i>';
    }
}

function renderExpiringWidget(data) {
    const widget = document.getElementById('expiringTrainingWidget');
    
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

    data.slice(0, 5).forEach((record, index) => {
        const daysText = record.days_until_expiry === 1 ? '1 day' : `${record.days_until_expiry} days`;
        const userName = record.user_name || 'Unknown User';
        const trainingName = record.training_type_name || 'Training';
        const expiryDate = formatDate(record.expiry_date);
        
        html += `
            <tr>
                <td style="width: 60px;">
                    <div class="avatar-sm">
                        <span class="avatar-title bg-warning bg-soft text-warning rounded-circle font-size-16">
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

    data.slice(0, 5).forEach((record, index) => {
        const daysExpired = Math.abs(record.days_until_expiry);
        const daysText = daysExpired === 1 ? '1 day ago' : `${daysExpired} days ago`;
        const userName = record.user_name || 'Unknown User';
        const trainingName = record.training_type_name || 'Training';
        const expiryDate = formatDate(record.expiry_date);
        
        html += `
            <tr>
                <td style="width: 60px;">
                    <div class="avatar-sm">
                        <span class="avatar-title bg-danger bg-soft text-danger rounded-circle font-size-16">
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

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Load training alerts when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM loaded, will load training alerts');
        setTimeout(function() {
            console.log('Checking for training widget elements...');
            if (document.getElementById('expiringTrainingWidget') && document.getElementById('expiredTrainingWidget')) {
                console.log('Training widgets found, loading data...');
                loadTrainingAlerts();
            } else {
                console.warn('Training widgets not found on page');
            }
        }, 1000);
    });
} else {
    // DOM already loaded
    console.log('DOM already ready, loading training alerts');
    setTimeout(function() {
        if (document.getElementById('expiringTrainingWidget') && document.getElementById('expiredTrainingWidget')) {
            loadTrainingAlerts();
        } else {
            console.warn('Training widgets not found on page');
        }
    }, 500);
}