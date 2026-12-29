const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, "utf8").split(/\r?\n/).forEach((line) => {
    const idx = line.indexOf("=");
    if (idx > 0 && !line.trim().startsWith("#")) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (key && val && !process.env[key]) process.env[key] = val;
    }
  });
}

// Test the POOLED connection string (same one the Next.js app uses at runtime)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function run() {
  const email = `smoke-test-${Date.now()}@fit4u.local`;
  let userId;
  try {
    const u = await pool.query(
      `INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id`,
      ["Smoke Test User", email]
    );
    userId = u.rows[0].id;
    console.log("1. users INSERT OK:", userId);

    await pool.query(
      `INSERT INTO user_profiles (user_id, name, age, gender, height, weight, fitness_level, goals, workout_days, available_equipment)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb)`,
      [userId, "Smoke Test", 25, "Male", "175", "72", "Beginner", JSON.stringify(["Build Muscle"]), 4, JSON.stringify(["Dumbbells"])]
    );
    console.log("2. user_profiles INSERT OK");

    const wp = await pool.query(
      `INSERT INTO workout_plans (user_id, plan_content) VALUES ($1, $2::jsonb) RETURNING id`,
      [userId, JSON.stringify({ planName: "Test Plan", estimatedDurationMins: 45, difficulty: "Beginner", days: [] })]
    );
    const planId = wp.rows[0].id;
    console.log("3. workout_plans INSERT OK:", planId);

    await pool.query(
      `INSERT INTO progress_logs (user_id, workout_plan_id, day_number, completed_exercises)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [userId, planId, 1, JSON.stringify(["Push-ups"])]
    );
    console.log("4. progress_logs INSERT OK");

    const chat = await pool.query(
      `INSERT INTO chats (user_id, title, messages) VALUES ($1, $2, $3::jsonb) RETURNING id`,
      [userId, "Smoke Chat", JSON.stringify([{ id: "1", role: "user", content: "hi" }])]
    );
    console.log("5. chats INSERT OK:", chat.rows[0].id);

    const check = await pool.query(
      `SELECT p.name, wp.plan_content->>'planName' AS plan_name,
              (SELECT count(*) FROM progress_logs pl WHERE pl.user_id = $1) AS logs,
              (SELECT count(*) FROM chats c WHERE c.user_id = $1) AS chats
       FROM user_profiles p
       JOIN workout_plans wp ON wp.user_id = p.user_id
       WHERE p.user_id = $1`,
      [userId]
    );
    console.log("6. JOIN READ OK:", JSON.stringify(check.rows[0]));
  } finally {
    if (userId) {
      // ON DELETE CASCADE cleans up profile, workout_plans, progress_logs, chats
      await pool.query(`DELETE FROM users WHERE id = $1`, [userId]);
      console.log("7. CLEANUP OK (cascade deleted smoke test rows)");
    }
    await pool.end();
  }
}

run().catch((err) => {
  console.error("SMOKE TEST FAILED:", err.message);
  process.exit(1);
});
