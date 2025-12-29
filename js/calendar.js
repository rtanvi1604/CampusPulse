// Google Calendar Integration
class CalendarIntegration {
    constructor() {
        this.CLIENT_ID = '405302467682-4su046p6t0i7selqpjlv0a0qejfn8pb2.apps.googleusercontent.com'; // Get from Google Cloud Console
        this.API_KEY = 'AIzaSyD5AHaA85qlL46KC0btTi_mGzsVt-MoabU'; // Get from Google Cloud Console
        this.DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';
        this.SCOPES = 'https://www.googleapis.com/auth/calendar.events';
        this.tokenClient = null;
        this.gapiInited = false;
        this.gisInited = false;
        
        this.initGoogleApis();
    }
    
    initGoogleApis() {
        // Load Google API client library
        const gapiScript = document.createElement('script');
        gapiScript.src = 'https://apis.google.com/js/api.js';
        gapiScript.onload = () => this.gapiLoaded();
        document.head.appendChild(gapiScript);
        
        // Load Google Identity Services
        const gisScript = document.createElement('script');
        gisScript.src = 'https://accounts.google.com/gsi/client';
        gisScript.onload = () => this.gisLoaded();
        document.head.appendChild(gisScript);
    }
    
    gapiLoaded() {
        gapi.load('client', () => this.initializeGapiClient());
    }
    
    async initializeGapiClient() {
        await gapi.client.init({
            apiKey: this.API_KEY,
            discoveryDocs: [this.DISCOVERY_DOC],
        });
        this.gapiInited = true;
        this.maybeEnableButtons();
    }
    
    gisLoaded() {
        this.tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: this.CLIENT_ID,
            scope: this.SCOPES,
            callback: '', // Will be set dynamically
        });
        this.gisInited = true;
        this.maybeEnableButtons();
    }
    
    maybeEnableButtons() {
        if (this.gapiInited && this.gisInited) {
            console.log('Google APIs initialized successfully');
        }
    }
    
    // Add exam to Google Calendar
    async addToCalendar(subject, date, type, description = '') {
        return new Promise((resolve, reject) => {
            if (!this.tokenClient) {
                reject(new Error('Google APIs not initialized'));
                return;
            }
            
            this.tokenClient.callback = async (resp) => {
                if (resp.error !== undefined) {
                    reject(resp);
                    return;
                }
                
                try {
                    const event = {
                        'summary': `${subject} - ${type} Exam`,
                        'description': description || `Exam for ${subject}. Study well!`,
                        'start': {
                            'dateTime': `${date}T09:00:00`,
                            'timeZone': Intl.DateTimeFormat().resolvedOptions().timeZone,
                        },
                        'end': {
                            'dateTime': `${date}T12:00:00`,
                            'timeZone': Intl.DateTimeFormat().resolvedOptions().timeZone,
                        },
                        'reminders': {
                            'useDefault': false,
                            'overrides': [
                                {'method': 'popup', 'minutes': 1440}, // 1 day before
                                {'method': 'popup', 'minutes': 60}, // 1 hour before
                            ],
                        },
                        'colorId': type === 'Semester' ? '1' : type === 'Internal' ? '5' : '11',
                    };
                    
                    const request = gapi.client.calendar.events.insert({
                        'calendarId': 'primary',
                        'resource': event,
                    });
                    
                    const response = await request;
                    console.log('Event created:', response);
                    
                    // Also add study sessions before exam
                    await this.addStudySessions(subject, date, type);
                    
                    resolve(response);
                } catch (error) {
                    reject(error);
                }
            };
            
            if (gapi.client.getToken() === null) {
                this.tokenClient.requestAccessToken({prompt: 'consent'});
            } else {
                this.tokenClient.requestAccessToken({prompt: ''});
            }
        });
    }
    
    // Add study sessions leading up to the exam
    async addStudySessions(subject, examDate, type) {
        const examDay = new Date(examDate);
        const studySessions = [];
        
        // Add study sessions 7, 5, 3, and 1 day(s) before exam
        const daysBefore = [7, 5, 3, 1];
        
        for (const days of daysBefore) {
            const studyDate = new Date(examDay);
            studyDate.setDate(studyDate.getDate() - days);
            
            if (studyDate > new Date()) { // Only add future sessions
                const sessionTitle = `Study: ${subject} (${days} day${days > 1 ? 's' : ''} before exam)`;
                
                studySessions.push({
                    'summary': sessionTitle,
                    'description': `Prepare for ${type} exam in ${subject}. Focus on key concepts.`,
                    'start': {
                        'dateTime': `${studyDate.toISOString().split('T')[0]}T18:00:00`,
                        'timeZone': Intl.DateTimeFormat().resolvedOptions().timeZone,
                    },
                    'end': {
                        'dateTime': `${studyDate.toISOString().split('T')[0]}T20:00:00`,
                        'timeZone': Intl.DateTimeFormat().resolvedOptions().timeZone,
                    },
                    'colorId': '2', // Blue for study sessions
                });
            }
        }
        
        // Add all study sessions to calendar
        for (const session of studySessions) {
            try {
                await gapi.client.calendar.events.insert({
                    'calendarId': 'primary',
                    'resource': session,
                });
            } catch (error) {
                console.warn('Failed to add study session:', error);
            }
        }
    }
    
    // Generate ICS file for download (alternative method)
    generateICSFile(subject, date, type, description = '') {
        const startDate = new Date(date);
        const endDate = new Date(startDate.getTime() + 3 * 60 * 60 * 1000); // 3 hours
        
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//CampusPulse//Exam Calendar//EN',
            'BEGIN:VEVENT',
            `UID:${Date.now()}@campuspulse`,
            `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
            `DTSTART:${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
            `DTEND:${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
            `SUMMARY:${subject} - ${type} Exam`,
            `DESCRIPTION:${description || 'Exam scheduled through CampusPulse'}`,
            'LOCATION:College Campus',
            'BEGIN:VALARM',
            'TRIGGER:-P1D',
            'ACTION:DISPLAY',
            'DESCRIPTION:Reminder: Exam tomorrow!',
            'END:VALARM',
            'BEGIN:VALARM',
            'TRIGGER:-PT1H',
            'ACTION:DISPLAY',
            'DESCRIPTION:Reminder: Exam in 1 hour!',
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');
        
        const blob = new Blob([icsContent], { type: 'text/calendar' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${subject.replace(/\s+/g, '_')}_Exam.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
}

// Initialize calendar integration
let calendarIntegration = null;

function initCalendar() {
    calendarIntegration = new CalendarIntegration();
    return calendarIntegration;
}

// Export functions for global use
function addToCalendar(subject, date, type, description = '') {
    if (!calendarIntegration) {
        initCalendar();
    }
    
    // Show loading
    const status = document.getElementById('calendarStatus') || document.getElementById('status');
    if (status) {
        status.style.color = 'blue';
        status.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding to Google Calendar...';
    }
    
    // Try Google Calendar first, fallback to ICS file
    calendarIntegration.addToCalendar(subject, date, type, description)
        .then(() => {
            if (status) {
                status.style.color = 'green';
                status.innerHTML = '<i class="fas fa-check"></i> Added to Google Calendar with study sessions!';
                setTimeout(() => status.innerHTML = '', 5000);
            }
            showNotification('Exam added to Google Calendar with study reminders!', 'success');
        })
        .catch(error => {
            console.log('Google Calendar failed, generating ICS file:', error);
            // Fallback to ICS file download
            calendarIntegration.generateICSFile(subject, date, type, description);
            if (status) {
                status.style.color = 'orange';
                status.innerHTML = '<i class="fas fa-download"></i> ICS file downloaded. Import to your calendar.';
                setTimeout(() => status.innerHTML = '', 5000);
            }
            showNotification('ICS file downloaded. Import it to your calendar app.', 'info');
        });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        ${message}
        <button onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Make functions globally available
window.addToCalendar = addToCalendar;
window.initCalendar = initCalendar;