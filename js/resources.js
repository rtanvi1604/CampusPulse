// resources.js - Resource Management
document.addEventListener('DOMContentLoaded', function() {
    console.log('Resources module loaded');
    initializeResources();
});

function initializeResources() {
    // Load available filters
    loadFilterOptions();
    
    // Set up event listeners
    document.getElementById('searchResourcesBtn').addEventListener('click', searchResources);
    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    
    // Load initial resources
    loadResources();
}

function loadFilterOptions() {
    if (!db) {
        console.warn('Firestore not available for filters');
        return;
    }
    
    // Load unique subjects
    db.collection("resources").get()
        .then(snapshot => {
            const subjects = new Set();
            const departments = new Set();
            
            snapshot.forEach(doc => {
                const data = doc.data();
                if (data.subject) subjects.add(data.subject);
                if (data.department) departments.add(data.department);
            });
            
            // Populate subject filter
            const subjectSelect = document.getElementById('subjectFilter');
            const subjectOptions = Array.from(subjects).sort();
            subjectOptions.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject;
                option.textContent = subject;
                subjectSelect.appendChild(option);
            });
            
            // Populate department filter
            const deptSelect = document.getElementById('departmentFilter');
            const deptOptions = Array.from(departments).sort();
            deptOptions.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept;
                option.textContent = dept;
                deptSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error("Error loading filter options:", error);
        });
}

function searchResources() {
    const subject = document.getElementById('subjectFilter').value;
    const department = document.getElementById('departmentFilter').value;
    const semester = document.getElementById('semesterFilter').value;
    const type = document.getElementById('typeFilter').value;
    
    console.log('Searching with filters:', { subject, department, semester, type });
    
    // Show loading state
    const resourcesList = document.getElementById('resourcesList');
    resourcesList.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><p>Searching resources...</p></div>';
    document.getElementById('noResources').style.display = 'none';
    
    loadResources(subject, department, semester, type);
}

function resetFilters() {
    document.getElementById('subjectFilter').value = '';
    document.getElementById('departmentFilter').value = '';
    document.getElementById('semesterFilter').value = '';
    document.getElementById('typeFilter').value = '';
    
    // Reload all resources
    loadResources();
}

function loadResources(subject = '', department = '', semester = '', type = '') {
    if (!db) {
        showResourcesError('Firestore not available');
        return;
    }
    
    let query = db.collection("resources");
    
    // Apply filters
    if (subject) {
        query = query.where("subject", "==", subject);
    }
    if (department) {
        query = query.where("department", "==", department);
    }
    if (semester) {
        query = query.where("semester", "==", semester);
    }
    if (type) {
        query = query.where("type", "==", type);
    }
    
    query.orderBy("uploadDate", "desc").get()
        .then(snapshot => {
            const resourcesList = document.getElementById('resourcesList');
            const noResourcesDiv = document.getElementById('noResources');
            const countElement = document.getElementById('resourcesCount');
            
            if (snapshot.empty) {
                resourcesList.innerHTML = '';
                noResourcesDiv.style.display = 'block';
                countElement.textContent = '0';
                return;
            }
            
            let html = '';
            snapshot.forEach(doc => {
                const data = doc.data();
                html += createResourceCard(doc.id, data);
            });
            
            resourcesList.innerHTML = html;
            noResourcesDiv.style.display = 'none';
            countElement.textContent = snapshot.size;
        })
        .catch(error => {
            console.error("Error loading resources:", error);
            showResourcesError('Error loading resources. Please try again.');
        });
}

function createResourceCard(id, data) {
    const iconMap = {
        'notes': 'fas fa-file-alt',
        'pyq': 'fas fa-file-pdf',
        'syllabus': 'fas fa-book',
        'books': 'fas fa-book-open',
        'lab_manual': 'fas fa-flask'
    };
    
    const iconClass = iconMap[data.type] || 'fas fa-file';
    const date = data.uploadDate ? data.uploadDate.toDate().toLocaleDateString() : 'Unknown';
    const fileSize = data.fileSize ? formatFileSize(data.fileSize) : '';
    
    return `
        <div class="resource-card" data-id="${id}">
            <div class="resource-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="resource-info">
                <h4>${data.subject || 'Untitled'}</h4>
                <div class="resource-meta">
                    <span class="meta-item">
                        <i class="fas fa-building"></i> ${data.department || 'N/A'}
                    </span>
                    <span class="meta-item">
                        <i class="fas fa-layer-group"></i> Sem ${data.semester || 'N/A'}
                    </span>
                    <span class="meta-item">
                        <i class="fas fa-tag"></i> ${data.type || 'N/A'}
                    </span>
                    <span class="meta-item">
                        <i class="fas fa-calendar"></i> ${date}
                    </span>
                    ${fileSize ? `<span class="meta-item">
                        <i class="fas fa-weight"></i> ${fileSize}
                    </span>` : ''}
                </div>
                <div class="resource-description">
                    ${data.description || 'No description available.'}
                </div>
            </div>
            <div class="resource-actions">
                <button class="btn-primary btn-sm" onclick="viewResource('${id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-secondary btn-sm" onclick="downloadResource('${id}', '${data.fileName || 'resource'}')">
                    <i class="fas fa-download"></i> Download
                </button>
            </div>
        </div>
    `;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function viewResource(id) {
    // Open resource in a modal or new tab
    db.collection("resources").doc(id).get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                showResourceModal(data);
            } else {
                showNotification('Resource not found', 'error');
            }
        })
        .catch(error => {
            console.error("Error viewing resource:", error);
            showNotification('Error loading resource', 'error');
        });
}

function showResourceModal(data) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${data.subject || 'Resource Details'}</h3>
                <button class="close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="resource-details">
                    <div class="detail-item">
                        <strong>Subject:</strong> ${data.subject || 'N/A'}
                    </div>
                    <div class="detail-item">
                        <strong>Department:</strong> ${data.department || 'N/A'}
                    </div>
                    <div class="detail-item">
                        <strong>Semester:</strong> ${data.semester || 'N/A'}
                    </div>
                    <div class="detail-item">
                        <strong>Type:</strong> ${data.type || 'N/A'}
                    </div>
                    <div class="detail-item">
                        <strong>Uploaded:</strong> ${data.uploadDate ? data.uploadDate.toDate().toLocaleString() : 'Unknown'}
                    </div>
                    ${data.description ? `<div class="detail-item">
                        <strong>Description:</strong> ${data.description}
                    </div>` : ''}
                    ${data.fileName ? `<div class="detail-item">
                        <strong>File:</strong> ${data.fileName}
                    </div>` : ''}
                    ${data.fileSize ? `<div class="detail-item">
                        <strong>Size:</strong> ${formatFileSize(data.fileSize)}
                    </div>` : ''}
                </div>
                <div class="modal-actions">
                    ${data.fileUrl ? `<button class="btn-primary" onclick="window.open('${data.fileUrl}', '_blank')">
                        <i class="fas fa-external-link-alt"></i> Open File
                    </button>` : ''}
                    ${data.fileUrl ? `<button class="btn-secondary" onclick="downloadResource('${doc.id}', '${data.fileName || 'resource'}')">
                        <i class="fas fa-download"></i> Download
                    </button>` : ''}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function downloadResource(id, fileName) {
    // Implement download logic
    db.collection("resources").doc(id).get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                if (data.fileUrl) {
                    const link = document.createElement('a');
                    link.href = data.fileUrl;
                    link.download = fileName;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    showNotification('Download started', 'success');
                } else {
                    showNotification('File URL not available', 'error');
                }
            }
        })
        .catch(error => {
            console.error("Error downloading resource:", error);
            showNotification('Error downloading file', 'error');
        });
}

function showResourcesError(message) {
    const resourcesList = document.getElementById('resourcesList');
    resourcesList.innerHTML = `
        <div class="error-state">
            <i class="fas fa-exclamation-triangle fa-2x"></i>
            <p>${message}</p>
            <button onclick="loadResources()" class="btn-secondary">
                <i class="fas fa-redo"></i> Retry
            </button>
        </div>
    `;
}

// Make functions globally available
window.searchResources = searchResources;
window.resetFilters = resetFilters;
window.viewResource = viewResource;
window.downloadResource = downloadResource;