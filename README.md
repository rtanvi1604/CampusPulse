# 🚀 CampusPulse – Smart Campus Experience Platform

CampusPulse is a **full-stack web application** built to improve campus life by providing a **centralized platform for feedback, exams, study resources, and real-time assistance**.  
Developed as an **Open Innovation project for G-Hacks (GDG on Campus)**, CampusPulse focuses on solving real student problems using **Google technologies and Firebase**.

---

## 🌟 Key Features

### 📝 Anonymous Feedback System
- Students can submit feedback anonymously
- Categories: Academics, Exams, Infrastructure, Hostel, General
- Real-time storage using **Firebase Firestore**
- Designed for anti-ragging and safe student expression

---

### 📊 Exam Load Analyzer
- Visualizes weekly exam load using charts
- Helps students identify high-pressure exam weeks
- Enables better planning and mental well-being
- Built with **Chart.js + Firestore**

---

### 📚 Notes & Question Bank (QB)
- Filter study materials by:
  - Department (CSE, IT, AI&DS, AI&ML, ECE, EEE, MECH, CSBS)
  - Semester (1–8)
  - Subject
  - Unit (for Notes)
  - Type (Notes / Question Bank)
- Materials stored via **Google Drive public links**
- Metadata managed in **Firestore**
- One-click access for students

---

### 🤖 CampusPulse AI Assistant (Chatbot)
- Floating chatbot available on every page
- Understands natural queries like:
  - “DWDM Unit 2 Notes”
  - “KEIS Question Bank”
  - “What exams are upcoming?”
- Fetches real-time data from Firestore
- AI fallback using **Google Gemini API**
- Provides instant student support

---

### 🔐 Admin / Team View
- Internal dashboard for organizers
- View:
  - Submitted feedback
  - Exam data
  - Uploaded resources
- Real-time updates using Firestore listeners

---

## 🛠️ Tech Stack

| Layer | Technology |
|------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Backend / DB | Firebase Firestore |
| Charts | Chart.js |
| AI | Google Gemini API |
| Hosting | Firebase Hosting (optional) |
| File Storage | Google Drive (Public Download Links) |

---


A comprehensive campus management system with:
- Student dashboard
- Exam management
- Study resources
- Anonymous feedback
- Admin analytics
- AI study planner
- Calendar integration

## Features
- 📊 Real-time analytics dashboard
- 📚 Study resource management
- 📅 Exam scheduling with Google Calendar integration
- 🤖 AI-powered study planning
- 📝 Anonymous feedback system
- 🔐 Firebase authentication
- 📱 Responsive design

## Technologies Used
- HTML5, CSS3, JavaScript
- Firebase Firestore Database
- Chart.js for visualizations
- Google Calendar API
- Gemini AI API
