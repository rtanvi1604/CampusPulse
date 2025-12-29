// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize navigation
    initNavigation();
    
    // Load dashboard data
    loadDashboardData();
    
    // Initialize charts
    initCharts();
    
    // Set up section scrolling
    setupSectionScrolling();
});

function initNavigation() {
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            document.querySelector('.nav-menu').classList.toggle('active');
        });
    }
    
    // Dashboard nav items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            if (!this.href.includes('#')) return;
            
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function loadDashboardData() {
    // Load upcoming exams
    loadUpcomingExams();
    
    // Load recent feedback
    loadRecentFeedback();
    
    // Load stats
    loadStats();
}

function loadUpcomingExams() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    db.collection("exams")
        .orderBy("date")
        .get()
        .then(snapshot => {
            const examsList = document.getElementById('upcomingExamsList');
            const countElement = document.getElementById('upcomingExams');
            
            if (!examsList || !countElement) {
                console.error("Elements not found for exam display");
                return;
            }
            
            if (snapshot.empty) {
                examsList.innerHTML = '<div class="empty-state"><i class="fas fa-calendar fa-2x"></i><p>No upcoming exams</p></div>';
                countElement.textContent = '0';
                return;
            }
            
            let html = '';
            let upcomingCount = 0;
            
            snapshot.forEach(doc => {
                const data = doc.data();
                if (!data.date) return;
                
                const examDate = new Date(data.date);
                examDate.setHours(0, 0, 0, 0);
                
                // Count only upcoming exams (today or future)
                if (examDate >= today) {
                    upcomingCount++;
                    
                    const formattedDate = examDate.toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                    });
                    
                    // Calculate days until exam
                    const daysUntil = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
                    
                    let urgencyClass = '';
                    if (daysUntil === 0) {
                        urgencyClass = 'urgent';
                    } else if (daysUntil <= 3) {
                        urgencyClass = 'warning';
                    }
                    
                    html += `
                        <div class="exam-item-small ${urgencyClass}">
                            <div class="exam-info">
                                <strong>${data.subject || 'Unnamed Subject'}</strong>
                                <div class="exam-meta">
                                    <span class="exam-date">📅 ${formattedDate}</span>
                                    <span class="exam-type">${data.type || 'Exam'}</span>
                                    <span class="days-left">${daysUntil === 0 ? 'Today' : `${daysUntil} days`}</span>
                                </div>
                            </div>
                        </div>
                    `;
                }
            });
            
            examsList.innerHTML = html || '<div class="empty-state"><p>No upcoming exams</p></div>';
            countElement.textContent = upcomingCount;
            
            // Update current load
            calculateCurrentLoad(snapshot);
        })
        .catch(error => {
            console.error("Error loading exams:", error);
            const examsList = document.getElementById('upcomingExamsList');
            if (examsList) {
                examsList.innerHTML = '<div class="error"><p>Error loading exams</p></div>';
            }
        });
}

function calculateCurrentLoad(snapshot) {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    let loadCount = 0;
    snapshot.forEach(doc => {
        const examDate = new Date(doc.data().date);
        if (examDate >= today && examDate <= nextWeek) {
            loadCount++;
        }
    });
    
    let load = "Low";
    let color = "#10b981";
    let emoji = "😊";
    
    if (loadCount >= 3) {
        load = "High";
        color = "#ef4444";
        emoji = "😰";
    } else if (loadCount === 2) {
        load = "Medium";
        color = "#f59e0b";
        emoji = "😐";
    }
    
    const loadElement = document.getElementById('currentLoad');
    if (loadElement) {
        loadElement.innerHTML = `${emoji} ${load} (${loadCount} exams)`;
        loadElement.style.color = color;
    }
}

function loadRecentFeedback() {
    db.collection("feedback")
        .orderBy("timestamp", "desc")
        .limit(5)
        .get()
        .then(snapshot => {
            const feedbackList = document.getElementById('recentFeedback');
            const countElement = document.getElementById('feedbackCount');
            
            if (!feedbackList || !countElement) return;
            
            if (snapshot.empty) {
                feedbackList.innerHTML = '<div class="empty-state"><i class="fas fa-comment fa-2x"></i><p>No feedback yet</p></div>';
                countElement.textContent = '0';
                return;
            }
            
            let html = '';
            
            snapshot.forEach(doc => {
                const data = doc.data();
                const sentimentClass = data.sentiment ? data.sentiment.toLowerCase() : 'neutral';
                const truncatedText = data.text.length > 80 ? data.text.substring(0, 80) + '...' : data.text;
                
                html += `
                    <div class="feedback-item-small">
                        <div class="feedback-header">
                            <span class="category">${data.category || 'General'}</span>
                            <span class="sentiment ${sentimentClass}">${data.sentiment || 'Neutral'}</span>
                        </div>
                        <p class="feedback-text">${truncatedText}</p>
                    </div>
                `;
            });
            
            feedbackList.innerHTML = html;
            countElement.textContent = snapshot.size;
        })
        .catch(error => {
            console.error("Error loading feedback:", error);
        });
}

function loadStats() {
    // Load resources count
    db.collection("resources").get().then(snapshot => {
        const element = document.getElementById('resourcesCount');
        if (element) element.textContent = snapshot.size;
    });
}

function calculateCurrentLoad(snapshot) {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    let loadCount = 0;
    snapshot.forEach(doc => {
        const data = doc.data();
        if (data.date) {
            const examDate = new Date(data.date);
            if (examDate >= today && examDate <= nextWeek) {
                loadCount++;
            }
        }
    });
    
    const loadElement = document.getElementById('currentLoad');
    if (!loadElement) return;
    
    let loadText = "Low";
    let color = "#10b981";
    
    if (loadCount >= 3) {
        loadText = "High";
        color = "#ef4444";
    } else if (loadCount === 2) {
        loadText = "Medium";
        color = "#f59e0b";
    }
    
    loadElement.textContent = loadText;
    loadElement.style.color = color;
}

function initCharts() {
    initExamLoadChart();
    initResourceDistributionChart();
}

function initExamLoadChart() {
    const canvas = document.getElementById('loadChart');
    if (!canvas) return;
    
    // Set explicit dimensions
    const parent = canvas.parentElement;
    if (parent) {
        parent.style.position = 'relative';
        parent.style.height = '400px';
    }
    
    const ctx = canvas.getContext('2d');
    
    // Store the chart instance
    let examLoadChart = null;
    
    // Throttle updates to prevent performance issues
    let updateTimeout = null;
    
    db.collection("exams").onSnapshot((snapshot) => {
        // Throttle updates to prevent rapid re-rendering
        if (updateTimeout) clearTimeout(updateTimeout);
        
        updateTimeout = setTimeout(() => {
            const weeklyData = {};
            const today = new Date();
            
            snapshot.forEach((doc) => {
                const data = doc.data();
                if (!data.date) return;
                
                const dateObj = new Date(data.date);
                
                // Only include upcoming exams
                if (dateObj >= today) {
                    // Get week number
                    const year = dateObj.getFullYear();
                    const month = dateObj.getMonth();
                    const week = Math.ceil(dateObj.getDate() / 7);
                    const weekKey = `${year}-${String(month + 1).padStart(2, '0')}-W${week}`;
                    
                    if (!weeklyData[weekKey]) {
                        weeklyData[weekKey] = 0;
                    }
                    weeklyData[weekKey]++;
                }
            });
            
            // Sort weeks chronologically
            const weeks = Object.keys(weeklyData).sort();
            const counts = weeks.map(week => weeklyData[week]);
            
            // Limit number of weeks displayed to prevent overcrowding
            const maxWeeks = 8;
            if (weeks.length > maxWeeks) {
                weeks.splice(0, weeks.length - maxWeeks);
                counts.splice(0, counts.length - maxWeeks);
            }
            
            // Format week labels for better readability
            const formattedLabels = weeks.map(week => {
                const [year, month, weekNum] = week.split('-');
                return `W${weekNum.replace('W', '')}`;
            });
            
            // Destroy previous chart if exists
            if (examLoadChart) {
                examLoadChart.destroy();
            }
            
            // Create gradient for bars
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(67, 97, 238, 0.8)');
            gradient.addColorStop(1, 'rgba(114, 9, 183, 0.8)');
            
            examLoadChart = new Chart(ctx, {
                type: "bar",
                data: {
                    labels: formattedLabels,
                    datasets: [{
                        label: "Exams per Week",
                        data: counts,
                        backgroundColor: counts.map(count => {
                            if (count >= 3) return 'rgba(239, 68, 68, 0.8)'; // Red for high
                            if (count === 2) return 'rgba(245, 158, 11, 0.8)'; // Orange for medium
                            return 'rgba(16, 185, 129, 0.8)'; // Green for low
                        }),
                        borderColor: counts.map(count => {
                            if (count >= 3) return 'rgb(220, 38, 38)';
                            if (count === 2) return 'rgb(217, 119, 6)';
                            return 'rgb(5, 150, 105)';
                        }),
                        borderWidth: 1,
                        borderRadius: 5,
                        barPercentage: 0.7,
                        categoryPercentage: 0.8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            callbacks: {
                                label: function(context) {
                                    const count = context.raw;
                                    let loadLevel = "Low";
                                    if (count >= 3) loadLevel = "High";
                                    else if (count === 2) loadLevel = "Medium";
                                    return `${count} exam${count !== 1 ? 's' : ''} (${loadLevel} Load)`;
                                },
                                title: function(tooltipItems) {
                                    const weekIndex = tooltipItems[0].dataIndex;
                                    return `Week ${weeks[weekIndex]}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)'
                            },
                            ticks: {
                                stepSize: 1,
                                precision: 0,
                                callback: function(value) {
                                    if (Number.isInteger(value)) {
                                        return value;
                                    }
                                }
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                maxRotation: 45,
                                minRotation: 45,
                                autoSkip: true,
                                maxTicksLimit: 10
                            }
                        }
                    },
                    interaction: {
                        mode: 'nearest',
                        axis: 'x',
                        intersect: false
                    },
                    animation: {
                        duration: 500,
                        easing: 'easeOutQuart'
                    }
                }
            });
            
            // Update exam summary
            updateExamSummary(weeklyData, weeks, counts);
            
        }, 300); // 300ms throttle delay
    });
}

function updateExamSummary(weeklyData, weeks, counts) {
    const summaryDiv = document.getElementById('loadResult');
    if (!summaryDiv) return;
    
    let html = '';
    let hasHighLoad = false;
    
    weeks.forEach((week, index) => {
        const count = counts[index];
        let loadLevel = "Low";
        let color = "#10b981";
        let emoji = "😊";
        
        if (count >= 3) {
            loadLevel = "High";
            color = "#ef4444";
            emoji = "😰";
            hasHighLoad = true;
        } else if (count === 2) {
            loadLevel = "Medium";
            color = "#f59e0b";
            emoji = "😐";
        }
        
        html += `
            <div class="week-summary" style="border-left: 4px solid ${color}">
                <div class="week-header">
                    <strong>${week.replace('-W', ' Week ')}</strong>
                    <span class="load-badge" style="background: ${color}20; color: ${color}">
                        ${emoji} ${loadLevel} Load
                    </span>
                </div>
                <div class="week-count" style="color: ${color}; font-size: 1.5em; font-weight: bold;">
                    ${count} exam${count !== 1 ? 's' : ''}
                </div>
                <div class="week-tip">
                    ${getStudyTip(count)}
                </div>
            </div>
        `;
    });
    
    summaryDiv.innerHTML = html || '<p class="empty">No upcoming exams scheduled</p>';
    
    // Show warning if high load
    if (hasHighLoad) {
        const warningDiv = document.getElementById('highLoadWarning') || document.createElement('div');
        warningDiv.id = 'highLoadWarning';
        warningDiv.className = 'alert warning';
        warningDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <strong>High Load Alert:</strong> Consider spreading out exams to avoid burnout.
            <button onclick="getLoadRecommendation()">Get AI Recommendation</button>
        `;
        if (!document.getElementById('highLoadWarning')) {
            summaryDiv.parentNode.insertBefore(warningDiv, summaryDiv);
        }
    } else {
        const warningDiv = document.getElementById('highLoadWarning');
        if (warningDiv) {
            warningDiv.remove();
        }
    }
}

function getStudyTip(count) {
    const tips = {
        0: "No exams this week. Good time to get ahead!",
        1: "Perfect! Focus on this one subject.",
        2: "Manageable. Create a study schedule.",
        3: "Heavy week. Prioritize by difficulty.",
        4: "Very heavy. Consider group study sessions.",
        5: "Extremely heavy. Seek academic support."
    };
    return tips[count] || "Plan your study time carefully.";
}

function updateExamSummary(weeklyData) {
    const summaryDiv = document.getElementById('loadResult');
    if (!summaryDiv) return;
    
    let html = '';
    let hasHighLoad = false;
    
    Object.entries(weeklyData).forEach(([week, count]) => {
        let loadLevel = "Low";
        let color = "#10b981";
        let emoji = "😊";
        
        if (count >= 3) {
            loadLevel = "High";
            color = "#ef4444";
            emoji = "😰";
            hasHighLoad = true;
        } else if (count === 2) {
            loadLevel = "Medium";
            color = "#f59e0b";
            emoji = "😐";
        }
        
        html += `
            <div class="week-summary" style="border-left: 4px solid ${color}">
                <div class="week-header">
                    <strong>${week}</strong>
                    <span class="load-badge" style="background: ${color}20; color: ${color}">
                        ${emoji} ${loadLevel} Load
                    </span>
                </div>
                <div class="week-count" style="color: ${color}; font-size: 1.5em; font-weight: bold;">
                    ${count} exam${count !== 1 ? 's' : ''}
                </div>
                <div class="week-tip">
                    ${getStudyTip(count)}
                </div>
            </div>
        `;
    });
    
    summaryDiv.innerHTML = html || '<p class="empty">No upcoming exams scheduled</p>';
    
    // Show warning if high load
    if (hasHighLoad) {
        const warningDiv = document.getElementById('highLoadWarning') || document.createElement('div');
        warningDiv.id = 'highLoadWarning';
        warningDiv.className = 'alert warning';
        warningDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <strong>High Load Alert:</strong> Consider spreading out exams to avoid burnout.
            <button onclick="getLoadRecommendation()">Get AI Recommendation</button>
        `;
        summaryDiv.parentNode.insertBefore(warningDiv, summaryDiv);
    }
}

function getStudyTip(count) {
    const tips = {
        0: "No exams this week. Good time to get ahead!",
        1: "Perfect! Focus on this one subject.",
        2: "Manageable. Create a study schedule.",
        3: "Heavy week. Prioritize by difficulty.",
        4: "Very heavy. Consider group study sessions.",
        5: "Extremely heavy. Seek academic support."
    };
    return tips[count] || "Plan your study time carefully.";
}

function initResourceDistributionChart() {
    const ctx = document.getElementById('resourceChart');
    if (!ctx) return;
    
    const chartCtx = ctx.getContext('2d');
    
    db.collection("resources").get().then(snapshot => {
        const types = {};
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const type = data.type || 'Unknown';
            types[type] = (types[type] || 0) + 1;
        });
        
        // Destroy previous chart if exists
        if (window.resourceChart) {
            window.resourceChart.destroy();
        }
        
        window.resourceChart = new Chart(chartCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(types),
                datasets: [{
                    data: Object.values(types),
                    backgroundColor: [
                        '#4361ee',
                        '#3a0ca3',
                        '#7209b7',
                        '#f72585',
                        '#4cc9f0',
                        '#f8961e'
                    ],
                    borderWidth: 2,
                    borderColor: 'white'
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
                            usePointStyle: true
                        }
                    }
                },
                cutout: '60%'
            }
        });
        
        // Set proper height
        const parent = ctx.parentElement;
        if (parent) {
            parent.style.height = '300px';
        }
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

function getSentimentColor(sentiment) {
    const colors = {
        'Positive': '#10b981',
        'Neutral': '#6b7280',
        'Stressed': '#ef4444'
    };
    return colors[sentiment] || colors['Neutral'];
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
}

// Add this to the loadDashboardData function
function loadDashboardData() {
    // Load upcoming exams
    loadUpcomingExams();
    
    // Load recent feedback
    loadRecentFeedback();
    
    // Load stats
    loadStats();
    
    // Initialize charts
    initCharts();
}

// Ensure feedback function is available globally
window.submitFeedback = async function() {
    // This will use the submitFeedback from feedback.js
    // Make sure feedback.js is loaded before dashboard.js
    if (typeof submitFeedback === 'function') {
        return submitFeedback();
    } else {
        console.error('Feedback function not loaded');
        alert('Please wait for the page to load completely');
    }
};

// Make functions available globally
window.scrollToSection = scrollToSection;