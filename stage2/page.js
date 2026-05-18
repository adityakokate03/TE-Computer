"use client";

import { useEffect, useState, useCallback } from "react";

// ── Types supported by the API ────────────────────────────────────────────────
const NOTIFICATION_TYPES = [
  "All",
  "Result",
  "Placement",
  "Event",
  "External",
  "Project-review",
  "tech-fest",
  "mid-sem",
];

const PRIORITY_SCORE = {
  Result: 7,
  Placement: 6,
  Event: 5,
  External: 4,
  "Project-review": 3,
  "tech-fest": 2,
  "mid-sem": 1,
};

const TYPE_COLORS = {
  Result: "bg-green-100 text-green-800 border-green-300",
  Placement: "bg-blue-100 text-blue-800 border-blue-300",
  Event: "bg-purple-100 text-purple-800 border-purple-300",
  External: "bg-yellow-100 text-yellow-800 border-yellow-300",
  "Project-review": "bg-orange-100 text-orange-800 border-orange-300",
  "tech-fest": "bg-pink-100 text-pink-800 border-pink-300",
  "mid-sem": "bg-red-100 text-red-800 border-red-300",
};

// ── API URL — notifications endpoint ─────────────────────────────────────────
const API_URL =
  "http://4.224.186.213/evaluation-service/notifications";

export default function HomePage() {
  const [notifications, setNotifications] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState("All");
  const [priorityLimit, setPriorityLimit] = useState(10);
  const [showPriorityOnly, setShowPriorityOnly] = useState(false);
  const [seenIds, setSeenIds] = useState(new Set());
  const [lastFetched, setLastFetched] = useState(null);

  // ── Fetch notifications from API ──────────────────────────────────────────
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      const fetched = data.notifications || [];

      setNotifications((prev) => {
        // merge: keep existing, add new ones at top
        const prevIds = new Set(prev.map((n) => n.ID));
        const fresh = fetched.filter((n) => !prevIds.has(n.ID));
        return [...fresh, ...prev];
      });

      setLastFetched(new Date().toLocaleTimeString());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // initial fetch + polling every 30 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // ── Apply filters whenever notifications / filter state changes ───────────
  useEffect(() => {
    let result = [...notifications];

    // type filter
    if (selectedType !== "All") {
      result = result.filter((n) => n.Type === selectedType);
    }

    // priority sort (always sort by priority score)
    result.sort((a, b) => {
      const scoreDiff =
        (PRIORITY_SCORE[b.Type] || 0) - (PRIORITY_SCORE[a.Type] || 0);
      if (scoreDiff !== 0) return scoreDiff;
      return new Date(b.Timestamp) - new Date(a.Timestamp);
    });

    // limit to priority top N if toggle is on
    if (showPriorityOnly) {
      result = result.slice(0, priorityLimit);
    }

    setFiltered(result);
  }, [notifications, selectedType, priorityLimit, showPriorityOnly]);

  // ── Mark as seen ──────────────────────────────────────────────────────────
  const markSeen = (id) => {
    setSeenIds((prev) => new Set([...prev, id]));
  };

  const markAllSeen = () => {
    setSeenIds(new Set(notifications.map((n) => n.ID)));
  };

  const unseenCount = notifications.filter((n) => !seenIds.has(n.ID)).length;

  // ── Format timestamp ──────────────────────────────────────────────────────
  const formatTime = (ts) => {
    try {
      return new Date(ts).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return ts;
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              📢 Campus Notifications
            </h1>
            {lastFetched && (
              <p className="text-xs text-gray-400 mt-0.5">
                Last updated: {lastFetched}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {unseenCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {unseenCount} new
              </span>
            )}
            <button
              onClick={markAllSeen}
              className="text-sm text-blue-600 hover:underline"
            >
              Mark all seen
            </button>
            <button
              onClick={fetchNotifications}
              className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Type Filter */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Filter by Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {NOTIFICATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Toggle */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Priority Inbox
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowPriorityOnly((v) => !v)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                    showPriorityOnly ? "bg-blue-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      showPriorityOnly ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-600">
                  {showPriorityOnly ? "On" : "Off"}
                </span>
              </div>
            </div>

            {/* Priority Limit */}
            {showPriorityOnly && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Top N
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={priorityLimit}
                  onChange={(e) => setPriorityLimit(parseInt(e.target.value) || 10)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-20 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            )}

            {/* Stats */}
            <div className="ml-auto text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {filtered.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800">
                {notifications.length}
              </span>{" "}
              notifications
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4">
            ⚠️ {error}
          </div>
        )}

        {/* Notification List */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            No notifications found.
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((n, idx) => {
            const isSeen = seenIds.has(n.ID);
            const typeColor =
              TYPE_COLORS[n.Type] || "bg-gray-100 text-gray-700 border-gray-300";
            const priorityScore = PRIORITY_SCORE[n.Type] || 0;

            return (
              <div
                key={n.ID}
                onClick={() => markSeen(n.ID)}
                className={`bg-white rounded-xl border p-4 cursor-pointer transition hover:shadow-md ${
                  isSeen
                    ? "border-gray-200 opacity-70"
                    : "border-blue-300 shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    {/* Unread dot */}
                    {!isSeen && (
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium text-gray-800 ${
                          isSeen ? "font-normal" : "font-semibold"
                        }`}
                      >
                        {n.Message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTime(n.Timestamp)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full border ${typeColor}`}
                    >
                      {n.Type}
                    </span>
                    <span className="text-xs text-gray-400">
                      P{priorityScore}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
