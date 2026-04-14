// denyCoach.js
// Denies a coach request (Supabase version)

const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

// Use service role key so the server can bypass RLS safely
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

router.post("/api/denyCoach", async (req, res) => {
    const id = req.body.id;

    if (!id) {
        return res.json({ success: false, error: "Missing id" });
    }

    const { error } = await supabase
        .from("coach_requests")
        .update({ status: "denied" })
        .eq("id", id);

    if (error) {
        console.error("Supabase error:", error);
        return res.json({ success: false });
    }

    res.json({ success: true });
});

module.exports = router;
