# Member 1 — Kamil, UI

Own the v1.0.0 home page, six-category service catalogue, accessible form presentation and responsive layouts. Keep ticket content fictional and coordinate HTML IDs/category IDs with Abinaya.

## 1. Clone and branch

```bash
git clone https://github.com/mk27mk27/servicedesk-pro.git
cd servicedesk-pro
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/service-catalogue
```

For an existing feature branch, switch to it and pull it with `--ff-only` rather than creating it again.

## 2. Implement and validate

Own `index.html`, `css/style.css`, `css/responsive.css`, and `data/categories.json`. Confirm semantic navigation, keyboard focus, readable labels/errors, six supported categories, and desktop/tablet/mobile layouts. Keep the canonical app at the repository root.

```bash
cd testing
npm ci
npx playwright install chromium
npm run validate:html
npm run validate:css
npm run validate:js
npm run validate:json
npm test
cd ..
```

There are three consolidated specs in `testing/tests/`. Coordinate selectors/DOM contracts before changing them and run the complete suite after UI changes.

## 3. Review, commit, push

```bash
git status --short
git diff --check
git diff -- index.html css/style.css css/responsive.css data/categories.json
git add index.html css/style.css css/responsive.css data/categories.json
git diff --cached --check
git diff --cached
git commit -m "feat: improve service catalogue and responsive UI"
git push -u origin feature/service-catalogue
```

Stage only files you changed and reviewed. Never use `git add .` or commit generated reports, dependencies, secrets, or AWS files.

## 4. Pull request and handoff

Open `feature/service-catalogue` → `develop`, describe the UI change and checks, request an independent reviewer, address feedback on the same branch, rerun tests, commit and push. After merge, tell Abinaya which selectors/category IDs are part of the shared contract.
