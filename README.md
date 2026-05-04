# DevFlow CI — CI/CD Pipeline Dashboard

React + Node.js + MongoDB Compass (local)

---

## Quick Start

### Step 1 — Open MongoDB Compass
Connect to: `mongodb://localhost:27017`
Database `cicd_dashboard` is created automatically.

### Step 2 — Start Backend (choose ONE method)

**Method A — PowerShell (recommended, auto-kills port 5000):**
```powershell
cd backend
.\start.ps1
```

**Method B — CMD batch file (auto-kills port 5000):**
```cmd
cd backend
start.bat
```

**Method C — Manual:**
```powershell
cd backend
npm install
node server.js
```

### Step 3 — Start Frontend
```powershell
cd ..
npm install
npm start
```

Open: http://localhost:3000

---

## Fix: Port 5000 Already in Use (EADDRINUSE)

If you see this error when running `node server.js`:
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Fix 1 — Use the start scripts (easiest):**
```powershell
cd backend
.\start.ps1        # PowerShell
```
or
```cmd
start.bat          # CMD
```

**Fix 2 — Kill port manually in PowerShell:**
```powershell
netstat -ano | Select-String ":5000"
# Note the PID in the last column, then:
taskkill /PID <PID_NUMBER> /F
# Then run node server.js again
```

**Fix 3 — Kill port manually in CMD:**
```cmd
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F
node server.js
```

**Fix 4 — Use a different port:**
```powershell
$env:PORT=5001; node server.js
```
Then update all frontend fetch URLs from 5000 to 5001.

---

## Project Structure

```
cicd-dashboard/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Login.js + Login.css
│   │   ├── Signup.js
│   │   ├── Sidebar.js + Sidebar.css
│   │   ├── Dashboard.js + Dashboard.css
│   │   ├── Pipelines.js + Pipelines.css
│   │   └── History.js + History.css
│   ├── App.js
│   ├── App.css
│   └── index.js
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── start.ps1      ← PowerShell starter (auto-kills port)
│   └── start.bat      ← CMD starter (auto-kills port)
└── package.json
```

---

## Features

- Signup / Login with validation
- Wrong password = login fails with error message
- JWT protected routes
- Paste real code (50-100 lines) in any language
- One-click Run — real code execution via child_process
- Real stdout/stderr shown in logs
- Success/fail based on actual exit code
- History of all runs per user
- MongoDB Compass: users + projects collections

## Supported Languages

JavaScript, Python, Java, C, Go, Ruby, PHP

## MongoDB Collections

### users
- name, email, password (bcrypt hashed), createdAt

### projects
- userId, userEmail, projectName, branch, language
- code, status, logs, output, errorOutput
- runAt, duration
