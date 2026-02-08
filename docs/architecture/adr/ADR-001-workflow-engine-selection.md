# ADR-001: Workflow Engine Selection

Status: Proposed  
Date: 2026-02-07  
Parent: KC-41

## Context
CoreHR requires configurable approvals, conditional routing, SLA/escalation, and auditable workflow state history. We need an open-source engine that supports long-running human workflows and strong operational visibility.

Candidates:
- Camunda 8 (self-managed OSS components)
- Flowable OSS
- Temporal OSS

## Decision Drivers
1. Human-task workflow UX support
2. Model readability for HR/admin stakeholders
3. Operational complexity in self-hosted mode
4. Reliability for long-running approvals
5. Integration fit with transaction and audit model

## Options
### Option A: Camunda
Pros:
- Strong BPMN tooling and visibility
- Mature human workflow patterns

Cons:
- Higher platform complexity
- Licensing/product boundary questions across components

### Option B: Flowable
Pros:
- BPMN-first and admin-friendly modeling
- OSS distribution is straightforward
- Good fit for approval-heavy business processes

Cons:
- Smaller ecosystem than Camunda

### Option C: Temporal
Pros:
- Excellent reliability for long-running orchestrations
- Strong developer ergonomics for code-driven flows

Cons:
- Less approachable for non-developer workflow owners
- Not naturally BPMN/diagram-first

## Proposed Decision
Adopt **Flowable OSS** for MVP due to strongest fit for configurable HR approvals with lower operational overhead than Camunda and better non-developer workflow readability than Temporal.

## Consequences
1. Use BPMN process definitions as workflow source of truth
2. Build transaction-to-workflow binding layer in `corehr-transaction-service`
3. Keep an abstraction boundary so migration remains possible post-MVP

## Validation Plan
1. Run one end-to-end approval POC: hire + manager/HR approvals
2. Verify SLA timers, delegation, and rejection/rework paths
3. Benchmark operational visibility and incident handling workflow

