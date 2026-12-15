# v2.0.1 hotfix, release, and rollback runbook

## Hotfix procedure

1. Keep the failed v2.0.0 artifact and sanitized evidence immutable. Capture the root cause: the isolated priority calculator throws on valid values, aborting browser submission before persistence; static page requests can still return HTTP 200.
2. Abinaya disables the exercise-only config for the normal build, fixes/validates the priority calculation, and adds matrix, valid create, duplicate, filter/sort, error path, and persistence regressions.
3. Kamil reviews the form, priority/target/duplicate states and responsive behavior. Nisha confirms target/account state is safe and SSM access exists. Mano confirms telemetry and notification paths and agrees a bounded comparison workload. Ishwa assembles the reviewed release PR.
4. Run all static validators and browser projects locally/CI. Build package with v2.0.1 VERSION/config; inspect artifact contents, checksum, manifest and absence of the exercise flag.
5. Require human PR/environment approval. Deploy through GitHub Actions + preconfigured Systems Manager only; no manual live file changes.
6. Require SSM Success, HTTP page/assets checks, and browser workflow smoke that creates a fictional ticket and checks priority. Record commit, checksum, release ID, UTC time, and test result.
7. Mano repeats the same bounded approved workload and records actual browser-success %, JS exceptions, probe, HTTP P95/5xx, CPU/memory/disk, sample counts, units, and time window. Confirm alerts resolve and notification delivery works.

## Rollback triggers and procedure

Rollback if the release fails SSM verification, HTTP/browser smoke, ticket creation, or creates unexpected exceptions/regressions. A 200 response alone is not a pass.

1. Stop/hold further release promotion and notify the approver; preserve failed-release logs/manifests.
2. Read the previous known-good version, bucket, EC2 ID, and checksum from the approved inventory/release records.
3. In the approved Git Bash/Linux environment only, run:

```bash
bash scripts/rollback.sh <previous-version> <releases-bucket> <ec2-instance-id>
```

The script fetches the retained ZIP checksum, downloads it through SSM, verifies it on EC2, activates the versioned directory with an atomic Nginx symlink switch, reloads Nginx, and waits for SSM completion. It does not create IAM access or bypass authorization.

4. Run `bash scripts/smoke-test.sh <approved-website-url>` and `BASE_URL=<approved-website-url> npm run test:deployment`.
5. Confirm the restored release ID and ticket workflow, inspect alerts, record recovery time and approver, and leave the failed artifact retained for root-cause analysis.

## Incident closure

Record incident ID/severity, UTC start/recovery, affected versions, impact, exception/trace/log IDs, HTTP-vs-browser findings, separate load-test results, root cause, correction, regression tests, rollback status, preventive actions, owners, and closure approval. Use measured values only. Remove isolated exercise resources after preserving sanitized approved evidence; state bucket cleanup remains separately authorized.
