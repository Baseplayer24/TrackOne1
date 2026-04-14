// Enable only on HTTPS or localhost
if (self.location.protocol === "https:" || self.location.hostname === "localhost") {

    const CACHE = "trackone-cache-v3";

    const FILES = [
        "/",
        "/index.html",
        "/manifest.json",
        "/service-worker.js",

        // Icons
        "/assets/icon-192.png",
        "/assets/icon-512.png",

        // Auth pages
        "/login.html",
        "/create-account.html",
        "/ai-onboarding.html",
        "/pending-approval.html",

        // Parent pages
        "/parent/parent-home.html",
        "/parent/parent-results.html",
        "/parent/parent-schedule.html",
        "/parent/parent-announcements.html",

        // Athlete pages
        "/athlete/athlete-home.html",

        // Coach pages
        "/coach/coach-home.html",
        "/coach/attendance.html",
        "/coach/add-results.html",
        "/coach/results.html",
        "/coach/settings.html",
        "/coach/roster.html",

        // Admin pages
        "/admin/admin-home.html",
        "/admin/admin-settings.html",
        "/admin/admin-roster.html",
        "/admin/admin-manage-accounts.html",
        "/admin/admin-pending-coaches.html",
        "/admin/admin-school-records.html",
        "/admin/admin-reports.html"
    ];

    // Install
    self.addEventListener("install", event => {
        event.waitUntil(
            caches.open(CACHE).then(cache => cache.addAll(FILES))
        );
        self.skipWaiting();
    });

    // Activate
    self.addEventListener("activate", event => {
        event.waitUntil(
            caches.keys().then(keys => {
                return Promise.all(
                    keys.map(key => {
                        if (key !== CACHE) return caches.delete(key);
                    })
                );
            })
        );
        self.clients.claim();
    });

    // Fetch
    self.addEventListener("fetch", event => {
        event.respondWith(
            caches.match(event.request).then(res => {
                return res || fetch(event.request).catch(() => caches.match("/index.html"));
            })
        );
    });

}
