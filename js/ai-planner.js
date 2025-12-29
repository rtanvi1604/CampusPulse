// AI Study Planner using Gemini API
class AIStudyPlanner {
    constructor() {
        this.API_KEY = "AIzaSyCes3zvrFLTwUGoWVrmE6qZmCOpRzcnZko";
        this.MODEL = "gemini-pro";
    }
    
    async generateStudyPlan(subject, examDate, examType, difficulty = 'medium') {
        const today = new Date();
        const examDay = new Date(examDate);
        const daysUntil = Math.ceil((examDay - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntil <= 0) {
            return "The exam is today! Focus on quick revision and stay calm.";
        }
        
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${this.MODEL}:generateContent?key=${this.API_KEY}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Create a detailed study plan for a student preparing for a ${examType} exam in ${subject}.
                                
                                Details:
                                - Exam Date: ${examDate} (${daysUntil} days from now)
                                - Subject: ${subject}
                                - Exam Type: ${examType}
                                - Difficulty Level: ${difficulty}
                                
                                Requirements:
                                1. Create a day-by-day study schedule
                                2. Include topics to cover each day
                                3. Suggest study techniques (active recall, spaced repetition, etc.)
                                4. Include breaks and rest days
                                5. Add revision days before the exam
                                6. Include tips for exam day
                                
                                Format the response as a structured study plan with clear sections.`
                            }]
                        }]
                    })
                }
            );
            
            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }
            
            const data = await response.json();
            return data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate study plan.";
            
        } catch (error) {
            console.error("AI Study Planner error:", error);
            return this.generateFallbackPlan(subject, daysUntil, examType);
        }
    }
    
    generateFallbackPlan(subject, daysUntil, examType) {
        let plan = `# Study Plan for ${subject} ${examType} Exam\n\n`;
        plan += `You have ${daysUntil} days until your exam.\n\n`;
        
        if (daysUntil >= 7) {
            plan += `**Week 1 (Days 1-7):**\n`;
            plan += `- Day 1-2: Cover basic concepts and formulas\n`;
            plan += `- Day 3-4: Practice problems and exercises\n`;
            plan += `- Day 5: Focus on difficult topics\n`;
            plan += `- Day 6: Review and self-assessment\n`;
            plan += `- Day 7: Rest day\n\n`;
            
            plan += `**Week 2 (Days 8-${daysUntil}):**\n`;
            plan += `- Day 8-${daysUntil-2}: Mock tests and past papers\n`;
            plan += `- Day ${daysUntil-1}: Final revision\n`;
            plan += `- Day ${daysUntil}: Light review and relaxation\n`;
        } else if (daysUntil >= 3) {
            plan += `**Crash Course Plan:**\n`;
            plan += `- Day 1: Review all key concepts\n`;
            plan += `- Day 2: Solve important problems\n`;
            plan += `- Day 3: Mock test and revision\n`;
            plan += `- Exam Day: Stay calm and confident\n`;
        } else {
            plan += `**Last-minute Preparation:**\n`;
            plan += `- Focus on formula sheet and key points\n`;
            plan += `- Review past mistakes\n`;
            plan += `- Get proper sleep before exam\n`;
            plan += `- Stay hydrated and eat well\n`;
        }
        
        plan += `\n**Tips:**\n`;
        plan += `- Study in 45-minute blocks with 15-minute breaks\n`;
        plan += `- Use active recall techniques\n`;
        plan += `- Teach concepts to someone else\n`;
        plan += `- Stay consistent with your schedule\n`;
        
        return plan;
    }
    
    async getLoadRecommendation() {
        // Get all upcoming exams
        const snapshot = await db.collection("exams")
            .orderBy("date")
            .get();
        
        const today = new Date();
        const upcomingExams = [];
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const examDate = new Date(data.date);
            if (examDate >= today) {
                upcomingExams.push({
                    subject: data.subject,
                    date: data.date,
                    type: data.type,
                    daysUntil: Math.ceil((examDate - today) / (1000 * 60 * 60 * 24))
                });
            }
        });
        
        if (upcomingExams.length === 0) {
            return "No upcoming exams found. Good time to plan ahead!";
        }
        
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${this.MODEL}:generateContent?key=${this.API_KEY}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Analyze this exam schedule and provide personalized study recommendations:
                                
                                Upcoming Exams:
                                ${upcomingExams.map((exam, index) => 
                                    `${index + 1}. ${exam.subject} - ${exam.date} (${exam.daysUntil} days, ${exam.type} exam)`
                                ).join('\n')}
                                
                                Provide:
                                1. Which exam to prioritize
                                2. Weekly study hour recommendations
                                3. Time management tips
                                4. Stress management techniques
                                5. Suggested study schedule
                                
                                Keep the response practical and actionable.`
                            }]
                        }]
                    })
                }
            );
            
            const data = await response.json();
            return data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate recommendations.";
            
        } catch (error) {
            console.error("AI Load Recommendation error:", error);
            return this.generateFallbackRecommendation(upcomingExams);
        }
    }
    
    generateFallbackRecommendation(exams) {
        let recommendation = `# Exam Load Analysis\n\n`;
        recommendation += `You have ${exams.length} upcoming exams:\n\n`;
        
        exams.sort((a, b) => a.daysUntil - b.daysUntil);
        
        exams.forEach((exam, index) => {
            recommendation += `${index + 1}. **${exam.subject}** - ${exam.daysUntil} days\n`;
        });
        
        recommendation += `\n**Recommendations:**\n`;
        
        if (exams.length >= 3) {
            recommendation += `⚠️ **High Load Detected**\n`;
            recommendation += `- Prioritize exams by date\n`;
            recommendation += `- Study 2-3 hours daily\n`;
            recommendation += `- Focus on one subject per session\n`;
            recommendation += `- Take regular breaks\n`;
        } else if (exams.length === 2) {
            recommendation += `📚 **Moderate Load**\n`;
            recommendation += `- Balance time between both subjects\n`;
            recommendation += `- Study 1-2 hours daily\n`;
            recommendation += `- Alternate between subjects\n`;
        } else {
            recommendation += `✅ **Manageable Load**\n`;
            recommendation += `- Focus deeply on this subject\n`;
            recommendation += `- Create detailed study notes\n`;
            recommendation += `- Practice past papers\n`;
        }
        
        return recommendation;
    }
}

// Initialize AI Study Planner
const aiPlanner = new AIStudyPlanner();

// Global functions
async function getStudyPlan(subject, examDate) {
    // Show modal or update UI with study plan
    const modal = createStudyPlanModal();
    modal.style.display = 'block';
    
    // Show loading
    const content = modal.querySelector('.modal-content');
    content.innerHTML = `
        <div class="modal-header">
            <h3>📚 Generating Study Plan for ${subject}</h3>
            <button class="close" onclick="this.closest('.modal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>AI is creating your personalized study plan...</p>
            </div>
        </div>
    `;
    
    try {
        const plan = await aiPlanner.generateStudyPlan(subject, examDate, "Exam");
        
        content.innerHTML = `
            <div class="modal-header">
                <h3>📚 Study Plan for ${subject}</h3>
                <button class="close" onclick="this.closest('.modal').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <div class="study-plan-content">
                    ${formatStudyPlan(plan)}
                </div>
                <div class="modal-actions">
                    <button onclick="downloadStudyPlan('${subject}', \`${plan}\`)">
                        <i class="fas fa-download"></i> Download Plan
                    </button>
                    <button onclick="shareStudyPlan('${subject}', \`${plan}\`)">
                        <i class="fas fa-share"></i> Share
                    </button>
                    <button onclick="addStudyPlanToCalendar('${subject}', '${examDate}', \`${plan}\`)">
                        <i class="fas fa-calendar-plus"></i> Schedule
                    </button>
                </div>
            </div>
        `;
        
    } catch (error) {
        content.innerHTML = `
            <div class="modal-header">
                <h3>📚 Study Plan for ${subject}</h3>
                <button class="close" onclick="this.closest('.modal').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Unable to generate AI study plan. Using fallback plan.</p>
                    <pre>${aiPlanner.generateFallbackPlan(subject, 
                        Math.ceil((new Date(examDate) - new Date()) / (1000 * 60 * 60 * 24)), 
                        "Exam")}</pre>
                </div>
            </div>
        `;
    }
}

async function getLoadRecommendation() {
    const modal = createStudyPlanModal();
    modal.style.display = 'block';
    
    const content = modal.querySelector('.modal-content');
    content.innerHTML = `
        <div class="modal-header">
            <h3>🤖 AI Load Analysis</h3>
            <button class="close" onclick="this.closest('.modal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Analyzing your exam schedule...</p>
            </div>
        </div>
    `;
    
    try {
        const recommendation = await aiPlanner.getLoadRecommendation();
        
        content.innerHTML = `
            <div class="modal-header">
                <h3>🤖 AI Load Analysis</h3>
                <button class="close" onclick="this.closest('.modal').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <div class="study-plan-content">
                    ${formatStudyPlan(recommendation)}
                </div>
            </div>
        `;
        
    } catch (error) {
        content.innerHTML = `
            <div class="modal-header">
                <h3>🤖 Load Analysis</h3>
                <button class="close" onclick="this.closest('.modal').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Unable to generate AI analysis.</p>
                </div>
            </div>
        `;
    }
}

function createStudyPlanModal() {
    let modal = document.getElementById('studyPlanModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'studyPlanModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <!-- Content will be loaded here -->
            </div>
        `;
        document.body.appendChild(modal);
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
    return modal;
}

function formatStudyPlan(text) {
    // Convert markdown-like formatting to HTML
    return text
        .replace(/# (.*?)\n/g, '<h4>$1</h4>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/- (.*?)\n/g, '<li>$1</li>')
        .replace(/\n/g, '<br>')
        .replace(/⚠️/g, '⚠️')
        .replace(/📚/g, '📚')
        .replace(/✅/g, '✅');
}

function downloadStudyPlan(subject, plan) {
    const blob = new Blob([plan], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${subject}_Study_Plan.txt`;
    a.click();
}

function shareStudyPlan(subject, plan) {
    if (navigator.share) {
        navigator.share({
            title: `Study Plan for ${subject}`,
            text: plan.substring(0, 100) + '...',
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(plan);
        alert('Study plan copied to clipboard!');
    }
}

// Make functions globally available
window.getStudyPlan = getStudyPlan;
window.getLoadRecommendation = getLoadRecommendation;