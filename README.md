# Fog of War 🌫️ — Classroom Knowledge Mapping

## Prerequisites

### Install Java 17
Download from: https://adoptium.net/temurin/releases/?version=17
- Pick **Windows x64 .msi** installer
- Run installer → check "Set JAVA_HOME" during install
- After install, open a **new** PowerShell and run: `java -version`

### Install MySQL
Download MySQL Community Server from: https://dev.mysql.com/downloads/mysql/
- Run installer → choose "Developer Default"
- Set root password (remember it!)
- MySQL will start automatically as a Windows service

---

## How to Run Locally

### Step 1 — Configure MySQL password (if you set one)
Open `backend/src/main/resources/application.properties` and set:
```
spring.datasource.password=YOUR_MYSQL_ROOT_PASSWORD
```
Leave blank if you have no password.

### Step 2 — Start Backend (No Maven needed — uses wrapper)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
First run downloads Maven automatically (~30 seconds).
Wait until you see:
```
✅ Demo data seeded
  Teacher : teacher1 / demo123
  Student : student1 / demo123
```

### Step 3 — Start Frontend
Open a second PowerShell window:
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Demo Credentials
| Role    | Username | Password |
|---------|----------|----------|
| Teacher | teacher1 | demo123  |
| Student | student1 | demo123  |

---

## Deploy to Railway + Vercel

### Backend → Railway
1. Push to GitHub
2. New project → select `backend/` folder (Railway detects Dockerfile)
3. Add **MySQL** plugin → credentials auto-injected
4. Set env vars:
   - `JWT_SECRET` = any 32+ char string
   - `ALLOWED_ORIGINS` = your Vercel URL

### Frontend → Vercel
1. Import repo → Root Directory = `frontend`
2. Set env var: `VITE_API_BASE_URL` = Railway URL + `/api`
   e.g. `https://fogofwar-backend.up.railway.app/api`

---

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Recharts
- **Backend**: Spring Boot 3.2, Java 17, Spring Security (JWT), JPA
- **Database**: MySQL 8
- **PDF**: iText 7
