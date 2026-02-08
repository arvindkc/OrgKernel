# React App Architecture: Directory + Multi-Hierarchy + Agents

Status: Draft v0.1  
Date: 2026-02-07  
Track: KC-65

## 1. Architecture Decision Summary

1. Frontend: React + TypeScript SPA
2. Backend: Node.js + TypeScript API service
3. Database: PostgreSQL (single source of truth)
4. Data access: **Use an ORM (Drizzle)** plus raw SQL for advanced hierarchy queries

## 2. Why This Split

1. Clear frontend/backend ownership and deployability
2. React gives fast, modern UX iteration for directory and hierarchy explorer views
3. Backend isolates business logic, authorization, and audit controls
4. PostgreSQL handles relational integrity and recursive hierarchy queries well

## 3. ORM Decision

Decision: **Use Drizzle ORM**.

Rationale:
1. Type-safe schema and query layer reduces backend bugs
2. Migration workflow is cleaner than hand-managed SQL only
3. We still keep raw SQL where needed:
- recursive CTEs for hierarchy traversal
- analytics aggregation for penetration metrics

Alternative (no ORM) was rejected for MVP due to slower delivery and higher maintenance risk.

## 4. Proposed Tech Stack

### Frontend
1. React 18 + TypeScript
2. Vite (build/dev)
3. TanStack Router
4. TanStack Query
5. Tailwind CSS + component primitives
6. Recharts (or similar) for penetration views

### Backend
1. Node.js + TypeScript
2. Fastify
3. Drizzle ORM + drizzle-kit migrations
4. Zod for request/response validation
5. PostgreSQL driver (`pg`)
6. OpenAPI generation for API contracts

### Platform
1. PostgreSQL 16
2. Redis (optional) for caching/search acceleration
3. Object storage for optional profile assets

## 5. System Boundaries

### Frontend Responsibilities
1. Directory search/list/profile UX
2. Hierarchy explorer with hierarchy selector
3. Agent association management UI
4. Penetration dashboards and drilldowns

### Backend Responsibilities
1. Business rules and authorization checks
2. Tenant scoping and row-level filters
3. Audit event emission for all writes
4. Hierarchy graph validation (cycle detection)
5. Analytics aggregation endpoints

## 6. Backend Modules

1. `auth`: identity mapping, roles, permission checks
2. `directory`: employee profiles, profile attributes, search
3. `hierarchies`: definitions, nodes, edges, traversal APIs
4. `agents`: agent catalog + employee-agent associations
5. `analytics`: penetration computations and trend snapshots
6. `audit`: append-only audit event pipeline

## 7. PostgreSQL Schema (Core Tables)

1. `employees`
2. `employee_profile_attributes`
3. `hierarchy_definitions`
4. `hierarchy_nodes`
5. `hierarchy_edges`
6. `agents`
7. `employee_agent_associations`
8. `agent_usage_facts`
9. `audit_events`

All tenant-owned tables include:
1. `tenant_id`
2. `created_at`, `updated_at`
3. appropriate unique constraints scoped by `tenant_id`

## 8. API Shape (v1)

1. `GET /v1/employees?search=&hierarchyId=`
2. `GET /v1/employees/:employeeId`
3. `GET /v1/hierarchies`
4. `POST /v1/hierarchies`
5. `GET /v1/hierarchies/:hierarchyId/tree`
6. `PUT /v1/employees/:employeeId/agents`
7. `GET /v1/analytics/agent-penetration?by=hierarchy|department|manager`
8. `GET /v1/analytics/agent-adoption-trend`

## 9. Frontend App Structure

1. `/directory`
- search, filters, list, quick profile panel

2. `/people/:employeeId`
- employee profile + associated agents + hierarchy placements

3. `/hierarchies`
- hierarchy selector + graph/tree explorer

4. `/analytics/agents`
- penetration heatmaps, ranking tables, trend charts

## 10. Security and Audit Requirements

1. RBAC enforced in backend middleware + service layer
2. Tenant isolation enforced in all queries
3. Write operations generate `audit_events`
4. Sensitive fields masked by role in API responses

## 11. Delivery Order

1. Scaffold backend + Drizzle + Postgres migrations
2. Implement directory module and employee search endpoints
3. Implement multi-hierarchy graph module with cycle checks
4. Implement agent association APIs
5. Build React directory and hierarchy explorer
6. Add penetration analytics backend + frontend dashboards

## 12. Acceptance Criteria

1. React app and backend deploy independently
2. Backend fully backed by PostgreSQL via Drizzle migrations
3. Hierarchy traversal works for multiple hierarchies per tenant
4. Agent association and penetration APIs functional
5. Audit logs emitted for all mutation endpoints
