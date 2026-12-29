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

// Per Neon best practice, run schema migrations over the direct (unpooled) connection.
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED / DATABASE_URL in .env.local");
  process.exit(1);
}

const sqlPath = path.join(process.cwd(), "neon", "schema.sql");
const sql = fs.readFileSync(sqlPath, "utf8");

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

async function main() {
  console.log("Applying neon/schema.sql using direct connection...");
  await pool.query(sql);
  console.log("SUCCESS: neon/schema.sql applied.");
}

main()
  .catch((err) => {
    console.error("Schema migration failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
