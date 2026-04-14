// api/import-results.js — Supabase CSV importer

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(req) {
    try {
        const body = await req.json();
        const newResults = body.results || [];

        if (!Array.isArray(newResults)) {
            return new Response(JSON.stringify({ error: "Invalid results format" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // Upsert results into manual_results
        const { error } = await supabase
            .from("manual_results")
            .upsert(newResults, { onConflict: "id" });

        if (error) {
            console.error(error);
            return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: { "Content-Type": "application/json" }
            });
        }

        return new Response(JSON.stringify({ success: true, count: newResults.length }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
