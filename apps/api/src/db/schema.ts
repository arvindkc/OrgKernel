import {
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from "drizzle-orm/pg-core";

export const employees = pgTable(
  "employees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: text("tenant_id").notNull(),
    employeeId: varchar("employee_id", { length: 50 }).notNull(),
    displayName: text("display_name").notNull(),
    workEmail: text("work_email").notNull(),
    jobTitle: text("job_title").notNull(),
    roleFamily: text("role_family").notNull(),
    managerEmployeeId: varchar("manager_employee_id", { length: 50 }),
    orgLevel: integer("org_level").notNull(),
    department: text("department").notNull(),
    location: text("location").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => ({
    employeeUnique: uniqueIndex("employees_tenant_employee_id_uidx").on(table.tenantId, table.employeeId)
  })
);

export const hierarchyDefinitions = pgTable("hierarchy_definitions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  hierarchyId: varchar("hierarchy_id", { length: 50 }).notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

export const hierarchyNodes = pgTable("hierarchy_nodes", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  hierarchyId: varchar("hierarchy_id", { length: 50 }).notNull(),
  nodeId: varchar("node_id", { length: 50 }).notNull(),
  label: text("label").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const hierarchyEdges = pgTable("hierarchy_edges", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  hierarchyId: varchar("hierarchy_id", { length: 50 }).notNull(),
  parentNodeId: varchar("parent_node_id", { length: 50 }).notNull(),
  childNodeId: varchar("child_node_id", { length: 50 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const agents = pgTable("agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  agentId: varchar("agent_id", { length: 50 }).notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const employeeAgentAssociations = pgTable("employee_agent_associations", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  employeeId: varchar("employee_id", { length: 50 }).notNull(),
  agentId: varchar("agent_id", { length: 50 }).notNull(),
  associationType: text("association_type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const agentUsageFacts = pgTable("agent_usage_facts", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  employeeId: varchar("employee_id", { length: 50 }).notNull(),
  agentId: varchar("agent_id", { length: 50 }).notNull(),
  period: text("period").notNull(),
  sessionsCount: integer("sessions_count").notNull(),
  activeDays: integer("active_days").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull(),
  penetrationRate: numeric("penetration_rate", { precision: 5, scale: 4 }).notNull()
});

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: text("tenant_id").notNull(),
  action: text("action").notNull(),
  objectType: text("object_type").notNull(),
  objectId: text("object_id").notNull(),
  actor: text("actor").notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull()
});
