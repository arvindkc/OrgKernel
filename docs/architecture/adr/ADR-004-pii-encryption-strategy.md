# ADR-004: PII Encryption Strategy

Status: Proposed  
Date: 2026-02-07  
Parent: KC-41

## Context
CoreHR stores sensitive personal data and must support strong security and audit requirements while preserving query usability.

## Decision Drivers
1. Protect sensitive data at rest and in transit
2. Minimize developer foot-guns
3. Keep search/reporting practical where possible
4. Meet compliance expectations for PII handling

## Decision
Adopt a tiered data protection strategy:
1. **Transport security**: TLS for all service and client communication
2. **Storage encryption**: database and object storage encryption at rest
3. **Field-level application encryption** for high-sensitivity fields (e.g., national IDs, bank account fields where present)
4. **Tokenization/masking** for UI/API exposure based on role
5. **Key management** via centralized KMS with rotation policy

Data classes:
- Class A (high sensitivity): field-level encryption + strict access controls
- Class B (moderate sensitivity): at-rest encryption + masking where needed
- Class C (low sensitivity): standard at-rest encryption

## Consequences
- Stronger data protection posture
- Additional complexity in key management and encrypted-field indexing
- Requires explicit classification of custom fields

## Validation Plan
1. Data classification matrix defined for standard fields
2. Encryption and decryption paths covered by integration tests
3. Access logs verify read access to Class A fields is auditable
