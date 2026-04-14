// Load or auto-create users.json
let users = [];

try {
    if (fs.existsSync(usersPath)) {
        const raw = fs.readFileSync(usersPath, "utf8");

        // Handle empty, corrupted, or non‑JSON content safely
        try {
            users = raw ? JSON.parse(raw) : [];
        } catch (parseErr) {
            console.error("users.json was corrupted. Resetting file.");
            users = [];
            fs.writeFileSync(usersPath, "[]", "utf8");
        }

    } else {
        // File does not exist — create it
        fs.writeFileSync(usersPath, "[]", "utf8");
        users = [];
    }

} catch (err) {
    console.error("Failed to load or initialize users.json:", err);
    users = [];
}
