// api/index.js
// Main API loader for TrackOne backend (Supabase version)

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// -----------------------------
// LOAD ALL SUPABASE ROUTES
// -----------------------------

app.use(require("./saveCoachRequest"));
app.use(require("./getCoachRequest"));
app.use(require("./getCoachRequests"));
app.use(require("./approveCoach"));
app.use(require("./denyCoach"));
app.use(require("./import-results"));   // your CSV importer

// -----------------------------
// STATIC FRONTEND
// -----------------------------
app.use(express.static(path.join(__dirname, "..", "public")));

// -----------------------------
// START SERVER
// -----------------------------
app.listen(PORT, () => {
    console.log(`TrackOne API running at http://localhost:${PORT}`);
});
