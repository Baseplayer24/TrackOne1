// TrackOne OS — Core JS

// Theme engine
(function initTheme() {
    const root = document.documentElement;
    const saved = localStorage.getItem("trackone-theme");
    if (saved === "light" || saved === "dark") {
        root.setAttribute("data-theme", saved);
    } else {
        root.setAttribute("data-theme", "dark");
    }

    window.toggleTheme = function () {
        const current = root.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("trackone-theme", next);
    };
})();

// Simple nav helper
window.toGo = function (page) {
    window.location.href = page + ".html";
};

// OS-level helpers
window.TrackOneOS = {
    getTodayAttendanceSummary() {
        const logs = JSON.parse(localStorage.getItem("trackone-attendance-logs")) || [];
        const today = new Date().toLocaleDateString();
        const todayLogs = logs.filter(l => l.date.includes(today));
        const present = todayLogs.filter(l => l.status === "Present").length;
        const absent = todayLogs.filter(l => l.status === "Absent").length;
        return { total: todayLogs.length, present, absent };
    },

    getUnreadChatCount() {
        const email = localStorage.getItem("trackone-email");
        const chats = JSON.parse(localStorage.getItem("trackone-chats")) || [];
        if (!email) return 0;
        // Simple unread heuristic: any chat with messages that user is in
        return chats.filter(c => c.members && c.members.includes(email) && c.messages && c.messages.length > 0).length;
    },

    getUpcomingMeetsCount() {
        // Stub: wire to real meets later
        const meets = JSON.parse(localStorage.getItem("trackone-meets") || "[]");
        const now = new Date();
        const in14 = new Date();
        in14.setDate(now.getDate() + 14);
        return meets.filter(m => {
            const d = new Date(m.date || "");
            return d >= now && d <= in14;
        }).length;
    }
};
