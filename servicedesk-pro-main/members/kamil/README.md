# Member 1 — Kamil (UI Developer)

## Duties and files to create/review

- `index.html`: semantic home, catalogue, create-ticket form, confirmation, filters, support notes.
- `css/style.css`: shared color, typography, card, badge, form styles.
- `css/responsive.css`: phone/tablet/desktop behavior and overflow control.
- `data/categories.json`: six static categories.
- `tests/home.spec.js`, `tests/responsive.spec.js`: home/catalogue navigation and responsive workflow.

The repository currently has the canonical files above. Open/edit those paths; do not make a detached copy under `members/`. Version-specific runnable copies live under `members/v2.0.0/app` and `members/v2.0.1/app`, regenerated from the canonical root source.

## Human-operated collaboration steps

1. Clone the approved repository: `git clone <repository-url>`; enter the project and open it in VS Code. This is a manual team command, not something Copilot runs.
2. Start from the latest integrated `develop` branch, then create the agreed UI branch (for example `feature/service-catalogue`).
3. Edit the listed files in VS Code. Save, inspect the diff, and run `npm ci`, `npm run validate:html`, `npm run validate:css`, then `npm test`.
4. Ask Abinaya to review. After review, stage only reviewed UI/test files, commit a descriptive message, push the feature branch, then use GitHub’s New Pull Request page with base `develop`.
5. Address CI/review findings, update docs if behavior changed, and wait for approval/merge by the repository owner.

## v2 UI acceptance

Show urgency selection; calculated priority and illustrative response target; duplicate ticket error; priority/status filter and sort; status lifecycle; no horizontal overflow at 375×667, 768×1024, 1440×900. Response targets are not an enforced SLA. Review focus order and contrast manually as well as running Playwright.
