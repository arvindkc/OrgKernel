import { Pool } from "pg";

const url = process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/orgkernel";

async function main() {
  const pool = new Pool({ connectionString: url });
  try {
    const result = await pool.query("select current_database() as db, current_user as user, version() as version");
    const row = result.rows[0];
    console.log(`Database reachable: ${row.db} as ${row.user}`);
    console.log(String(row.version).split(" ").slice(0, 2).join(" "));
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Database preflight failed.");
  console.error(error.message || error);
  process.exit(1);
});
