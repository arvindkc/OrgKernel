import cors from "@fastify/cors";
import { and, eq, ilike, inArray, or, sql } from "drizzle-orm";
import Fastify from "fastify";
import { z } from "zod";
import { db } from "./db/client";
import {
  agents as agentsTable,
  employeeAgentAssociations as employeeAgentAssociationsTable,
  employees as employeesTable
} from "./db/schema";
import {
  adoptionTrend,
  agents,
  employeeAgents,
  employees,
  hierarchies,
  hierarchyTrees,
  penetrationBy
} from "./data/mock";

type TreeNode = {
  nodeId: string;
  label: string;
  children: TreeNode[];
};

function buildManagerTreeFromEmployees(
  rows: { employeeId: string; displayName: string; managerEmployeeId: string | null }[]
): TreeNode | null {
  if (rows.length === 0) return null;

  const byManager = new Map<string | null, typeof rows>();
  rows.forEach((row) => {
    const key = row.managerEmployeeId;
    const current = byManager.get(key) || [];
    current.push(row);
    byManager.set(key, current);
  });

  const roots = byManager.get(null) || [];
  if (roots.length === 0) return null;

  const toNode = (employee: (typeof rows)[number]): TreeNode => {
    const children = (byManager.get(employee.employeeId) || []).sort((a, b) =>
      a.displayName.localeCompare(b.displayName)
    );

    return {
      nodeId: employee.employeeId,
      label: employee.displayName,
      children: children.map(toNode)
    };
  };

  const root = roots.sort((a, b) => a.displayName.localeCompare(b.displayName))[0];
  return toNode(root);
}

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

    const employeeIds = rows.map((row) => row.employeeId);
    let counts: { employeeId: string; count: number }[] = [];
    if (employeeIds.length > 0) {
      counts = await db
        .select({
          employeeId: employeeAgentAssociationsTable.employeeId,
          count: sql<number>`count(*)::int`
        })
        .from(employeeAgentAssociationsTable)
        .where(
          and(
            eq(employeeAgentAssociationsTable.tenantId, "demo"),
            inArray(employeeAgentAssociationsTable.employeeId, employeeIds)
          )
        )
        .groupBy(employeeAgentAssociationsTable.employeeId);
    }

    const countsMap = new Map(counts.map((row) => [row.employeeId, row.count]));

    return {
      items: rows.map((row) => ({
        ...row,
        agentCount: countsMap.get(row.employeeId) || 0
      }))
    };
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

    const countRows = await db
      .select({
        count: sql<number>`count(*)::int`
      })
      .from(employeeAgentAssociationsTable)
      .where(
        and(
          eq(employeeAgentAssociationsTable.tenantId, "demo"),
          eq(employeeAgentAssociationsTable.employeeId, params.employeeId)
        )
      );

    return {
      ...rows[0],
      agentCount: countRows[0]?.count || 0
    };
  }

  const employee = employees.find((item) => item.employeeId === params.employeeId);
  if (!employee) return reply.code(404).send({ message: "Employee not found" });
  return employee;
});

app.get("/v1/hierarchies", async () => {
  if (db) {
    return {
      items: [
        { hierarchyId: "H-MGR", name: "Manager Hierarchy", type: "manager" },
        { hierarchyId: "H-FUNC", name: "Functional Hierarchy", type: "functional" },
        { hierarchyId: "H-PROD", name: "Product Hierarchy", type: "project" },
        { hierarchyId: "H-AGENT", name: "Agent Hierarchy", type: "agent" }
      ]
    };
  }
  return { items: hierarchies };
});

app.get("/v1/hierarchies/:hierarchyId/tree", async (req, reply) => {
  const params = z.object({ hierarchyId: z.string() }).parse((req as { params: unknown }).params);

  if (db && params.hierarchyId === "H-MGR") {
    const rows = await db
      .select({
        employeeId: employeesTable.employeeId,
        displayName: employeesTable.displayName,
        managerEmployeeId: employeesTable.managerEmployeeId
      })
      .from(employeesTable)
      .where(eq(employeesTable.tenantId, "demo"));

    const root = buildManagerTreeFromEmployees(rows);
    if (!root) return reply.code(404).send({ message: "Manager hierarchy not found" });
    return { hierarchyId: params.hierarchyId, root };
  }

  const root = hierarchyTrees[params.hierarchyId];
  if (!root) return reply.code(404).send({ message: "Hierarchy not found" });
  return { hierarchyId: params.hierarchyId, root };
});

app.get("/v1/agents", async () => {
  if (db) {
    const rows = await db
      .select({
        agentId: agentsTable.agentId,
        name: agentsTable.name,
        category: agentsTable.category
      })
      .from(agentsTable)
      .where(eq(agentsTable.tenantId, "demo"));

    const agentIds = rows.map((row) => row.agentId);
    let counts: { agentId: string; count: number }[] = [];
    if (agentIds.length > 0) {
      counts = await db
        .select({
          agentId: employeeAgentAssociationsTable.agentId,
          count: sql<number>`count(*)::int`
        })
        .from(employeeAgentAssociationsTable)
        .where(
          and(
            eq(employeeAgentAssociationsTable.tenantId, "demo"),
            inArray(employeeAgentAssociationsTable.agentId, agentIds)
          )
        )
        .groupBy(employeeAgentAssociationsTable.agentId);
    }

    const countsMap = new Map(counts.map((row) => [row.agentId, row.count]));
    return {
      items: rows.map((row) => ({
        ...row,
        employeeCount: countsMap.get(row.agentId) || 0
      }))
    };
  }

  return { items: agents };
});

app.get("/v1/employees/:employeeId/agents", async (req) => {
  const params = z.object({ employeeId: z.string() }).parse((req as { params: unknown }).params);
  if (db) {
    const rows = await db
      .select({
        agentId: agentsTable.agentId,
        name: agentsTable.name,
        associationType: employeeAgentAssociationsTable.associationType
      })
      .from(employeeAgentAssociationsTable)
      .innerJoin(
        agentsTable,
        and(
          eq(agentsTable.tenantId, employeeAgentAssociationsTable.tenantId),
          eq(agentsTable.agentId, employeeAgentAssociationsTable.agentId)
        )
      )
      .where(
        and(
          eq(employeeAgentAssociationsTable.tenantId, "demo"),
          eq(employeeAgentAssociationsTable.employeeId, params.employeeId)
        )
      );

    return { items: rows };
  }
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
