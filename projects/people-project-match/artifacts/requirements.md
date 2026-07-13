# NEURAL SYNC — Operator–Project Alignment Platform
**Requirements Document**
**ID:** 3f7a9e2c-841d-4b8f-b0c6-5d2e1f9a8c7b
**Spec Version:** v1
**Date:** 2026-06-26

---

## 1. Problem Statement

Organizations lose competitive advantage and experience increased attrition when developers are allocated to projects based solely on skill availability, ignoring behavioral compatibility, motivational alignment, work-style fit, and career intent. Manual or skill-only allocation produces bench risk, burnout, team mismatch, and rejected assignments.

There is currently no system that:
- Models developers and projects as multi-dimensional profiles,
- Generates **explainable** compatibility scores across behavioral and technical dimensions,
- Continuously re-optimizes allocations as project states change, or
- Predicts emerging risks (bench exposure, burnout) before they materialize.

**NEURAL SYNC** closes this gap by providing an AI-driven, explainable, continuously re-optimizing developer–project alignment platform.

---

## 2. Scope

### In Scope

1. **Developer Profile Management** — structured ingestion and storage of skills, experience, work style, motivation vector, timezone, availability hours, career goals, and project history.
2. **Project Profile Management** — structured ingestion and storage of required skills, team structure, workload intensity, innovation level, timezone overlap requirements, duration, and growth opportunities.
3. **Multi-Dimensional Matching Engine** — composite `MATCH_SCORE` computed across five dimensions: skill similarity, work-style similarity, motivation alignment, timezone fit, and growth-path fit.
4. **Admin-Configurable Weights** — dimension weights exposed via admin panel UI; changing weights must immediately affect subsequent match scores.
5. **Claude API: Profile Enrichment** — converting raw CV text, Git activity logs, and Slack message exports into structured `DeveloperProfile` JSON with behavioral trait extraction.
6. **Claude API: Match Explanation Generation** — per-match structured output: `match_score`, natural-language explanation, risks, and growth potential.
7. **Bench Risk Prediction** — per-developer risk score derived from project end dates and allocation schedule, refreshed on data changes.
8. **Burnout Detection** — flagging developers when over-allocation exceeds availability or when motivation alignment falls below configurable threshold.
9. **Reallocation Suggestion Engine** — internal-mobility recommendations and skill-bridge project suggestions triggered by risk threshold breaches.
10. **Developer Dashboard** — ranked project recommendations with match scores, explanations, and growth path suggestions.
11. **Manager Dashboard** — team composition health, risk alerts (bench + burnout), allocation recommendations.
12. **Admin Dashboard** — weight tuning, system overrides, data pipeline monitoring.
13. **ETL Data Pipeline** — batch ingestion connectors for HR system exports, Git logs, Jira/task-tracker exports, and Slack exports.
14. **Vector Storage** — developer and project profile embeddings for similarity scoring.
15. **Relational Storage** — structured profile, allocation, and risk data.
16. **GDPR-Compliant Data Handling** — encryption at rest, consent tracking, and PII deletion workflow (fulfillment within 72 hours).
17. **REST API** — authenticated endpoints for profile CRUD, match scoring, risk queries, and recommendation retrieval.

### Out of Scope

- Payroll, compensation management, or salary benchmarking
- Legal contract generation or HR legal compliance beyond GDPR data-handling
- Performance review or continuous performance management workflows
- External talent marketplace, recruitment, or candidate sourcing
- Automated contract termination, extension, or offer-letter generation
- Real-time streaming integrations with Slack or Jira (batch/export ingestion only in Phase 1)
- Mobile native applications (iOS / Android)
- Phase 2+ features not listed in the MVP scope

---

## 3. Non-Goals

- **Not a replacement for human judgment.** The platform surfaces recommendations; final allocation decisions remain with authorized humans.
- **Not a system of record for employment, payroll, or legal HR obligations.**
- **Not fully automated zero-touch allocation** — human override capability is always present.
- **Not a short-term efficiency optimizer** — developer career alignment is a first-class objective alongside project delivery.
- **Not a guarantee of placement** — the system recommends, it does not mandate.

---

## 4. Constraints

| # | Constraint |
|---|-----------|
| C-01 | Match request latency < 500ms at p95 under production load |
| C-02 | Must scale to ≥ 10,000 active developer profiles without latency SLA degradation |
| C-03 | All AI decisions must carry a human-readable explanation; opaque outputs are unacceptable |
| C-04 | Skill-only matching (omitting behavioral, motivation, work-style dimensions) is explicitly prohibited and constitutes a system failure |
| C-05 | GDPR compliance mandatory: encryption at rest, documented lawful basis, PII deletion fulfilled within 72 hours |
| C-06 | Developer recommendation rejection rate must remain below 50% in user acceptance testing |
| C-07 | Static allocation without re-optimization is not an acceptable end state |
| C-08 | Claude API is the designated AI layer; no alternative LLM without an explicit product decision |
| C-09 | All API endpoints must be authenticated; unauthenticated access to developer PII is not permitted |

---

## 5. Acceptance Criteria

All criteria are observable and mechanically testable.

| ID | Criterion |
|----|-----------|
| AC-01 | `POST /developers` returns HTTP 201 with a valid `DeveloperProfile` JSON (all required fields present); `GET /developers/{id}` returns HTTP 200 with the same record. |
| AC-02 | `POST /projects` returns HTTP 201 with a valid `ProjectProfile` JSON (all required fields present); `GET /projects/{id}` returns HTTP 200 with the same record. |
| AC-03 | `POST /matches/{developer_id}/{project_id}` returns HTTP 200 with a `match_score` ∈ [0.0, 1.0] composed of five sub-scores, and p95 latency ≤ 500ms under 1,000 concurrent users. |
| AC-04 | Updating a dimension weight in admin panel and re-running the same developer–project pair produces a measurably different `match_score`, verified by automated regression test. |
| AC-05 | Claude explanation endpoint returns structured JSON with `match_score` (float), `explanation` (string ≥ 50 characters), `risks` (non-empty array), and `growth_potential` (string) for every valid match. |
| AC-06 | Profile enrichment endpoint accepts plain-text CV or Git log and returns a `DeveloperProfile` JSON with `work_style` and `motivation_vector` populated, achieving ≥ 80% field extraction accuracy on curated test fixtures. |
| AC-07 | `GET /developers/{id}/bench-risk` returns `risk_score` ∈ [0.0, 1.0]; when project end date is set to ≤ 2 weeks out, returned `risk_score` is ≥ 0.7. |
| AC-08 | Burnout detection sets `burnout_risk_score` ≥ 0.7 when allocated hours exceed `availability_hours`, OR when best-match motivation score < 0.3. Both trigger conditions are covered by unit tests. |
| AC-09 | Developer dashboard renders ≥ 5 ranked recommended projects with visible match score and explanation for any developer with a fully populated profile. |
| AC-10 | Manager dashboard displays team composition health summary and raises ≥ 1 visible risk alert when any team member has `bench_risk_score` ≥ 0.7 or `burnout_risk_score` ≥ 0.7. |
| AC-11 | Automated load test of 1,000 concurrent match requests completes with ≥ 99% HTTP 200 responses and p95 latency ≤ 500ms. |
| AC-12 | GDPR deletion request results in complete removal of all PII from relational and vector storage; subsequent `GET /developers/{id}` returns HTTP 404 and vector-DB absence is confirmed by automated test. |
| AC-13 | UAT with ≥ 20 developer–project pairs yields recommendation rejection rate < 50%, measured via explicit accept/reject feedback UI. |

---

## 6. Risks

| ID | Risk | Severity |
|----|------|----------|
| RISK-01 | **Cold-start accuracy** — sparse behavioral history on new profiles yields low-confidence embeddings and degraded match quality until sufficient signal accumulates. | High |
| RISK-02 | **Ingestion data quality** — Git, Slack, and Jira exports may be incomplete or privacy-redacted, degrading behavioral trait extraction accuracy. | High |
| RISK-03 | **Claude API dependency** — outages or rate-limiting directly breach the 500ms SLA and can halt enrichment jobs. | High |
| RISK-04 | **GDPR / consent for Slack ingestion** — extracting behavioral signals from Slack messages requires documented lawful basis and explicit user consent; missing consent constitutes a GDPR violation. | Critical |
| RISK-05 | **Adoption and trust** — unconvincing or opaque explanations push developer rejection rates above 50%, triggering the defined failure condition. | High |
| RISK-06 | **Weight configuration bias** — admin-configurable weights could encode discriminatory patterns; governance controls and change audit logs are necessary. | Medium |
| RISK-07 | **Vector DB cost and latency at scale** — high-dimensional embeddings for 10k+ profiles may exceed query latency or cost budgets; early benchmarking required. | Medium |
| RISK-08 | **Scope creep into HR system of record** — stakeholders may pressure the platform to make authoritative headcount decisions, creating unintended legal liability. | Medium |

---

## 7. Open Questions

| ID | Question | Impact if Unresolved |
|----|----------|---------------------|
| OQ-01 | Which specific HR systems (Workday, SAP SuccessFactors, BambooHR, etc.) must Phase 1 ETL ingest from, and is the integration via API or file export? | Blocks ETL design |
| OQ-02 | Is Slack message ingestion required in Phase 1 MVP, or deferred? (Adds consent/data-handling complexity.) | Affects MVP scope and timeline |
| OQ-03 | What is the authoritative system of record for project allocation — this platform or the existing HR/PM system — and how are conflicts resolved? | Affects data ownership and sync architecture |
| OQ-04 | Which GDPR jurisdictions and data-residency regions must be supported at launch (EU, UK, Switzerland, others)? | Affects infrastructure and legal review |
| OQ-05 | Who holds the admin weight-configurator role and is there an approval workflow for weight changes? | Affects access control design and risk mitigation for RISK-06 |
| OQ-06 | How is developer recommendation rejection measured — explicit thumbs-down action, implicit signal (ignored for N days), or both? | Affects AC-13 test design and UAT instrumentation |
| OQ-07 | What is the required re-optimization cadence — real-time event-driven, hourly batch, or nightly batch — and does this differ between bench risk and match score updates? | Affects backend architecture and SLA commitments |

---

## 8. MVP Phase 1 Summary

Phase 1 delivers the foundational platform components:

1. **Profile ingestion** (developer + project) via REST API
2. **Basic matching engine** with five-dimensional scoring and configurable weights
3. **Claude explanation layer** for match rationale, enrichment, and risk surfacing
4. **Simple dashboard** with developer, manager, and admin views

Phase 1 explicitly excludes real-time streaming integrations, mobile apps, and any features listed under Out of Scope.

---

## 9. Failure Conditions (from Product Brief)

The system is considered **failed** if any of the following are true at delivery:

- Matches are skill-only (no behavioral/motivational layer)
- Match decisions lack human-readable explanations
- Allocation is static with no re-optimization capability
- Developer recommendation rejection rate exceeds 50% in UAT
