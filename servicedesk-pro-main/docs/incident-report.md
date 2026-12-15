# Incident Report — Template (No incident claimed)

Fill only after an approved isolated exercise or real authorized incident. Do not invent telemetry or measurements. Store sanitized evidence only; no employee/ticket PII or secrets.

| Field | Record |
|---|---|
| Incident ID / severity | Pending actual exercise |
| Exercise approval / isolated environment | Pending actual approval; include approver and host label, not secrets |
| Start / detection / recovery time (UTC) | Pending measurement |
| Affected releases / commit SHA / artifact checksum | Expected exercise v2.0.0; record actual identifiers |
| Functional impact | Valid browser ticket submissions fail before persistence; verify actual scope |
| HTTP availability / status / P95 | Record actual probe and request values, units, count, window |
| Browser valid attempts / successes / failures / success % | Exclude expected validation rejections; derive from verified events |
| JavaScript exceptions / trace IDs | Record sanitized event/trace identifiers |
| EC2 CPU / memory / disk / network | Record actual measurements separately from browser defect |
| Load workload / sample count / duration / approver | Record actual bounded test or state not run |
| Alerts / notification firing and resolution | Record actual alert state and delivery evidence |
| Root cause | Expected exercise fault: priority calculation exception; confirm against trace/source |
| Corrective change / regression tests | v2.0.1 correction and observed test results |
| Rollback artifact / checksum / SSM result | Record actual command and verification, or not needed |
| Recovery verification / time | HTTP plus browser ticket workflow; HTTP 200 alone is insufficient |
| Preventive actions / owners | Assign and track actual actions |
| Closure approval | Pending authorized owner |
