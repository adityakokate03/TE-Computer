# Affordmed Campus Notifications — Complete Setup Guide

---

## FOLDER STRUCTURE YOU NEED TO CREATE

```
affordmed/
├── stage1/
│   ├── index.js
│   ├── package.json
│   └── logs/          ← auto-created when server runs
└── stage2/
    ├── app/
    │   ├── page.js
    │   ├── layout.js
    │   └── globals.css
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## STEP 1 — Create GitHub Repository

1. Go to https://github.com/adityakokate03
2. Click **New Repository**
3. Name it: `affordmed-campus-notifications`
4. Set to **Public**
5. Do NOT initialize with README
6. Click **Create repository**
7. Copy the repository URL (e.g. https://github.com/adityakokate03/affordmed-campus-notifications.git)

---

## STEP 2 — Setup Stage 1 (Backend)

Open VS Code terminal and run:

```bash
# Create project folder
mkdir affordmed
cd affordmed
mkdir stage1
cd stage1
```

Create `index.js` and `package.json` with the code provided.

```bash
# Install dependencies
npm install

# Test it works
node index.js
```

Open browser and visit:
- http://localhost:3001/priority-inbox
- http://localhost:3001/all-notifications
- http://localhost:3001/health

Take a **screenshot** of the browser showing the JSON response.
Take a **screenshot** of your VS Code terminal showing logs.

---

## STEP 3 — Setup Stage 2 (Frontend)

```bash
# Go back to affordmed folder
cd ..
mkdir stage2
cd stage2
```

Create the following files in `stage2/app/` folder:
- `page.js`
- `layout.js`
- `globals.css`

Also create in `stage2/` root:
- `package.json`
- `tailwind.config.js`
- `postcss.config.js`

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open browser and visit: http://localhost:3000

Take a **screenshot** of the full notifications dashboard.
Take a **screenshot** showing the priority filter working.
Take a **screenshot** showing the type filter working.

---

## STEP 4 — Git Init and First Commit

```bash
# Go to root affordmed folder
cd ..   (make sure you are inside the affordmed/ folder)

# Initialize git
git init

# Add .gitignore first (important — don't push node_modules)
echo "node_modules/" > .gitignore
echo "*.log" >> .gitignore
echo ".next/" >> .gitignore
echo ".env" >> .gitignore

# Stage all files
git add .

# First commit
git commit -m "Initial commit: Stage 1 backend and Stage 2 frontend"

# Connect to your GitHub repo (replace URL with yours)
git remote add origin https://github.com/adityakokate03/affordmed-campus-notifications.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## STEP 5 — Add Screenshots to Repo

Create a `screenshots/` folder inside `affordmed/` and paste your screenshots there.

```bash
mkdir screenshots
# paste your screenshots here manually

git add screenshots/
git commit -m "Add Stage 1 and Stage 2 screenshots"
git push
```

---

## STEP 6 — Add README.md

Create a file called `README.md` in the root `affordmed/` folder:

```markdown
# Affordmed Campus Notifications Microservice

## Stage 1 — Priority Inbox Backend
- Built with Node.js + Express
- Fetches notifications from the evaluation API
- Logging middleware logs every request to console and logs/app.log
- Priority scoring: Result > Placement > Event > External > Project-review > tech-fest > mid-sem
- Returns top 10 unread notifications sorted by priority

### Run Stage 1
cd stage1
npm install
node index.js

Visit: http://localhost:3001/priority-inbox

---

## Stage 2 — Frontend Dashboard
- Built with Next.js 14 + Tailwind CSS
- Displays all notifications with type badges
- Filter by notification type
- Priority Inbox toggle to show top N notifications
- New vs seen notifications highlighted
- Auto-refreshes every 30 seconds

### Run Stage 2
cd stage2
npm install
npm run dev

Visit: http://localhost:3000
```

```bash
git add README.md
git commit -m "Add README with setup instructions"
git push
```

---

## QUICK REFERENCE — All Git Commands in Order

```bash
git init
git add .
git commit -m "your message here"
git remote add origin YOUR_REPO_URL
git branch -M main
git push -u origin main

# For subsequent pushes after changes:
git add .
git commit -m "describe what you changed"
git push
```

---

## IMPORTANT NOTES

1. The API URL used: http://4.224.186.213/evaluation-service/notifications
2. Stage 1 runs on port 3001, Stage 2 runs on port 3000
3. Logs are saved to stage1/logs/app.log automatically
4. No database needed — API is the data source
5. No user registration/login in the app (as per evaluation instructions)
6. Material UI is used via Tailwind (as instructed, no ShadCN or other CSS libraries)
