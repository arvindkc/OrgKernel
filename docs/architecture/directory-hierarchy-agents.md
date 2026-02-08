# Employee Directory, Multi-Hierarchy Org, and Agent Penetration

Status: Draft v0.1  
Date: 2026-02-07

## 1. Objective

Define the MVP architecture for:
1. Employee directory as the system of engagement
2. Multiple co-existing org hierarchies within one company
3. Employee-to-agent associations and agent penetration visibility

This design assumes a future workforce with both humans and AI agents.

## 2. Product Outcomes

1. Any user can quickly find people, reporting relationships, and team structure.
2. HR and leadership can switch hierarchy lenses (manager, functional, project, geography, etc.).
3. The company can see where agents are widely used and where adoption is low.

## 3. Scope

Included:
1. Employee directory profile and search
2. Multiple hierarchy definitions in same tenant/company
3. Employee-to-agent association model
4. Agent usage metrics and penetration dashboards

Excluded for MVP:
1. Agent provisioning/orchestration runtime
2. Billing/chargeback
3. Performance review implications

## 4. Domain Model

### 4.1 Directory Entities

1. `Employee`
- `employee_id` (immutable)
- `tenant_id`
- `display_name`
- `work_email`
- `job_title`
- `employment_status`
- `primary_department_id`
- `primary_location_id`
- `manager_employee_id` (for default manager hierarchy)

2. `EmployeeProfileAttribute`
- Key/value extensible profile fields (skills, languages, certifications, etc.)

### 4.2 Multi-Hierarchy Entities

1. `HierarchyDefinition`
- `hierarchy_id`
- `tenant_id`
- `name` (e.g., Manager, Functional, Product, Geography)
- `type` (manager, functional, project, geography, custom)
- `status` (draft, active, archived)
- `effective_from`, `effective_to`

2. `HierarchyNode`
- `node_id`
- `hierarchy_id`
- `node_type` (person, team, department, region, custom)
- `node_ref_id` (reference to employee/team/org unit)
- `display_name`

3. `HierarchyEdge`
- `edge_id`
- `hierarchy_id`
- `parent_node_id`
- `child_node_id`
- `relation_type` (reports_to, belongs_to, dotted_line, custom)
- `effective_from`, `effective_to`

Rules:
1. Multiple active hierarchies allowed per tenant.
2. Each employee may appear in one or more hierarchies.
3. Cycle detection required per hierarchy graph.

### 4.3 Agent Association Entities

1. `Agent`
- `agent_id`
- `tenant_id`
- `name`
- `category` (coding, writing, support, analytics, custom)
- `owner_team`
- `status` (active, paused, retired)

2. `EmployeeAgentAssociation`
- `association_id`
- `tenant_id`
- `employee_id`
- `agent_id`
- `association_type` (primary, secondary, occasional)
- `declared_by` (self, manager, admin, import)
- `effective_from`, `effective_to`

3. `AgentUsageFact` (aggregated usage telemetry)
- `tenant_id`
- `employee_id`
- `agent_id`
- `period_start`, `period_end`
- `sessions_count`
- `active_days`
- `estimated_minutes`

## 5. Penetration Metrics

Primary metrics:
1. Employee penetration rate = employees with >=1 active agent association / active employees
2. Team penetration rate = team members with >=1 associated + used agent / team size
3. Agent concentration = distribution of usage across top N agents
4. Hierarchy penetration heatmap = penetration by hierarchy node
5. Adoption trend = weekly/monthly change in penetration

Segmentation:
1. By hierarchy
2. By department/location/legal entity
3. By manager chain depth

## 6. API Requirements (MVP)

1. Directory
- `GET /v1/employees`
- `GET /v1/employees/{employeeId}`
- `GET /v1/employees?search=...`

2. Hierarchies
- `GET /v1/hierarchies`
- `POST /v1/hierarchies`
- `GET /v1/hierarchies/{hierarchyId}/nodes`
- `POST /v1/hierarchies/{hierarchyId}/edges`
- `GET /v1/hierarchies/{hierarchyId}/tree`

3. Agent associations
- `GET /v1/employees/{employeeId}/agents`
- `PUT /v1/employees/{employeeId}/agents`
- `GET /v1/agents`
- `POST /v1/agents`

4. Penetration analytics
- `GET /v1/analytics/agent-penetration?by=team|department|hierarchy`
- `GET /v1/analytics/agent-adoption-trend`

All endpoints require tenant scoping, RBAC, and audit events for writes.

## 7. UX Requirements

1. Directory experience:
- Fast search by name, title, team, location
- Employee cards with quick metadata
- Agent badges on profile (e.g., "Uses 3 agents")

2. Hierarchy explorer:
- Hierarchy selector dropdown (Manager, Functional, Project, Geography)
- Expand/collapse tree and path-to-root view
- Filters for org unit, location, and agent penetration tier

3. Agent penetration view:
- Heatmap and ranking tables
- "High penetration" and "Low penetration" slices
- Drill-down to employee list per node

## 8. Security and Privacy Requirements

1. Employee-agent associations are sensitive metadata and must be permission-scoped.
2. Role-based access for viewing usage analytics by aggregation level.
3. Row-level tenant isolation on all directory, hierarchy, and agent tables.
4. Full audit logs for association changes and hierarchy edits.

## 9. Delivery Breakdown

1. Phase 1: Directory foundation + profile search
2. Phase 2: Multi-hierarchy model + explorer
3. Phase 3: Agent association CRUD + profile badges
4. Phase 4: Penetration analytics and heatmaps

## 10. Acceptance Criteria

1. System supports at least 3 active hierarchies within one tenant.
2. Employee can be positioned in multiple hierarchies with no data conflicts.
3. Admin can associate/disassociate agents to employees with full audit trail.
4. Leadership can identify high- and low-penetration nodes from analytics dashboard.
5. APIs expose directory, hierarchy, association, and penetration views with RBAC enforcement.
