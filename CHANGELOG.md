# Changelog

All notable changes to `belgium-tax-net-calculator` are documented in this file.

## [1.1.0] - 2026-12-19
### Added
- `TAX_YEAR_PRESETS` (`2025` and `2026` educational indexed federal brackets)
- `compareSalaryOffers(offerA, offerB)` returning side-by-side net annual/monthly deltas and winning offer indicator
- Unit tests covering tax-year presets and offer comparison (`15/15` passing across 7 suites)

## [1.0.0] - 2026-12-19
### Added
- Core zero-dependency Belgian gross-to-net calculation engine (`src/tax.js`):
  - `calculateEmployeeOnss()` (13.07% employee social contribution)
  - `calculateProgressiveTax()` (configurable 25%, 40%, 45%, 50% brackets)
  - `getBracketBreakdown()` (per-bracket taxable slice & tax euro breakdown)
  - `estimateExtraBenefits()` (meal vouchers, net expense allowance, eco-cheques)
  - `estimateBelgiumNetSalary()` with strict `RangeError` input validation
- JSON CLI (`src/cli.js`) supporting `--gross`, `--months`, `--municipal`, `--allowance`, and `--help`
- Automated `node:test` suite (`13/13` passing across 6 suites)
- Offline dark/emerald Web UI (`ui/index.html`, `ui/styles.css`, `ui/app.js`) with strict CSP (`connect-src 'none'`), zero inline styles, preset buttons (`12` / `13.92` months), SVG stacked Net/ONSS/Tax bar, progressive bracket table, and optional benefits panel
- Repository hygiene: MIT `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `DECISIONS.md` (educational disclaimer), and GitHub Actions CI (`.github/workflows/ci.yml`)
