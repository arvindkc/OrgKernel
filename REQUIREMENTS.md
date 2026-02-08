# CoreHR Requirements Document (Open Source, Modern UI)

## 1. Purpose
Build an open-source CoreHR platform focused on high-value HR operations with six primary requirements:
1. Ease of use
2. Auditability
3. Security
4. Workflows and approvals using an open-source workflow engine
5. Highly configurable employee records database
6. Open APIs for integration

## 2. Scope
### In Scope
1. Core employee records and organizational data
2. HR lifecycle transactions: hire, transfer, promotion, termination, rehire, correction
3. Configurable workflows and approvals
4. Security, compliance controls, and full auditability
5. Open APIs, webhooks, and integration primitives
6. Admin configuration for schema, forms, validations, and approval policies

### Out of Scope
1. Performance management
2. Goal tracking
3. Review cycles and calibration
4. Learning management
5. Full recruiting ATS

## 3. Product Principles
1. Admin-configurable before custom-coded
2. Every meaningful change is traceable
3. Secure by default with least privilege
4. API-first architecture with strong UI
5. Modern, low-friction user experience

## 4. Users and Roles
1. HR Admin: configures system, executes HR operations
2. Manager: submits and approves team-related changes
3. Employee: self-service on allowed fields
4. Auditor/Compliance: read-only trace and evidence access
5. IT/Admin: identity, integration, and security controls

## 5. Functional Requirements

### 5.1 Configurable Employee Records
1. Canonical employee profile with effective-dated fields
2. Configurable sections: personal, employment, job, organization, custom
3. Custom fields supported:
   - Text, number, date, boolean, enum, multi-select, lookup, attachment
4. Configurable validation:
   - Required/optional, conditional visibility/editability, pattern checks, cross-field rules
5. Field-level and section-level permissions by role
6. Effective-dating support:
   - Future-dated updates
   - Historical corrections with reason codes
   - Full record timeline
7. Configurable forms for create/update transactions
8. Document attachments linked to employee and transaction events

### 5.2 Organization and Employment Structure
1. Legal entities, business units, departments, cost centers, and locations
2. Manager hierarchy and reporting lines
3. Employment status and worker type
4. Effective-dated org changes via workflow
5. Org chart and manager views

### 5.3 Core HR Transactions
1. Hire
2. Job change (title/level/manager/location)
3. Compensation metadata change (core only)
4. Leave status change (core status only)
5. Termination
6. Rehire
7. Data correction/amendment

Each transaction must support:
1. Draft state
2. Validation
3. Workflow routing
4. Effective date
5. Audit logging
6. Notifications/events
7. API invocation

### 5.4 Workflows and Approvals (Open-Source Engine)
1. Use an open-source workflow engine (e.g., Camunda, Flowable, or Temporal OSS)
2. Workflow definitions externalized from business logic
3. No-code/low-code admin configuration for:
   - Approval chains
   - Conditional routing
   - Escalation/SLA timers
   - Delegation
4. Approver types:
   - Manager, HR, Finance, IT/Security, and dynamic role-based participants
5. Parallel and sequential approvals
6. Rework/reject/cancel paths
7. Workflow visibility:
   - Current step, pending approvers, duration, SLA status, full event history
8. Workflow state/event exposure through APIs and webhooks

### 5.5 Auditability
1. Immutable audit logs for:
   - Field value changes
   - Workflow actions
   - Sensitive record access events
   - Admin configuration changes
   - API/integration writes
2. Required audit attributes:
   - Actor identity
   - UTC timestamp
   - Source channel (UI/API/integration)
   - Before/after values when applicable
   - Correlation/request ID
   - Reason code where required
3. Searchable audit UI with export
4. Tamper-evidence strategy for log integrity
5. Retention and legal-hold support
6. Employee-level change timeline

### 5.6 Security
1. Authentication:
   - SSO via SAML/OIDC
   - Local auth optional for development only
2. Authorization:
   - RBAC baseline
   - Field-level and scoped admin permissions
3. Data protection:
   - TLS in transit
   - Encryption at rest
   - Managed secrets and key rotation
4. Access/session controls:
   - MFA compatibility
   - Session timeout controls
   - IP allowlist option
5. Monitoring hooks:
   - Failed login and anomalous access events
6. Compliance features:
   - Data subject request support
   - Retention/deletion policies
   - Data minimization controls

### 5.7 Open APIs and Integration
1. Versioned REST APIs for all core entities and transactions
2. Optional GraphQL read model
3. Webhooks for key events:
   - Employee created/updated
   - Employment status changed
   - Workflow state changed
   - Approval completed/rejected
4. API standards:
   - OpenAPI spec
   - OAuth2/OIDC auth
   - Idempotency keys for write operations
   - Pagination/filtering/sorting
   - Rate limiting
5. Bulk interfaces:
   - CSV import/export
   - Async batch APIs for large updates
6. Connector pattern for payroll, identity, ITSM, and data warehouse tools

### 5.8 Admin Configuration
1. Configure fields, forms, validations, permissions without code
2. Configure workflow templates and approval policies
3. Configure reason codes and transaction types
4. Configure notifications and subscriptions
5. Sandbox/staging for configuration testing
6. Config export/import and version tracking

### 5.9 Ease of Use and UX
1. Task-oriented information architecture:
   - Inbox, People, My Team, Configuration, Audit/Reports
2. Minimal-click flows for frequent tasks:
   - Hire, job change, approval processing
3. Consistent forms with autosave and inline validation
4. Responsive behavior for desktop and mobile web
5. Accessibility target: WCAG 2.1 AA
6. Plain-language copy and actionable error states

## 6. Non-Functional Requirements
1. Availability target: 99.9% production uptime
2. Performance targets:
   - P95 read API < 300ms for standard queries
   - P95 write API < 700ms excluding human approval wait
3. Scalability:
   - Multi-tenant capable architecture
   - Horizontally scalable API and workflow workers
4. Reliability:
   - Retry/dead-letter support for async processing
   - Defined backup and recovery objectives
5. Observability:
   - Centralized logs, metrics, traces
   - End-to-end correlation IDs

## 7. Data and Schema Requirements
1. Immutable canonical employee identifier
2. Effective-dated model for job/employment fields
3. Metadata-driven schema extension without core migrations for each custom field
4. Permission-aware query layer for sensitive fields
5. Referential integrity across org and employee entities
6. Soft-delete with retention-aware purge workflows

## 8. Reporting Requirements
1. Standard operational reports:
   - Headcount by org/location/entity
   - Joiners/leavers/movement
   - Pending approvals aging
   - Data completeness
2. Permission-aware ad hoc reporting
3. Audit exports in CSV/JSON
4. Scheduled report delivery via email/webhook/API

## 9. Open Source and Governance
1. License choice documented early (permissive or copyleft)
2. Modular extension points:
   - Workflow adapter
   - Identity adapter
   - Connector framework
3. Public contribution process:
   - CONTRIBUTING.md
   - Code of Conduct
   - Security disclosure policy
4. Release process:
   - Semantic versioning
   - API compatibility policy
   - Migration guides

## 10. MVP Definition
### Included
1. Configurable employee records with effective dating
2. Org hierarchy and core lifecycle transactions
3. Open-source workflow engine integration for top transaction types
4. RBAC + field-level permissions
5. Immutable audit logs with search/export
6. Versioned REST API + webhooks
7. Admin configuration console
8. Modern responsive UI for inbox and people operations

### Excluded
1. Performance management
2. Advanced people analytics platform features
3. Native payroll processing engine

## 11. Acceptance Criteria
1. HR admin can add a custom field and approval flow without code changes
2. Manager can submit and approve a job change end-to-end
3. Auditor can retrieve complete field-level change history for an employee
4. API client can create/update records and receive webhook callbacks
5. Security admin can enforce least-privilege field access without data leakage
6. System supports both future-dated updates and historical corrections with full trace

## 12. Delivery Plan (Planning Only)
1. Finalize requirements and core domain model
2. Select workflow engine and define integration architecture
3. Baseline security and audit architecture
4. Define API v1 and event contracts
5. Produce UX flows for top HR tasks
6. Validate MVP with design partners and iterate

## 13. Strategic Focus Update: Directory + Multi-Hierarchy + Agents
This product direction is prioritized as an execution track:
1. Employee directory as primary user surface
2. Multiple org hierarchies in the same company/tenant
3. Employee-to-agent association tracking
4. Agent penetration visibility (high vs low adoption areas)

Reference architecture document:
- `/Users/kc/OrgKernel/docs/architecture/directory-hierarchy-agents.md`
