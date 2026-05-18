const express = require("express");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;
const API_URL = "http://4.224.186.213/evaluation-service/notifications";
const LOG_FILE = path.join(__dirname, "logs", "app.log");

if (!fs.existsSync(path.join(__dirname, "logs"))) {
  fs.mkdirSync(path.join(__dirname, "logs"));
}

app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  res.on("finish", () => {
    const duration = Date.now() - start;
    const logEntry = `[${timestamp}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)\n`;
    fs.appendFileSync(LOG_FILE, logEntry);
    console.log(logEntry.trim());
  });
  next();
});

async function fetchNotifications() {
  try {
    const response = await axios.get(API_URL);
    return response.data.notifications || [];
  } catch (err) {
    console.error("Error fetching notifications:", err.message);
    return [];
  }
}

const PRIORITY_SCORE = {
  Result: 7, Placement: 6, Event: 5, External: 4,
  "Project-review": 3, "tech-fest": 2, "mid-sem": 1,
};

function getPriorityScore(type) {
  return PRIORITY_SCORE[type] || 0;
}

app.get("/priority-inbox", async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const all = await fetchNotifications();
  const sorted = all.sort((a, b) => {
    const scoreDiff = getPriorityScore(b.Type) - getPriorityScore(a.Type);
    if (scoreDiff !== 0) return scoreDiff;
    return new Date(b.Timestamp) - new Date(a.Timestamp);
  });
  const top = sorted.slice(0, limit);
  res.json({ success: true, total: all.length, showing: top.length, priority_inbox: top });
});

app.get("/all-notifications", async (req, res) => {
  const { notification_type, limit, page } = req.query;
  let notifications = await fetchNotifications();
  if (notification_type) {
    notifications = notifications.filter(
      (n) => n.Type.toLowerCase() === notification_type.toLowerCase()
    );
  }
  const total = notifications.length;
  const pageNum = parseInt(page) || 1;
  const pageSize = parseInt(limit) || total;
  const start = (pageNum - 1) * pageSize;
  const paginated = notifications.slice(start, start + pageSize);
  res.json({ success: true, total, page: pageNum, limit: pageSize, notifications: paginated });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Priority Inbox → http://localhost:${PORT}/priority-inbox`);
});
