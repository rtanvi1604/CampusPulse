function addExam() {
    const subject = document.getElementById("subject").value;
    const examDate = document.getElementById("examDate").value;
    const examType = document.getElementById("examType").value;
    const status = document.getElementById("examStatus") || document.getElementById("status");

    if (!status) {
        console.error("Status element not found");
        return;
    }

    if (subject === "" || examDate === "" || examType === "") {
        status.style.color = "red";
        status.innerText = "Please fill all fields.";
        return;
    }

    // Disable button to prevent multiple submissions
    const submitBtn = document.querySelector('button[onclick="addExam()"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    submitBtn.disabled = true;

    db.collection("exams").add({
        subject: subject,
        date: examDate,
        type: examType,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => {
        status.style.color = "green";
        status.innerText = "✓ Exam added successfully!";
        document.getElementById("subject").value = "";
        document.getElementById("examDate").value = "";
        document.getElementById("examType").value = "";
        
        // Re-enable button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Show quick success notification
        showQuickNotification('Exam added successfully!', 'success');
        
        // Clear message after 3 seconds
        setTimeout(() => {
            status.innerText = "";
        }, 3000);
    })
    .catch((error) => {
        status.style.color = "red";
        status.innerText = "Error adding exam.";
        console.error(error);
        
        // Re-enable button on error
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

// Quick notification function
function showQuickNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `quick-notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${message}
    `;
    document.body.appendChild(notification);
    
    // Animation
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);
    
    // Remove after 2 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 2000);
}

// Add CSS for quick notifications
const quickNotificationCSS = `
.quick-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    padding: 1rem 1.5rem;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    gap: 0.8rem;
    z-index: 9999;
    opacity: 0;
    transform: translateY(-20px);
    transition: all 0.3s ease;
    border-left: 4px solid;
}

.quick-notification.success {
    border-left-color: #10b981;
}

.quick-notification.error {
    border-left-color: #ef4444;
}

.quick-notification i {
    font-size: 1.2rem;
}

.quick-notification.success i {
    color: #10b981;
}

.quick-notification.error i {
    color: #ef4444;
}
`;

// Add the CSS to the document
const style = document.createElement('style');
style.textContent = quickNotificationCSS;
document.head.appendChild(style);

window.addExam = addExam;