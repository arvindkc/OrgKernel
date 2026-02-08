# KC-41: CoreHR Domain Model and Bounded Contexts

Status: Draft v0.1  
Issue: KC-41  
Last updated: 2026-02-07

## 1. Scope and Decisions

This document defines the canonical CoreHR domain model and service boundaries for MVP.

Included:
- Employee records
- Organization structure
- Employment and lifecycle transactions
- Workflow orchestration integration points
- Configuration metadata (fields/forms/validation)
- Audit metadata anchors

Explicitly excluded:
- Performance management (goals, reviews, calibration)
- Learning and recruiting modules

## 2. Bounded Contexts

1. Identity & Access Context
- Users, roles, role grants, permission policies
- Field-level and action-level authorization model
- SSO identity linkage (OIDC/SAML subject mapping)

2. People Core Context
- Canonical worker profile and identifiers
- Personal and employment attributes
- Effective-dated job and organizational assignments

3. Organization Context
- Legal entities, business units, departments, cost centers, locations
- Manager hierarchy and reporting relationships

4. Lifecycle Transactions Context
- Transaction aggregate for hire, change, termination, rehire, correction
- Draft -> validate -> submitted -> approved/rejected/canceled state progression
- Effective date semantics and reason codes

5. Workflow Orchestration Context
- Workflow definition bindings by transaction type
- Runtime instance tracking and task states
- SLA, escalation, delegation metadata

6. Configuration Context
- Custom field schema definitions
- Form layouts, validation rules, conditional logic
- Configuration versioning and publish state

7. Audit & Compliance Context
- Immutable change events and access events
- Correlation IDs, actor metadata, before/after payloads
- Retention and legal hold metadata

8. Integration Context
- Public API resource contracts
- Webhook subscriptions and delivery logs
- Import/export job tracking

## 3. Context Ownership (Service Boundary Proposal)

1. `corehr-people-service`
- Owns People Core read/write model and effective-dated attributes

2. `corehr-org-service`
- Owns organization entities and hierarchy constraints

3. `corehr-transaction-service`
- Owns lifecycle transaction aggregate and validation orchestration

4. `corehr-config-service`
- Owns metadata-driven schema, form, and rule definitions

5. `corehr-access-service`
- Owns authorization policy and role grants

6. `corehr-audit-service`
- Owns append-only audit store and search projections

7. `corehr-integration-service`
- Owns webhook delivery and batch import/export pipelines

Workflow engine runs as a separate component and is integrated via transaction and task events.

## 4. Canonical Entity Model

### 4.1 People Core
- `Employee`
  - `employee_id` (immutable business identifier)
  - `person_id` (internal UUID)
  - `status` (active, leave, terminated, etc.)
  - `worker_type`
  - `hire_date`, `termination_date` (nullable)

- `EmployeeSnapshot` (effective-dated)
  - `employee_id`
  - `valid_from`, `valid_to`
  - job, org, manager, location, compensation metadata references
  - source transaction metadata

- `EmployeeCustomValue`
  - `employee_id`
  - `field_key`
  - typed value columns / JSON value
  - effective-dated columns

### 4.2 Organization
- `LegalEntity`
- `BusinessUnit`
- `Department`
- `CostCenter`
- `Location`
- `OrgAssignment`
  - `employee_id`
  - references org nodes
  - `manager_employee_id`
  - effective-dated columns

### 4.3 Lifecycle Transactions
- `HrTransaction`
  - `transaction_id`
  - `transaction_type`
  - `employee_id` (nullable for pre-hire until candidate conversion)
  - `effective_date`
  - `state`
  - `reason_code`
  - `requested_by`, `submitted_at`

- `HrTransactionChangeSet`
  - normalized before/after changes for each field touched

- `ApprovalDecision`
  - actor, step key, decision, comment, decision timestamp

### 4.4 Configuration
- `FieldDefinition`
- `FormDefinition`
- `ValidationRule`
- `WorkflowBinding`
- `ConfigVersion`

### 4.5 Audit
- `AuditEvent` (append-only)
  - actor, action, object type/id, before/after, source, correlation_id, timestamp

## 5. ERD (Logical)

```mermaid
erDiagram
    Employee ||--o{ EmployeeSnapshot : has
    Employee ||--o{ EmployeeCustomValue : has
    Employee ||--o{ HrTransaction : subject_of
    Employee ||--o{ OrgAssignment : assigned_to

    HrTransaction ||--o{ HrTransactionChangeSet : contains
    HrTransaction ||--o{ ApprovalDecision : produces
    HrTransaction }o--|| WorkflowBinding : uses

    FieldDefinition ||--o{ EmployeeCustomValue : constrains
    FormDefinition ||--o{ ValidationRule : includes
    ConfigVersion ||--o{ FieldDefinition : versions
    ConfigVersion ||--o{ FormDefinition : versions

    LegalEntity ||--o{ OrgAssignment : scoped_by
    BusinessUnit ||--o{ OrgAssignment : scoped_by
    Department ||--o{ OrgAssignment : scoped_by
    CostCenter ||--o{ OrgAssignment : scoped_by
    Location ||--o{ OrgAssignment : scoped_by

    Employee ||--o{ AuditEvent : actor_or_subject
    HrTransaction ||--o{ AuditEvent : traced_by
```

## 6. Effective-Dating Strategy

1. Use bi-temporal-friendly structure for key employment attributes:
- Business validity (`valid_from`, `valid_to`)
- System audit timestamp via append-only audit events

2. No in-place overwrite for effective-dated attributes:
- New row/version inserted for each approved change
- Prior row closed by setting `valid_to`

3. Transaction-driven updates:
- Every effective-dated change must point to a source `transaction_id`
- Historical correction creates a correction transaction, never silent patching

4. Query semantics:
- `as_of_date` support for point-in-time views
- default read returns current effective record

5. Conflict handling:
- overlapping effective ranges rejected at validation time
- manager/org assignment must be valid on effective date

## 7. Integration and Event Contracts (Boundary Level)

Publish domain events:
- `employee.created`
- `employee.updated`
- `employee.status.changed`
- `transaction.submitted`
- `transaction.approved`
- `transaction.rejected`
- `workflow.step.completed`

All events include:
- `event_id`, `event_type`, `occurred_at_utc`
- `correlation_id`
- actor metadata
- schema version

## 8. Open Questions

1. Workflow engine choice finalization (Camunda vs Flowable vs Temporal)
2. Multi-tenant partitioning model (schema-per-tenant vs row-level tenant key)
3. Compensation metadata boundaries for MVP (exact fields in/out)
4. PII encryption strategy per field class in primary store

## 9. Acceptance Criteria Mapping (KC-41)

1. ERD and service boundaries approved
- Covered in sections 2, 3, and 5

2. Effective-dated entity strategy documented
- Covered in section 6

3. Out-of-scope modules explicitly excluded
- Covered in section 1
