// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin panel loaded, initializing...');
    
    // Check if Firebase is initialized
    if (typeof firebase === 'undefined') {
        console.error('Firebase not loaded');
        showNotification('Firebase not loaded. Please check your connection.', 'error');
        return;
    }
    
    if (firebase.apps.length === 0) {
        console.error('Firebase not initialized');
        showNotification('Firebase not initialized', 'error');
        return;
    }
    
    // Initialize admin panel
    initializeAdminPanel();
});

function initializeAdminPanel() {
    try {
        console.log('Initializing admin panel...');
        
        // Setup navigation first
        setupAdminNavigation();
        
        // Load data
        loadAdminData();
        
        // Initialize charts after a short delay to ensure DOM is ready
        setTimeout(() => {
            initAdminCharts();
        }, 500);
        
        console.log('Admin panel initialized successfully');
    } catch (error) {
        console.error('Error initializing admin panel:', error);
        showNotification('Error initializing admin panel: ' + error.message, 'error');
    }
}

function initAdminCharts() {
    console.log('Initializing admin charts...');
    
    try {
        // Initialize sentiment chart
        const sentimentChart = initSentimentChart();
        if (sentimentChart) {
            window.sentimentChart = sentimentChart;
        }
        
        // Initialize activity chart
        const activityChart = initActivityChart();
        if (activityChart) {
            window.activityChart = activityChart;
        }
        
        // Initialize exam load chart
        const examLoadChart = initAdminExamLoadChart();
        if (examLoadChart) {
            window.examLoadChart = examLoadChart;
        }
        
        console.log('Admin charts initialized');
    } catch (error) {
        console.error('Error initializing charts:', error);
        showNotification('Error initializing charts', 'error');
    }
}

function initSentimentChart() {
    const ctx = document.getElementById('sentimentChart');
    if (!ctx) {
        console.warn('Sentiment chart canvas not found');
        return null;
    }
    
    try {
        // Destroy previous chart if exists
        if (window.sentimentChart && typeof window.sentimentChart.destroy === 'function') {
            window.sentimentChart.destroy();
        }
        
        // Set up chart container
        const container = ctx.parentElement;
        if (container) {
            container.style.position = 'relative';
            container.style.height = '250px';
        }
        
        // Create chart
        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Neutral', 'Stressed'],
                datasets: [{
                    data: [1, 1, 1], // Default data
                    backgroundColor: [
                        'rgba(76, 201, 240, 0.8)',
                        'rgba(107, 114, 128, 0.8)',
                        'rgba(247, 37, 133, 0.8)'
                    ],
                    borderColor: [
                        'rgb(76, 201, 240)',
                        'rgb(107, 114, 128)',
                        'rgb(247, 37, 133)'
                    ],
                    borderWidth: 2,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            font: {
                                size: 12
                            },
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
        
        // Load actual data
        loadSentimentData(chart);
        
        return chart;
    } catch (error) {
        console.error('Error creating sentiment chart:', error);
        return null;
    }
}

function loadSentimentData(chart) {
    if (!db) {
        console.warn('Firestore not available');
        return;
    }
    
    db.collection("feedback").get()
        .then(snapshot => {
            const counts = {
                Positive: 0,
                Neutral: 0,
                Stressed: 0
            };
            
            snapshot.forEach(doc => {
                const data = doc.data();
                const sentiment = data.sentiment || 'Neutral';
                if (counts.hasOwnProperty(sentiment)) {
                    counts[sentiment]++;
                }
            });
            
            // Update chart
            if (chart) {
                chart.data.datasets[0].data = [
                    counts.Positive,
                    counts.Neutral,
                    counts.Stressed
                ];
                chart.update();
            }
            
            // Update counter
            const totalElement = document.getElementById('totalFeedback');
            if (totalElement) {
                const total = Object.values(counts).reduce((a, b) => a + b, 0);
                totalElement.textContent = total;
            }
        })
        .catch(error => {
            console.error("Error loading sentiment data:", error);
        });
}

function initActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) {
        console.warn('Activity chart canvas not found');
        return null;
    }
    
    try {
        // Destroy previous chart if exists
        if (window.activityChart && typeof window.activityChart.destroy === 'function') {
            window.activityChart.destroy();
        }
        
        // Set up container
        const container = ctx.parentElement;
        if (container) {
            container.style.position = 'relative';
            container.style.height = '250px';
        }
        
        // Generate last 7 days
        const labels = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        }
        
        // Create chart
        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Feedback',
                    data: new Array(7).fill(0),
                    borderColor: 'rgb(67, 97, 238)',
                    backgroundColor: 'rgba(67, 97, 238, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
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
        
        // Load activity data
        loadActivityData(chart);
        
        return chart;
    } catch (error) {
        console.error('Error creating activity chart:', error);
        return null;
    }
}

function loadActivityData(chart) {
    if (!db) {
        console.warn('Firestore not available');
        return;
    }
    
    // Get last 7 days
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        days.push(date);
    }
    
    // Query for each day
    const promises = days.map((day, index) => {
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        
        return db.collection("feedback")
            .where("timestamp", ">=", day)
            .where("timestamp", "<", nextDay)
            .get()
            .then(snapshot => snapshot.size)
            .catch(error => {
                console.error(`Error loading day ${index}:`, error);
                return 0;
            });
    });
    
    Promise.all(promises).then(counts => {
        if (chart) {
            chart.data.datasets[0].data = counts;
            chart.update();
        }
    });
}

function initAdminExamLoadChart() {
    const ctx = document.getElementById('examLoadChart');
    if (!ctx) {
        console.warn('Exam load chart canvas not found');
        return null;
    }
    
    try {
        if (window.examLoadChart && typeof window.examLoadChart.destroy === 'function') {
            window.examLoadChart.destroy();
        }
        
        // Use dashboard chart logic
        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Exams',
                    data: [3, 5, 2, 4],
                    backgroundColor: 'rgba(67, 97, 238, 0.8)',
                    borderColor: 'rgb(67, 97, 238)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
        
        return chart;
    } catch (error) {
        console.error('Error creating exam load chart:', error);
        return null;
    }
}

function loadAdminData() {
    console.log('Loading admin data...');
    
    // Load all stats
    loadStats();
    
    // Load feedback
    loadAdminFeedback();
    
    // Load resources
    loadResourcesTable();
    
    // Load exam summary
    loadExamSummary();
}

function loadStats() {
    if (!db) {
        console.warn('Firestore not available for stats');
        return;
    }
    
    // Load exams count
    db.collection("exams").get()
        .then(snapshot => {
            const element = document.getElementById('totalExams');
            if (element) element.textContent = snapshot.size;
        })
        .catch(error => {
            console.error("Error loading exams:", error);
        });
    
    // Load resources count
    db.collection("resources").get()
        .then(snapshot => {
            const element = document.getElementById('totalResources');
            if (element) element.textContent = snapshot.size;
        })
        .catch(error => {
            console.error("Error loading resources:", error);
        });
    
    // Active users (placeholder)
    const activeUsersElement = document.getElementById('activeUsers');
    if (activeUsersElement) activeUsersElement.textContent = '25';
}

function loadAdminFeedback() {
    const feedbackList = document.getElementById('adminFeedbackList');
    if (!feedbackList) return;
    
    if (!db) {
        feedbackList.innerHTML = '<div class="error">Firestore not available</div>';
        return;
    }
    
    feedbackList.innerHTML = '<div class="loading">Loading feedback...</div>';
    
    db.collection("feedback")
        .orderBy("timestamp", "desc")
        .limit(10)
        .get()
        .then(snapshot => {
            if (snapshot.empty) {
                feedbackList.innerHTML = '<div class="empty-state"><i class="fas fa-comment fa-3x"></i><h4>No feedback yet</h4><p>Student feedback will appear here</p></div>';
                return;
            }
            
            let html = '';
            snapshot.forEach(doc => {
                const data = doc.data();
                const date = data.timestamp ? data.timestamp.toDate().toLocaleDateString() : 'Unknown';
                const sentiment = data.sentiment || 'Neutral';
                
                html += `
                    <div class="feedback-item admin">
                        <div class="feedback-header">
                            <span class="category">${data.category || 'General'}</span>
                            <span class="sentiment ${sentiment}">${sentiment}</span>
                            <span class="date">${date}</span>
                        </div>
                        <div class="feedback-text">
                            ${data.text || 'No text provided'}
                        </div>
                    </div>
                `;
            });
            
            feedbackList.innerHTML = html;
        })
        .catch(error => {
            console.error("Error loading feedback:", error);
            feedbackList.innerHTML = '<div class="error">Error loading feedback</div>';
        });
}

function loadResourcesTable() {
    const tableBody = document.getElementById('resourcesTableBody');
    if (!tableBody) return;
    
    if (!db) {
        tableBody.innerHTML = '<tr><td colspan="6" class="error">Firestore not available</td></tr>';
        return;
    }
    
    tableBody.innerHTML = '<tr><td colspan="6">Loading resources...</td></tr>';
    
    db.collection("resources")
        .orderBy("uploadDate", "desc")
        .limit(20)
        .get()
        .then(snapshot => {
            if (snapshot.empty) {
                tableBody.innerHTML = '<tr><td colspan="6" class="empty">No resources found</td></tr>';
                return;
            }
            
            let html = '';
            snapshot.forEach(doc => {
                const data = doc.data();
                const date = data.uploadDate ? data.uploadDate.toDate().toLocaleDateString() : 'Unknown';
                
                html += `
                    <tr>
                        <td>${data.subject || 'N/A'}</td>
                        <td>${data.department || 'N/A'}</td>
                        <td>${data.semester || 'N/A'}</td>
                        <td>${data.type || 'N/A'}</td>
                        <td>${date}</td>
                        <td>
                            <button class="action-btn small" onclick="viewResource('${doc.id}')">
                                <i class="fas fa-eye"></i> View
                            </button>
                        </td>
                    </tr>
                `;
            });
            
            tableBody.innerHTML = html;
        })
        .catch(error => {
            console.error("Error loading resources:", error);
            tableBody.innerHTML = '<tr><td colspan="6" class="error">Error loading resources</td></tr>';
        });
}

function loadExamSummary() {
    const summaryDiv = document.getElementById('examSummary');
    if (!summaryDiv) return;
    
    if (!db) {
        summaryDiv.innerHTML = '<div class="error">Firestore not available</div>';
        return;
    }
    
    db.collection("exams")
        .orderBy("date")
        .get()
        .then(snapshot => {
            if (snapshot.empty) {
                summaryDiv.innerHTML = '<div class="empty">No exams scheduled</div>';
                return;
            }
            
            const today = new Date();
            let upcomingCount = 0;
            let thisWeekCount = 0;
            let nextWeekCount = 0;
            
            snapshot.forEach(doc => {
                const data = doc.data();
                if (!data.date) return;
                
                const examDate = new Date(data.date);
                const daysDiff = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
                
                if (daysDiff >= 0) {
                    upcomingCount++;
                    if (daysDiff <= 7) thisWeekCount++;
                    if (daysDiff > 7 && daysDiff <= 14) nextWeekCount++;
                }
            });
            
            summaryDiv.innerHTML = `
                <div class="summary-item">
                    <span class="summary-label">Total Upcoming Exams</span>
                    <span class="summary-value">${upcomingCount}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">This Week</span>
                    <span class="summary-value">${thisWeekCount}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Next Week</span>
                    <span class="summary-value">${nextWeekCount}</span>
                </div>
            `;
        })
        .catch(error => {
            console.error("Error loading exam summary:", error);
            summaryDiv.innerHTML = '<div class="error">Error loading exams</div>';
        });
}

function setupAdminNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            if (this.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                    navItems.forEach(i => i.classList.remove('active'));
                    this.classList.add('active');
                }
            }
        });
    });
}

// Global functions
function refreshData() {
    console.log('Refreshing data...');
    showNotification('Refreshing data...', 'info');
    
    // Reload all data
    loadAdminData();
    
    // Update charts
    if (window.sentimentChart) {
        loadSentimentData(window.sentimentChart);
    }
    if (window.activityChart) {
        loadActivityData(window.activityChart);
    }
    
    setTimeout(() => {
        showNotification('Data refreshed successfully', 'success');
    }, 1000);
}

function filterFeedback() {
    const sentiment = document.getElementById('feedbackFilter').value;
    const category = document.getElementById('categoryFilter').value;
    const time = document.getElementById('timeFilter').value;
    
    showNotification(`Filters applied: ${sentiment}, ${category}, ${time}`, 'info');
    
    // Implement actual filtering here
    loadAdminFeedback(); // For now, just reload
}

function viewResource(id) {
    showNotification(`Viewing resource: ${id}`, 'info');
    // Implement resource viewing
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelectorAll('.notification');
    existing.forEach(el => el.remove());
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    if (type === 'error') icon = 'exclamation-circle';
    
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Make functions globally available
window.refreshData = refreshData;
window.filterFeedback = filterFeedback;
window.viewResource = viewResource;
window.showNotification = showNotification;

// Add notification CSS if not exists
if (!document.querySelector('#notification-css')) {
    const style = document.createElement('style');
    style.id = 'notification-css';
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 1rem;
            z-index: 9999;
            animation: slideIn 0.3s ease;
            border-left: 4px solid;
        }
        .notification.info {
            border-left-color: #3b82f6;
        }
        .notification.success {
            border-left-color: #10b981;
        }
        .notification.error {
            border-left-color: #ef4444;
        }
        .notification button {
            background: none;
            border: none;
            cursor: pointer;
            color: #6b7280;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}
// Add this function to admin.js
function setupMobileMenu() {
    // Create mobile menu toggle button
    if (window.innerWidth <= 1024) {
        // Remove existing toggle if any
        const existingToggle = document.querySelector('.menu-toggle');
        if (existingToggle) existingToggle.remove();
        
        // Create toggle button
        const toggleButton = document.createElement('button');
        toggleButton.className = 'menu-toggle';
        toggleButton.innerHTML = '<i class="fas fa-bars"></i>';
        toggleButton.onclick = function() {
            document.querySelector('.sidebar').classList.toggle('active');
            document.body.classList.toggle('sidebar-open');
        };
        
        document.body.appendChild(toggleButton);
        
        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.onclick = function() {
            document.querySelector('.sidebar').classList.remove('active');
            document.body.classList.remove('sidebar-open');
        };
        
        document.body.appendChild(overlay);
    }
}

// Call this in your initializeAdminPanel function
function initializeAdminPanel() {
    try {
        console.log('Initializing admin panel...');
        
        // Setup mobile menu
        setupMobileMenu();
        
        // Setup navigation first
        setupAdminNavigation();
        
        // Load data
        loadAdminData();
        
        // Initialize charts after a short delay to ensure DOM is ready
        setTimeout(() => {
            initAdminCharts();
        }, 500);
        
        // Add window resize listener for responsive behavior
        window.addEventListener('resize', setupMobileMenu);
        
        console.log('Admin panel initialized successfully');
    } catch (error) {
        console.error('Error initializing admin panel:', error);
        showNotification('Error initializing admin panel: ' + error.message, 'error');
    }
}