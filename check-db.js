const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  envContent.split(/\r?\n/).forEach((line) => {
    const idx = line.indexOf("=");
    if (idx > 0 && !line.trim().startsWith("#")) {
      const key = line.slice(0, idx).trim();
      const val = line
        .slice(idx + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (key && val && !process.env[key]) {
        process.env[key] = val;
      }
    }
  });
}

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL in .env.local");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

async function check() {
  console.log("FIT4U NEON POSTGRES DIAGNOSTIC");
  const { rows } = await pool.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
  );
  console.log("Public tables:", rows.map((r) => r.table_name).join(", ") || "(none)");

  const expected = [
    "users",
    "accounts",
    "sessions",
    "verification_token",
    "user_profiles",
    "workout_plans",
    "progress_logs",
    "chats",
  ];
  const present = new Set(rows.map((r) => r.table_name));
  const missing = expected.filter((t) => !present.has(t));
  if (missing.length > 0) {
    console.error("Missing tables:", missing.join(", "));
    console.error("Run neon/schema.sql in your Neon SQL Editor first.");
  } else {
    console.log("SUCCESS: All expected FIT4U tables exist.");
  }
}

check()
  .catch((err) => {
    console.error("Connection failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
