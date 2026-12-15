# Change Request CR-001 — Automated priority and service tracking

**Requested release:** v2.0.0 enhancement; current corrected implementation: v2.0.1.  
**Scope:** browser-local fictional tickets only. No server, database, shared helpdesk, or enforced SLA is introduced.

## Requirements and implementation

- Priority is calculated from validated impact and urgency using `js/priority.js`:

| Impact | High urgency | Medium urgency | Low urgency |
|---|---|---|---|
| High | P1 | P2 | P3 |
| Medium | P2 | P3 | P4 |
| Low | P3 | P4 | P4 |

- Response target display: P1 1 hour, P2 4 hours, P3 8 hours, P4 24 hours. Display is simulated, not an SLA.
- Tickets can be filtered by priority/status and sorted by priority/status/date.
- A same-browser duplicate with the same uppercase employee ID, category, and normalized subject is blocked while status is Open or In Progress. Normalization trims, collapses whitespace, and case-folds. Resolved/Closed tickets do not block resubmission. There is no bypass.
- Validation errors remain accessible; ticket success/failure remains browser-local and optional telemetry failure cannot break the app.

## Acceptance coverage

`tests/priority.spec.js` covers deterministic matrix/target mapping, ticket display/storage, duplicate rejection, priority filter, and sorting. Existing validation, ticket, lifecycle, persistence, responsive, deployment and telemetry tests cover integrated behavior. Run all validation scripts plus `npm test` before review.

## Controlled failure and recovery

The isolated v2.0.0 exercise sets `exerciseDefect: priority-calculation` in an exercise-only release config. A valid submission then throws during priority calculation, is caught visibly, stores no ticket, and emits failure/exception spans if an authorized collector is configured. This config is not in the normal release config and the exercise artifact is never deployed by the normal pipeline. See [release exercise steps](release-exercises.md).

The corrected v2.0.1 code leaves the defect flag empty, calculates all matrix combinations, adds regression tests, and is promoted through reviewed PR/normal release gates. If needed, rollback to a retained known-good artifact through approved SSM, verify artifact checksum and deployed browser workflow, then close with actual evidence.
