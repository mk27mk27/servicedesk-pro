# ServiceDesk Pro v2.0.1 — Corrected hotfix release

**State:** the canonical corrected application at repository root is v2.0.1. This folder contains a generated full source snapshot and its version-specific runbooks. Cloud deployment/recovery is not claimed complete until authorized operators verify it.

## Files in this version folder

- `app/` contains the complete runnable HTML/CSS/JavaScript/data source for v2.0.1, including `priority.js`, `release-config.json`, and `VERSION`.
- `guides.md` assigns implementation, review and execution duties to Kamil, Abinaya, Nisha, Ishwa and Mano.
- `hotfix-and-rollback.md` documents regressions, protected deployment, verification, rollback and closure.

Root is the canonical source; do not hand-edit the generated snapshot. Refresh both version snapshots after approved source changes:

```powershell
node scripts/sync-member-release-snapshots.js APPROVED --refresh-generated-snapshots
```

## Local corrected version

From repository root, install once with `npm.cmd ci` and `npx.cmd playwright install chromium`. Run `npm.cmd run validate:html`, `npm.cmd run validate:css`, `npm.cmd run validate:js`, `npm.cmd run validate:json`, and `npm.cmd test`. To preview this snapshot, set `$env:STATIC_ROOT = (Resolve-Path 'members/v2.0.1/app').Path`, then run `npm.cmd start` and open `http://127.0.0.1:4173`. This is a static local preview; tickets remain in the browser's localStorage.

## Release operations

Git operations and deployment are manual/reviewed. Use v2.0.1 only with the approved normal workflow, verified account/bucket/instance variables, protected environment approval, and preconfigured OIDC/SSM access. Run post-deployment browser smoke and verify manifest/checksum. If the hotfix does not verify, follow [hotfix and rollback](hotfix-and-rollback.md); never edit live EC2 files directly.
