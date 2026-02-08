# ADR-003: Compensation Metadata Boundary for MVP

Status: Proposed  
Date: 2026-02-07  
Parent: KC-41

## Context
The product excludes performance management and native payroll, but CoreHR transactions still need compensation-related changes for common HR operations.

## Decision Drivers
1. Keep MVP scope focused and shippable
2. Enable practical job/comp changes used by HR teams
3. Avoid payroll-grade complexity early

## Decision
For MVP, include **compensation metadata only** in CoreHR:
- Currency
- Pay frequency
- Base pay amount
- Compensation grade/band
- Effective date and reason code

Explicitly exclude from MVP:
- Payroll calculations
- Tax logic
- Incentive plan calculations
- Merit cycle and performance-linked compensation workflows

## Consequences
- Supports operational HR changes without payroll engine complexity
- Requires integration path to external payroll systems
- Future extension can add advanced compensation modules

## Validation Plan
1. Implement compensation metadata change transaction type
2. Ensure field-level permissioning for compensation fields
3. Verify payroll integration exports include required metadata only
