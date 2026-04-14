// getCoachRequest.js
// Fetch a single coach request by ID (Supabase)

const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

// Server-side Supabase client (service role key required)
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

router.post("/api/getCoachRequest", async (req, res) => {
    const id = req.body.id;

    if (!id) {
        return res.json({ success: false, error: "Missing id" });
    }

    const { data, error } = await supabase
        .from("coach_requests")
        .select("*")
        .eq("id", id)
        .single();

    if (error || !data) {
        console.error("Supabase error:", error);
        return res.json({ success: false, error: "Not found" });
    }

    res.json({ success: true, request: data });
});

module.exports = router;
