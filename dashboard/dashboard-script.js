// Application State untuk Dashboard
const dashboardState = {
    sidebar: {
        desktopOpen: true,
        mobileOpen: false
    },
    preferences: {
        fontSize: 100,
        minFontSize: 85,
        maxFontSize: 125
    },
    statistics: {
        totalValidasi: 0,
        validCompleted: 0,
        pendingCount: 0,
        revisionCount: 0,
        todayCount: 0
    },
    charts: {
        monthlyChart: null,
        categoryChart: null
    }
};

// DOM Elements
const elements = {
    sidebar: document.getElementById('sidebar'),
    sidebarOverlay: document.getElementById('sidebarOverlay'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    mainContent: document.getElementById('mainContent'),
    decreaseFont: document.getElementById('decreaseFont'),
    increaseFont: document.getElementById('increaseFont'),
    fontSizeDisplay: document.getElementById('fontSizeDisplay'),
    currentDate: document.getElementById('currentDate'),
    currentTime: document.getElementById('currentTime'),
    todayCount: document.getElementById('todayCount'),
    totalValidasi: document.getElementById('totalValidasi'),
    validCompleted: document.getElementById('validCompleted'),
    pendingCount: document.getElementById('pendingCount'),
    revisionCount: document.getElementById('revisionCount'),
    activityTable: document.getElementById('activityTable'),
    notificationCount: document.getElementById('notificationCount')
};

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeSidebar();
    initializeFontSizeControls();
    initializeDateTime();
    loadDashboardData();
    initializeCharts();
    loadRecentActivity();
    loadNotifications();
});

// Sidebar functionality
function initializeSidebar() {
    elements.sidebarToggle.addEventListener('click', function() {
        if (window.innerWidth >= 992) {
            // Desktop: toggle sidebar
            dashboardState.sidebar.desktopOpen = !dashboardState.sidebar.desktopOpen;
            updateSidebar();
        } else {
            // Mobile: toggle sidebar
            dashboardState.sidebar.mobileOpen = !dashboardState.sidebar.mobileOpen;
            updateSidebar();
        }
    });
    
    elements.sidebarOverlay.addEventListener('click', function() {
        dashboardState.sidebar.mobileOpen = false;
        updateSidebar();
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        if (window.innerWidth < 992 && 
            dashboardState.sidebar.mobileOpen && 
            !elements.sidebar.contains(event.target) && 
            !elements.sidebarToggle.contains(event.target)) {
            dashboardState.sidebar.mobileOpen = false;
            updateSidebar();
        }
    });
    
    // Update sidebar on window resize
    window.addEventListener('resize', updateSidebar);
}

function updateSidebar() {
    // Update sidebar classes
    if (window.innerWidth >= 992) {
        // Desktop
        if (dashboardState.sidebar.desktopOpen) {
            elements.sidebar.classList.remove('sidebar-collapsed');
            elements.mainContent.classList.add('main-content-expanded');
        } else {
            elements.sidebar.classList.add('sidebar-collapsed');
            elements.mainContent.classList.remove('main-content-expanded');
        }
        elements.sidebarOverlay.style.display = 'none';
    } else {
        // Mobile
        if (dashboardState.sidebar.mobileOpen) {
            elements.sidebar.classList.add('sidebar-mobile-open');
            elements.sidebarOverlay.style.display = 'block';
        } else {
            elements.sidebar.classList.remove('sidebar-mobile-open');
            elements.sidebarOverlay.style.display = 'none';
        }
        elements.mainContent.classList.remove('main-content-expanded');
    }
}

// Font size controls
function initializeFontSizeControls() {
    updateFontSizeDisplay();
    
    elements.decreaseFont.addEventListener('click', function() {
        if (dashboardState.preferences.fontSize > dashboardState.preferences.minFontSize) {
            dashboardState.preferences.fontSize -= 5;
            updateFontSize();
        }
    });
    
    elements.increaseFont.addEventListener('click', function() {
        if (dashboardState.preferences.fontSize < dashboardState.preferences.maxFontSize) {
            dashboardState.preferences.fontSize += 5;
            updateFontSize();
        }
    });
}

function updateFontSize() {
    document.body.style.fontSize = dashboardState.preferences.fontSize + '%';
    updateFontSizeDisplay();
}

function updateFontSizeDisplay() {
    elements.fontSizeDisplay.textContent = dashboardState.preferences.fontSize + '%';
    
    // Update button states
    elements.decreaseFont.disabled = dashboardState.preferences.fontSize <= dashboardState.preferences.minFontSize;
    elements.increaseFont.disabled = dashboardState.preferences.fontSize >= dashboardState.preferences.maxFontSize;
}

// Date and Time
function initializeDateTime() {
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute
}

function updateDateTime() {
    const now = new Date();
    
    // Format date
    const optionsDate = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    elements.currentDate.textContent = now.toLocaleDateString('id-ID', optionsDate);
    
    // Format time
    const optionsTime = { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false
    };
    elements.currentTime.textContent = now.toLocaleTimeString('id-ID', optionsTime);
}

// Load Dashboard Data
function loadDashboardData() {
    // Simulate API call
    setTimeout(() => {
        // Mock data
        dashboardState.statistics = {
            totalValidasi: 1248,
            validCompleted: 892,
            pendingCount: 187,
            revisionCount: 169,
            todayCount: 42
        };
        
        // Update UI
        updateStatistics();
    }, 1000);
}

function updateStatistics() {
    // Animate numbers
    animateNumber(elements.totalValidasi, dashboardState.statistics.totalValidasi);
    animateNumber(elements.validCompleted, dashboardState.statistics.validCompleted);
    animateNumber(elements.pendingCount, dashboardState.statistics.pendingCount);
    animateNumber(elements.revisionCount, dashboardState.statistics.revisionCount);
    animateNumber(elements.todayCount, dashboardState.statistics.todayCount);
}

function animateNumber(element, target) {
    const duration = 1500;
    const step = target / (duration / 16); // 60fps
    let current = 0;
    
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Initialize Charts
function initializeCharts() {
    // Wait for data to load
    setTimeout(() => {
        createMonthlyChart();
        createCategoryChart();
    }, 1500);
}

function createMonthlyChart() {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    // Generate data for last 6 months
    const labels = [];
    const validData = [];
    const pendingData = [];
    const revisionData = [];
    
    for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        labels.push(months[monthIndex]);
        
        // Generate random data
        validData.push(Math.floor(Math.random() * 200) + 100);
        pendingData.push(Math.floor(Math.random() * 50) + 30);
        revisionData.push(Math.floor(Math.random() * 40) + 20);
    }
    
    dashboardState.charts.monthlyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Valid',
                    data: validData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Menunggu',
                    data: pendingData,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Revisi',
                    data: revisionData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        stepSize: 50
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function createCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    const categories = ['Kenaikan Pangkat', 'Mutasi', 'Pensiun', 'Peninjauan Masa Kerja'];
    const data = [45, 25, 20, 10];
    
    dashboardState.charts.categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#6366f1',
                    '#ec4899',
                    '#10b981',
                    '#f59e0b'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += context.parsed + '%';
                            return label;
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// Load Recent Activity
function loadRecentActivity() {
    // Simulate API call
    setTimeout(() => {
        const activities = [
            {
                name: 'Ahmad Subagio',
                nip: '198001012000011001',
                activity: 'Validasi disetujui',
                time: '2 menit yang lalu',
                status: 'success',
                statusText: 'Valid'
            },
            {
                name: 'Siti Nurhaliza',
                nip: '197512312000022002',
                activity: 'Menunggu persetujuan',
                time: '15 menit yang lalu',
                status: 'warning',
                statusText: 'Menunggu'
            },
            {
                name: 'Budi Santoso',
                nip: '198505052000033003',
                activity: 'Perlu revisi dokumen',
                time: '30 menit yang lalu',
                status: 'danger',
                statusText: 'Revisi'
            },
            {
                name: 'Dewi Lestari',
                nip: '199003032000044004',
                activity: 'Validasi selesai',
                time: '1 jam yang lalu',
                status: 'success',
                statusText: 'Valid'
            },
            {
                name: 'Eko Prasetyo',
                nip: '198808082000055005',
                activity: 'Upload dokumen baru',
                time: '2 jam yang lalu',
                status: 'info',
                statusText: 'Baru'
            }
        ];
        
        updateActivityTable(activities);
    }, 1200);
}

function updateActivityTable(activities) {
    let tableHTML = '';
    
    activities.forEach(activity => {
        const statusClass = getStatusClass(activity.status);
        
        tableHTML += `
            <tr>
                <td class="ps-4">
                    <div class="d-flex align-items-center">
                        <div class="employee-avatar-small me-3">
                            ${activity.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <p class="fw-bold text-slate-800 mb-0 small">${activity.name}</p>
                            <p class="text-slate-500 x-small mb-0">${activity.nip}</p>
                        </div>
                    </div>
                </td>
                <td class="text-slate-600">${activity.activity}</td>
                <td class="text-slate-500">${activity.time}</td>
                <td class="pe-4 text-end">
                    <span class="badge ${statusClass}">${activity.statusText}</span>
                </td>
            </tr>
        `;
    });
    
    elements.activityTable.innerHTML = tableHTML;
}

function getStatusClass(status) {
    switch(status) {
        case 'success': return 'bg-success bg-opacity-10 text-success';
        case 'warning': return 'bg-warning bg-opacity-10 text-warning';
        case 'danger': return 'bg-danger bg-opacity-10 text-danger';
        case 'info': return 'bg-info bg-opacity-10 text-info';
        default: return 'bg-secondary bg-opacity-10 text-secondary';
    }
}

// Load Notifications
function loadNotifications() {
    // Simulate API call
    setTimeout(() => {
        const notifications = [
            {
                id: 1,
                title: 'Validasi Baru',
                message: 'Ahmad Subagio mengajukan validasi kenaikan pangkat',
                time: '5 menit yang lalu',
                read: false,
                type: 'info'
            },
            {
                id: 2,
                title: 'Reminder Sidang',
                message: 'Sidang untuk 5 pegawai besok jam 09:00',
                time: '1 jam yang lalu',
                read: false,
                type: 'warning'
            },
            {
                id: 3,
                title: 'Laporan Bulanan',
                message: 'Laporan validasi bulan November telah siap',
                time: '3 jam yang lalu',
                read: true,
                type: 'success'
            },
            {
                id: 4,
                title: 'System Update',
                message: 'Aplikasi akan diupdate pada pukul 23:00',
                time: '1 hari yang lalu',
                read: true,
                type: 'info'
            }
        ];
        
        updateNotifications(notifications);
    }, 1300);
}

function updateNotifications(notifications) {
    const unreadCount = notifications.filter(n => !n.read).length;
    elements.notificationCount.textContent = unreadCount;
    
    let notificationsHTML = '';
    
    notifications.forEach(notification => {
        const readClass = notification.read ? '' : 'bg-light';
        const typeIcon = getNotificationIcon(notification.type);
        
        notificationsHTML += `
            <div class="list-group-item border-0 py-3 ${readClass}">
                <div class="d-flex align-items-start">
                    <div class="me-3">
                        ${typeIcon}
                    </div>
                    <div class="flex-grow-1">
                        <h6 class="fw-bold mb-1 ${notification.read ? 'text-slate-600' : 'text-slate-800'}">${notification.title}</h6>
                        <p class="text-slate-500 small mb-1">${notification.message}</p>
                        <p class="text-slate-400 x-small mb-0">${notification.time}</p>
                    </div>
                    ${!notification.read ? 
                        '<span class="badge bg-magenta-500 rounded-circle" style="width: 8px; height: 8px;"></span>' : 
                        ''
                    }
                </div>
            </div>
        `;
    });
    
    document.querySelector('.list-group').innerHTML = notificationsHTML;
}

function getNotificationIcon(type) {
    switch(type) {
        case 'info':
            return '<i class="bi bi-info-circle text-primary"></i>';
        case 'warning':
            return '<i class="bi bi-exclamation-triangle text-warning"></i>';
        case 'success':
            return '<i class="bi bi-check-circle text-success"></i>';
        case 'danger':
            return '<i class="bi bi-x-circle text-danger"></i>';
        default:
            return '<i class="bi bi-bell text-slate-400"></i>';
    }
}

// Utility Functions
function showAlert(message, type) {
    // Remove any existing alerts
    const existingAlert = document.querySelector('.alert-dismissible');
    if (existingAlert) existingAlert.remove();
    
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3" style="z-index: 1060;" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', alertHTML);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const alert = document.querySelector('.alert-dismissible');
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);
}