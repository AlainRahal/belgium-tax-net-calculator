# belgium-tax-net-calculator

**100% Offline, Zero-Dependency Belgian Gross-to-Net Salary & Tax Estimator** — By **[Alain Rahal](https://alainrahal.github.io/)**

> **Educational Legal Disclaimer:** This is an open-source, educational estimator using simplified Belgian federal/municipal rules. It is **not** formal tax, accounting, or legal advice. Always verify official calculations with your payroll secretariat or SPF Finances.

---

## Architecture

```mermaid
flowchart LR
  UI["ui/ (Strict CSP Offline Web App)"] --> Core["src/tax.js (Pure ESM Engine)"]
  CLI["src/cli.js (JSON CLI)"] --> Core
  Tests["test/tax.test.js (node:test 13/13)"] --> Core
```

## Measured Behavior

| Check | Result |
|---|---|
| Automated unit test suite (`node --test`) | **13 / 13 passing** (6 suites) |
| External runtime dependencies | **0** (Node.js standard library only) |
| Offline UI security | Strict CSP (`connect-src 'none'`), zero inline styles |
| Architecture & assumptions | [DECISIONS.md](DECISIONS.md) |

## Features
- **Employee ONSS (`13.07%`) & Progressive Brackets:** Configurable `25%`, `40%`, `45%`, and `50%` federal brackets with per-bracket taxable slice & tax euro breakdown (`getBracketBreakdown`).
- **Municipal Surcharge & Tax-Free Allowance:** Computes net federal tax after allowance credit plus municipal tax surcharge.
- **Optional Non-Taxable Benefits Panel:** Estimates Meal Vouchers, Net Expense Allowance, and Eco-cheques into Total Effective Monthly/Annual take-home.
- **Visual SVG Stacked Bar & Presets:** Instant `12` / `13.92 Months (BE Standard)` and `€3,000` / `€4,000` / `€5,500` presets.

## Quick Start

```bash
npm test
node src/cli.js --gross 4000 --months 13.92 --municipal 7
```

To launch the offline dashboard, open `ui/index.html` via any local static server (e.g. `npx serve .` or `python -m http.server`).

## Roadmap & Changelog
- See [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md).
- Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
