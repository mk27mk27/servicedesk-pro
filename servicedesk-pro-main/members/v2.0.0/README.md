# ServiceDesk Pro v2.0.0 — CR-001 isolated incident exercise

**State:** this release intentionally fails valid ticket submission and must never be treated as a normal release. Use only in an explicitly approved isolated environment. No live incident or AWS deployment is claimed.

## Files in this version folder

- `app/` contains the complete runnable static app source: HTML, CSS, all JavaScript modules, category JSON, release config, and `VERSION`.
- `guides.md` gives duties/steps for each of the five members.
- `exercise-and-recovery.md` covers approval, failure evidence, and rollback decisions.
- Root files are canonical; refresh generated snapshots using the command below rather than hand-editing the copy.

The exercise config enables `priority-calculation` failure. The regular v2.0.1 config at project root remains unchanged. Never upload this exercise artifact to the normal release bucket or deploy it through the ordinary release workflow.

## Generate and preview locally (approval required)

From the repository root, only after the exercise owner confirms approval and isolation:

```powershell
node scripts/sync-member-release-snapshots.js APPROVED --refresh-generated-snapshots
$env:STATIC_ROOT = (Resolve-Path 'members/v2.0.0/app').Path
npm.cmd start
```

Open `http://127.0.0.1:4173`, confirm v2.0.0 is displayed, submit a valid fictional ticket, and capture the expected visible failure. This only serves local static files; the generator does not upload/deploy or access AWS.

Run the isolated browser assertion only against a separately approved isolated HTTPS URL:

```powershell
$env:BASE_URL = 'https://<approved-isolated-exercise-host>'
$env:SERVICEDESK_INCIDENT_EXERCISE = 'APPROVED'
npm.cmd run test:incident-exercise
```

Git branch/PR operations are manual team actions described in `../team-workflow.html`.
