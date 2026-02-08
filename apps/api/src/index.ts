import cors from "@fastify/cors";
import { and, eq, ilike, or } from "drizzle-orm";
import Fastify from "fastify";
import { z } from "zod";
import { db } from "./db/client";
import { employees as employeesTable } from "./db/schema";
import {
  adoptionTrend,
  agents,
  employeeAgents,
  employees,
  hierarchies,
  hierarchyTrees,
  penetrationBy
} from "./data/mock";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: true
});

app.get("/health", async () => ({ status: "ok" }));

app.get("/v1/employees", async (req) => {
  const query = z
    .object({ search: z.string().optional() })
    .parse((req as { query: unknown }).query);

  if (db) {
    const rows = query.search
      ? await db
          .select({
            employeeId: employeesTable.employeeId,
            displayName: employeesTable.displayName,
            workEmail: employeesTable.workEmail,
            jobTitle: employeesTable.jobTitle,
            department: employeesTable.department,
            location: employeesTable.location
          })
          .from(employeesTable)
          .where(
            and(
              eq(employeesTable.tenantId, "demo"),
              or(
                ilike(employeesTable.displayName, `%${query.search}%`),
                ilike(employeesTable.jobTitle, `%${query.search}%`),
                ilike(employeesTable.department, `%${query.search}%`)
              )
            )
          )
      : await db
          .select({
            employeeId: employeesTable.employeeId,
            displayName: employeesTable.displayName,
            workEmail: employeesTable.workEmail,
            jobTitle: employeesTable.jobTitle,
            department: employeesTable.department,
            location: employeesTable.location
          })
          .from(employeesTable)
          .where(eq(employeesTable.tenantId, "demo"));

    return { items: rows };
  }

  if (!query.search) return { items: employees };

  const value = query.search.toLowerCase();
  return {
    items: employees.filter((employee) =>
      [employee.displayName, employee.jobTitle, employee.department].join(" ").toLowerCase().includes(value)
    )
  };
});

app.get("/v1/employees/:employeeId", async (req, reply) => {
  const params = z.object({ employeeId: z.string() }).parse((req as { params: unknown }).params);

  if (db) {
    const rows = await db
      .select({
        employeeId: employeesTable.employeeId,
        displayName: employeesTable.displayName,
        workEmail: employeesTable.workEmail,
        jobTitle: employeesTable.jobTitle,
        department: employeesTable.department,
        location: employeesTable.location
      })
      .from(employeesTable)
      .where(and(eq(employeesTable.tenantId, "demo"), eq(employeesTable.employeeId, params.employeeId)))
      .limit(1);

    if (!rows[0]) return reply.code(404).send({ message: "Employee not found" });
    return rows[0];
  }

  const employee = employees.find((item) => item.employeeId === params.employeeId);
  if (!employee) return reply.code(404).send({ message: "Employee not found" });
  return employee;
});

app.get("/v1/hierarchies", async () => ({ items: hierarchies }));

app.get("/v1/hierarchies/:hierarchyId/tree", async (req, reply) => {
  const params = z.object({ hierarchyId: z.string() }).parse((req as { params: unknown }).params);
  const root = hierarchyTrees[params.hierarchyId];
  if (!root) return reply.code(404).send({ message: "Hierarchy not found" });
  return { hierarchyId: params.hierarchyId, root };
});

app.get("/v1/agents", async () => ({ items: agents }));

app.get("/v1/employees/:employeeId/agents", async (req) => {
  const params = z.object({ employeeId: z.string() }).parse((req as { params: unknown }).params);
  return { items: employeeAgents[params.employeeId] || [] };
});

app.get("/v1/analytics/agent-penetration", async (req) => {
  const query = z.object({ by: z.enum(["hierarchy", "department", "manager"]).default("hierarchy") }).parse(
    (req as { query: unknown }).query
  );

  return {
    by: query.by,
    items: penetrationBy[query.by]
  };
});

app.get("/v1/analytics/agent-adoption-trend", async () => ({ items: adoptionTrend }));

const port = Number(process.env.PORT || 4000);
app.listen({ port, host: "0.0.0.0" }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
