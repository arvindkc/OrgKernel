import { Pool } from "pg";

const url = process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/orgkernel";

async function truncateAllTables() {
  const pool = new Pool({ connectionString: url });
  try {
    const result = await pool.query(
      "select tablename from pg_tables where schemaname = 'public' order by tablename"
    );

    if (result.rows.length === 0) {
      console.log("No tables found in public schema.");
      return;
    }

    await pool.query(`
      DO $$
      DECLARE
        r RECORD;
      BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
          EXECUTE 'TRUNCATE TABLE public.' || quote_ident(r.tablename) || ' RESTART IDENTITY CASCADE;';
        END LOOP;
      END $$;
    `);

    console.log(`Truncated ${result.rows.length} tables in public schema.`);
  } finally {
    await pool.end();
  }
}

truncateAllTables().catch((error) => {
  console.error("Failed to truncate tables.");
  console.error(error.message || error);
  process.exit(1);
});
