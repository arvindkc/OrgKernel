# ADR-002: Multi-Tenant Data Partitioning Model

Status: Proposed  
Date: 2026-02-07  
Parent: KC-41

## Context
CoreHR must support multiple customers/companies while preserving strict data isolation, strong auditability, and manageable operations.

## Decision Drivers
1. Tenant isolation and blast radius
2. Operational simplicity at MVP stage
3. Performance and indexing strategy
4. Migration and maintenance overhead
5. Compliance posture

## Options
### Option A: Schema-per-tenant
Pros:
- Stronger logical isolation
- Easier tenant-level backup/restore boundaries

Cons:
- Operational complexity grows with tenant count
- Migration fan-out across many schemas

### Option B: Shared schema with tenant key
Pros:
- Simpler operations and migrations
- Better pooling and lower infrastructure overhead

Cons:
- Requires strict, universal tenant-scoping controls
- Higher risk if authorization/query filters are incorrect

## Proposed Decision
Adopt **shared schema with mandatory `tenant_id`** for MVP, with guardrails:
1. Every tenant-owned table includes `tenant_id`
2. Composite indexes include `tenant_id`
3. Data access layer enforces tenant scoping by default
4. Audit events always include `tenant_id`

## Consequences
- Faster MVP delivery and lower operational overhead
- Requires strong test coverage for tenant leakage prevention
- Leaves room for future premium isolation tiers

## Validation Plan
1. Static checks for tenant filter enforcement in query layer
2. Isolation tests across all read/write endpoints
3. Security tests for cross-tenant access attempts
