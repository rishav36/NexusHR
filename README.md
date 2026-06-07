# NexusHR - AI Powered HRMS Platform

NexusHR is a modern, responsive, and fully-featured Human Resource Management System. It leverages Google Gemini AI to automate and assist with recruitment processes, performance insights, and resume screening.

## 🌟 Key Features

*   **Role-Based Dashboards**: Tailored experiences for Admins, HR/Recruiters, Senior Managers, and standard Employees.
*   **AI-Powered Recruitment**: 
    *   **Automated Resume Screening**: Gemini AI evaluates uploaded resumes against job requirements and assigns an objective Fit Score.
    *   **Detailed Insights**: AI generates a breakdown of candidate strengths, weaknesses, and a hire recommendation.
    *   **AI Interview Simulator**: Conduct an interactive, conversational mock-interview with the AI simulating the candidate based on their resume.
*   **Payroll Management**: Generate comprehensive payslips, handle standard Indian payroll deductions (PF, Tax), and manage salaries.
*   **Performance Tracking**: Submit reviews, rate 5 different skill dimensions, set goals, and let AI analyze employee performance trends.
*   **Leave Management**: Request leaves, track balances, and approve/reject applications.
*   **Attendance Tracking**: Self-service employee check-ins and monthly aggregated views.

---

## 💻 Tech Stack

*   **Frontend**: React, Vite, Material UI (MUI), Framer Motion
*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB & Mongoose
*   **AI Engine**: Google Gemini API (`@google/generative-ai`)
*   **File Handling**: Multer & Cloudinary

---

## 🚀 Getting Started

Follow these steps to run the project on your local machine.

### 1. Prerequisites
*   [Node.js](https://nodejs.org/en) (v18+ recommended)
*   [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster)
*   [Google Gemini API Key](https://aistudio.google.com/app/apikey) (Free)

### 2. Installation
Clone the repository, then install dependencies for the root, server, and client concurrently using the provided script:
```bash
# Install all dependencies across all folders
npm run install:all
```

### 3. Environment Setup
Navigate to the `server` directory and create a `.env` file based on the required variables:
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/nexushr

# JWT Secrets (Can be any random string)
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173
```
*(Note: Cloudinary variables are optional unless you need cloud-based resume storage.)*

### 4. Seed the Database
Populate the database with sample roles, job postings, and employees so you can test the application immediately:
```bash
npm run seed
```

### 5. Start the Application
Return to the root directory and start both the Express backend and the Vite frontend concurrently:
```bash
npm run dev
```
The application will be accessible at **http://localhost:5173**.

---

## 🔑 Test Accounts
You can log in with any of the following pre-seeded accounts. 
**Password for all accounts:** `password123`

*   **Admin**: `admin@nexushr.com`
*   **HR/Recruiter**: `hr@nexushr.com`
*   **Senior Manager**: `manager@nexushr.com`
*   **Employee**: `rahul.verma@nexushr.com`

---

## 🤖 Testing the AI Features
1. Log in as an **Admin** or **HR**.
2. Run the command `node server/seedApplications.js` to inject sample candidate resumes into your database.
3. In the app, navigate to **"AI Tools"** on the sidebar.
4. Select **"Senior React Developer"** from the Job Posting dropdown.
5. Click the circular arrows icon to **Screen the Resume** using Gemini AI, then click the analytical icons to view insights and simulate interviews!
