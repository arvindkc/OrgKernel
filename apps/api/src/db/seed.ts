import { db, pool } from "./client";
import { employees } from "./schema";

async function run() {
  if (!db) {
    throw new Error("DATABASE_URL is required for seeding");
  }

  await db.insert(employees).values([
    {
      tenantId: "demo",
      employeeId: "E-1001",
      displayName: "Maya Chen",
      workEmail: "maya.chen@orgkernel.com",
      jobTitle: "VP Engineering",
      department: "Engineering",
      location: "San Francisco"
    },
    {
      tenantId: "demo",
      employeeId: "E-1002",
      displayName: "Luis Ortega",
      workEmail: "luis.ortega@orgkernel.com",
      jobTitle: "Engineering Manager",
      department: "Engineering",
      location: "Austin"
    },
    {
      tenantId: "demo",
      employeeId: "E-1003",
      displayName: "Riya Kapoor",
      workEmail: "riya.kapoor@orgkernel.com",
      jobTitle: "HR Director",
      department: "People",
      location: "New York"
    }
  ]);

  await pool?.end();
}

run()
  .then(() => {
    console.log("Seed completed");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
