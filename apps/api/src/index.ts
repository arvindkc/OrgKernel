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
  value?: number;
  usagePct?: number;
  isEmployee?: boolean;
  children: TreeNode[];
};

type EmployeeHierarchyRow = {
  employeeId: string;
  displayName: string;
  managerEmployeeId: string | null;
  department: string;
  roleFamily: string;
};

function buildManagerTreeFromEmployees(
  rows: EmployeeHierarchyRow[],
  usageByEmployeeId: Map<string, number>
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

    const childNodes = children.map(toNode);
    const subtreeHeadcount = 1 + childNodes.reduce((sum, child) => sum + (child.value || 1), 0);
    const selfUsage = usageByEmployeeId.get(employee.employeeId) || 0;
    const subtreeUsageTotal =
      selfUsage + childNodes.reduce((sum, child) => sum + (child.usagePct || 0) * (child.value || 1), 0);

    return {
      nodeId: employee.employeeId,
      label: employee.displayName,
      value: subtreeHeadcount,
      usagePct: subtreeUsageTotal / subtreeHeadcount,
      isEmployee: true,
      children: childNodes
    };
  };

  const root = roots.sort((a, b) => a.displayName.localeCompare(b.displayName))[0];
  return toNode(root);
}

function buildFunctionalTreeFromEmployees(rows: EmployeeHierarchyRow[]): TreeNode | null {
  if (rows.length === 0) return null;

  const byDepartment = new Map<string, EmployeeHierarchyRow[]>();
  rows.forEach((row) => {
    const current = byDepartment.get(row.department) || [];
    current.push(row);
    byDepartment.set(row.department, current);
  });

  const departmentNodes = Array.from(byDepartment.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([department, employeesInDepartment]) => ({
      nodeId: `DEPT-${department}`,
      label: `${department} (${employeesInDepartment.length})`,
      children: employeesInDepartment
        .sort((a, b) => a.displayName.localeCompare(b.displayName))
        .map((person) => ({
          nodeId: person.employeeId,
          label: `${person.displayName} · ${person.roleFamily}`,
          children: []
        }))
    }));

  return {
    nodeId: "FUNC-ROOT",
    label: "Organization Functions",
    children: departmentNodes
  };
}

function buildProductTreeFromEmployees(rows: EmployeeHierarchyRow[]): TreeNode | null {
  if (rows.length === 0) return null;

  const groups: Record<string, { label: string; departments: string[] }> = {
    platform: { label: "Platform Stream", departments: ["Platform Engineering"] },
    product: { label: "Core Product Stream", departments: ["Product Engineering"] },
    data: { label: "AI & Insights Stream", departments: ["Data & AI"] }
  };

  const streamNodes: TreeNode[] = Object.entries(groups).map(([key, config]) => {
    const members = rows.filter((row) => config.departments.includes(row.department));
    const managers = members.filter((m) => m.roleFamily === "Management" || m.roleFamily === "Leadership");
    const contributors = members.filter((m) => m.roleFamily !== "Management" && m.roleFamily !== "Leadership");

    return {
      nodeId: `STREAM-${key}`,
      label: `${config.label} (${members.length})`,
      children: [
        {
          nodeId: `STREAM-${key}-MANAGERS`,
          label: `Leadership & Managers (${managers.length})`,
          children: managers
            .sort((a, b) => a.displayName.localeCompare(b.displayName))
            .map((person) => ({
              nodeId: person.employeeId,
              label: `${person.displayName} · ${person.department}`,
              children: []
            }))
        },
        {
          nodeId: `STREAM-${key}-IC`,
          label: `Contributors (${contributors.length})`,
          children: contributors
            .sort((a, b) => a.displayName.localeCompare(b.displayName))
            .map((person) => ({
              nodeId: person.employeeId,
              label: `${person.displayName} · ${person.roleFamily}`,
              children: []
            }))
        }
      ]
    };
  });

  return {
    nodeId: "PROD-ROOT",
    label: "Product Delivery Organization",
    children: streamNodes
  };
}

function buildAgentTreeFromRows(
  agentRows: { agentId: string; name: string; category: string }[],
  usageRows: { agentId: string; employeeName: string }[]
): TreeNode | null {
  if (agentRows.length === 0) return null;

  const employeesByAgent = new Map<string, string[]>();
  usageRows.forEach((row) => {
    const current = employeesByAgent.get(row.agentId) || [];
    current.push(row.employeeName);
    employeesByAgent.set(row.agentId, current);
  });

  const byCategory = new Map<string, { agentId: string; name: string }[]>();
  agentRows.forEach((agent) => {
    const current = byCategory.get(agent.category) || [];
    current.push({ agentId: agent.agentId, name: agent.name });
    byCategory.set(agent.category, current);
  });

  const categoryNodes = Array.from(byCategory.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, agentsInCategory]) => ({
      nodeId: `AGCAT-${category}`,
      label: `${category}`,
      children: agentsInCategory
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((agent) => {
          const employees = (employeesByAgent.get(agent.agentId) || []).sort((a, b) => a.localeCompare(b));
          return {
            nodeId: agent.agentId,
            label: `${agent.name} (${employees.length})`,
            children: employees.map((employeeName, index) => ({
              nodeId: `${agent.agentId}-EMP-${index}`,
              label: employeeName,
              children: []
            }))
          };
        })
    }));

  return {
    nodeId: "AGENT-ROOT",
    label: "Agent Ecosystem",
    children: categoryNodes
  };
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

  if (db) {
    const rows = await db
      .select({
        employeeId: employeesTable.employeeId,
        displayName: employeesTable.displayName,
        managerEmployeeId: employeesTable.managerEmployeeId,
        department: employeesTable.department,
        roleFamily: employeesTable.roleFamily
      })
      .from(employeesTable)
      .where(eq(employeesTable.tenantId, "demo"));

    if (params.hierarchyId === "H-MGR") {
      const usageRows = await db
        .select({
          employeeId: employeeAgentAssociationsTable.employeeId,
          count: sql<number>`count(*)::int`
        })
        .from(employeeAgentAssociationsTable)
        .where(eq(employeeAgentAssociationsTable.tenantId, "demo"))
        .groupBy(employeeAgentAssociationsTable.employeeId);

      const usageByEmployeeId = new Map(
        usageRows.map((row) => [row.employeeId, Math.min(row.count / 3, 1)])
      );

      const root = buildManagerTreeFromEmployees(rows, usageByEmployeeId);
      if (!root) return reply.code(404).send({ message: "Manager hierarchy not found" });
      return { hierarchyId: params.hierarchyId, root };
    }

    if (params.hierarchyId === "H-FUNC") {
      const root = buildFunctionalTreeFromEmployees(rows);
      if (!root) return reply.code(404).send({ message: "Functional hierarchy not found" });
      return { hierarchyId: params.hierarchyId, root };
    }

    if (params.hierarchyId === "H-PROD") {
      const root = buildProductTreeFromEmployees(rows);
      if (!root) return reply.code(404).send({ message: "Product hierarchy not found" });
      return { hierarchyId: params.hierarchyId, root };
    }

    if (params.hierarchyId === "H-AGENT") {
      const agentRows = await db
        .select({
          agentId: agentsTable.agentId,
          name: agentsTable.name,
          category: agentsTable.category
        })
        .from(agentsTable)
        .where(eq(agentsTable.tenantId, "demo"));

      const usageRows = await db
        .select({
          agentId: employeeAgentAssociationsTable.agentId,
          employeeName: employeesTable.displayName
        })
        .from(employeeAgentAssociationsTable)
        .innerJoin(
          employeesTable,
          and(
            eq(employeesTable.tenantId, employeeAgentAssociationsTable.tenantId),
            eq(employeesTable.employeeId, employeeAgentAssociationsTable.employeeId)
          )
        )
        .where(eq(employeeAgentAssociationsTable.tenantId, "demo"));

      const root = buildAgentTreeFromRows(agentRows, usageRows);
      if (!root) return reply.code(404).send({ message: "Agent hierarchy not found" });
      return { hierarchyId: params.hierarchyId, root };
    }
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
