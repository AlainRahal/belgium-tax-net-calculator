# Design Decisions & Assumptions

## Legal Disclaimer

This repository is an **educational estimator only**. It does **not** constitute formal
Belgian tax, payroll, accounting, or legal advice. Always verify actual net pay and tax
obligations with your employer's social secretariat, a certified tax advisor, or the
official Belgian Federal Public Service Finance (FPS Finance / SPF Finances / FOD
Financiën).

## Tax-Year Assumptions (Default Parameters)

The default constants in `src/tax.js` provide a transparent baseline for learning and
scenario comparison:

- **Employee ONSS contribution:** `13.07%` of gross annual salary.
- **Tax-free allowance (`taxFreeAllowance`):** `10,910 EUR` per year (configurable).
- **Municipal surcharge (`municipalTaxPct`):** `7%` of net federal tax (configurable,
  `0–100%`).
- **Progressive federal brackets (`DEFAULT_BRACKETS`):**
  - `0 – 16,320 EUR`: `25%`
  - `16,320 – 28,800 EUR`: `40%`
  - `28,800 – 49,840 EUR`: `45%`
  - Above `49,840 EUR`: `50%`

All thresholds are configurable by passing a custom `brackets` array to
`calculateProgressiveTax` or `estimateBelgiumNetSalary`.

## Calculation Order

1. `grossAnnual = grossMonthly * months`
2. `employeeOnss = round2(grossAnnual * 0.1307)`
3. `taxableBase = max(0, grossAnnual - employeeOnss)`
4. `federalTax = calculateProgressiveTax(taxableBase, brackets)`
5. `taxCredit = calculateProgressiveTax(min(taxFreeAllowance, taxableBase), brackets)`
6. `netFederalTax = max(0, federalTax - taxCredit)`
7. `municipalTax = round2(netFederalTax * (municipalTaxPct / 100))`
8. `netAnnual = max(0, taxableBase - netFederalTax - municipalTax)`
9. `netMonthly = round2(netAnnual / months)`
10. `effectiveTaxRatePct = grossAnnual === 0 ? 0 : round2(((grossAnnual - netAnnual) / grossAnnual) * 100)`

## What Is Intentionally Omitted

To keep the formula readable and self-contained, this model omits:

- Work bonus (werkbonus / bonus à l'emploi) reductions on ONSS and withholding tax.
- Special social security contribution (bijzondere bijdrage voor de sociale zekerheid).
- Statutory lump-sum or itemized professional expenses.
- Marital quotient, dependent children allowances, disability credits, and meal vouchers.
- Regional tax nuances and benefit-in-kind (ATN/VAA) adjustments.

## Zero-Dependency Architecture

The core library (`src/tax.js`) runs unchanged in both Node.js (`>= 20`) and modern
browsers via native ES modules. This avoids build steps, supply-chain dependencies, and
network calls in the offline dashboard (`ui/`).
