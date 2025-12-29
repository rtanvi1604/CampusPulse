class Chatbot {
    constructor() {
        this.isOpen = false;
        this.init();
    }
    
    init() {
        this.chatbotIcon = document.getElementById('chatbotIcon');
        this.chatbotWindow = document.getElementById('chatbotWindow');
        this.chatbotMessages = document.getElementById('chatbotMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.getElementById('sendChat');
        this.closeButton = document.querySelector('.close-chat');
        
        this.setupEventListeners();
        this.addBotMessage("Hello! I'm your CampusPulse assistant. I can help you with:");
        this.addBotMessage("📅 Exam schedules and planning");
        this.addBotMessage("📚 Finding study resources");
        this.addBotMessage("💡 Tips for effective studying");
        this.addBotMessage("🎯 Campus facilities information");
        this.addBotMessage("How can I assist you today?");
    }
    
    setupEventListeners() {
        this.chatbotIcon.addEventListener('click', () => this.toggleChat());
        this.closeButton.addEventListener('click', () => this.closeChat());
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
    }
    
    toggleChat() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.chatbotWindow.style.display = 'block';
            this.chatInput.focus();
        } else {
            this.chatbotWindow.style.display = 'none';
        }
    }
    
    openChat() {
        this.isOpen = true;
        this.chatbotWindow.style.display = 'block';
        this.chatInput.focus();
    }
    
    closeChat() {
        this.isOpen = false;
        this.chatbotWindow.style.display = 'none';
    }
    
    sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        this.addUserMessage(message);
        this.chatInput.value = '';
        
        // Simulate typing
        setTimeout(() => this.processMessage(message), 500);
    }
    
    addUserMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        messageDiv.innerHTML = `<p>${message}</p>`;
        this.chatbotMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    addBotMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot';
        messageDiv.innerHTML = `<p>${message}</p>`;
        this.chatbotMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    processMessage(message) {
        const lowerMessage = message.toLowerCase();
        let response = '';
        
        // Simple rule-based responses
        if (lowerMessage.includes('exam') || lowerMessage.includes('test')) {
            response = "For exams, I recommend:\n1. Check the Exam Load Analyzer for scheduling\n2. Use spaced repetition for better retention\n3. Access PYQs from Resources section\n4. Plan study sessions 2 weeks in advance";
        } else if (lowerMessage.includes('note') || lowerMessage.includes('resource')) {
            response = "You can find study resources by:\n1. Going to Resources section\n2. Filtering by department and semester\n3. Downloading notes and PYQs\n4. You can also upload your own to help others!";
        } else if (lowerMessage.includes('feedback') || lowerMessage.includes('suggestion')) {
            response = "Your feedback is important! Visit the Feedback section to:\n1. Share your experience anonymously\n2. Choose relevant category\n3. Provide constructive suggestions\n4. Help improve campus life for everyone";
        } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            response = "Hello! How can I assist you with your campus experience today?";
        } else if (lowerMessage.includes('help')) {
            response = "I can help you with:\n- Exam management and planning\n- Finding study materials\n- Campus feedback submission\n- General campus information\nWhat specific help do you need?";
        } else {
            response = "I'm still learning! For now, I can help you with exam schedules, study resources, and campus feedback. Try asking about those topics!";
        }
        
        this.addBotMessage(response);
    }
    
    scrollToBottom() {
        this.chatbotMessages.scrollTop = this.chatbotMessages.scrollHeight;
    }
}

// Initialize chatbot when page loads
document.addEventListener('DOMContentLoaded', () => {
    new Chatbot();
});