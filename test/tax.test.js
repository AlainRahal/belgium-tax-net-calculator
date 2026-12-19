import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEmployeeOnss,
  calculateProgressiveTax,
  compareSalaryOffers,
  estimateBelgiumNetSalary,
  estimateExtraBenefits,
  formatSalaryReportCsv,
  formatSalaryReportJson,
  getBracketBreakdown,
  TAX_YEAR_PRESETS,
} from '../src/tax.js';

describe('calculateEmployeeOnss', () => {
  it('calculates 13.07% employee social contribution', () => {
    assert.equal(calculateEmployeeOnss(0), 0);
    assert.equal(calculateEmployeeOnss(42000), 5489.4);
    assert.equal(calculateEmployeeOnss(60000), 7842);
  });
});

describe('calculateProgressiveTax', () => {
  it('applies default progressive brackets (25%, 40%, 45%, 50%)', () => {
    assert.equal(calculateProgressiveTax(0), 0);
    // 16320 * 0.25 = 4080
    assert.equal(calculateProgressiveTax(16320), 4080);
    // 4080 + (28800 - 16320) * 0.40 = 4080 + 4992 = 9072
    assert.equal(calculateProgressiveTax(28800), 9072);
    // 9072 + (49840 - 28800) * 0.45 = 9072 + 9468 = 18540
    assert.equal(calculateProgressiveTax(49840), 18540);
    // 18540 + (60000 - 49840) * 0.50 = 18540 + 5080 = 23620
    assert.equal(calculateProgressiveTax(60000), 23620);
  });

  it('supports custom configurable bracket thresholds', () => {
    const customBrackets = [
      { upTo: 10000, rate: 0.20 },
      { upTo: Infinity, rate: 0.50 },
    ];
    assert.equal(calculateProgressiveTax(15000, customBrackets), 4500);
  });
});

describe('estimateBelgiumNetSalary', () => {
  it('returns the full consistent net salary breakdown', () => {
    const result = estimateBelgiumNetSalary({
      grossMonthly: 3500,
      months: 12,
      municipalTaxPct: 7,
      taxFreeAllowance: 10910,
    });

    assert.equal(result.grossAnnual, 42000);
    assert.equal(result.employeeOnss, 5489.4);
    assert.equal(result.taxableBase, 36510.6);
    assert.equal(result.federalTax, 12541.77);
    assert.equal(result.taxCredit, 2727.5);
    assert.equal(result.netFederalTax, 9814.27);
    assert.equal(result.municipalTax, 687);
    assert.equal(result.netAnnual, 26009.33);
    assert.equal(result.netMonthly, 2167.44);
    assert.equal(result.effectiveTaxRatePct, 38.07);
  });

  it('handles zero gross salary cleanly', () => {
    const result = estimateBelgiumNetSalary({ grossMonthly: 0 });
    assert.equal(result.grossAnnual, 0);
    assert.equal(result.employeeOnss, 0);
    assert.equal(result.taxableBase, 0);
    assert.equal(result.netAnnual, 0);
    assert.equal(result.effectiveTaxRatePct, 0);
  });
});

describe('input validation', () => {
  it('throws RangeError for invalid or negative inputs', () => {
    assert.throws(() => calculateEmployeeOnss(-100), RangeError);
    assert.throws(() => calculateEmployeeOnss(Number.NaN), RangeError);
    assert.throws(() => calculateProgressiveTax(-1), RangeError);
    assert.throws(() => calculateProgressiveTax(1000, []), RangeError);
    assert.throws(
      () => estimateBelgiumNetSalary({ grossMonthly: -500 }),
      RangeError
    );
    assert.throws(
      () => estimateBelgiumNetSalary({ grossMonthly: 3000, months: 0 }),
      RangeError
    );
    assert.throws(
      () => estimateBelgiumNetSalary({ grossMonthly: 3000, municipalTaxPct: 120 }),
      RangeError
    );
  });
});

describe('getBracketBreakdown', () => {
  it('returns all four Belgian progressive brackets with exact slices and taxes', () => {
    const breakdown = getBracketBreakdown(60000);
    assert.equal(breakdown.length, 4);
    assert.deepEqual(breakdown, [
      { label: '€0 – €16,320', ratePct: 25, taxableSlice: 16320, taxAmount: 4080 },
      { label: '€16,320 – €28,800', ratePct: 40, taxableSlice: 12480, taxAmount: 4992 },
      { label: '€28,800 – €49,840', ratePct: 45, taxableSlice: 21040, taxAmount: 9468 },
      { label: '€49,840+', ratePct: 50, taxableSlice: 10160, taxAmount: 5080 },
    ]);
  });

  it('returns zero slices for zero income and keeps all brackets', () => {
    const breakdown = getBracketBreakdown(0);
    assert.equal(breakdown.length, 4);
    assert.equal(breakdown.every((b) => b.taxableSlice === 0 && b.taxAmount === 0), true);
  });

  it('supports partial income across lower brackets only', () => {
    const breakdown = getBracketBreakdown(20000);
    assert.equal(breakdown[0].taxableSlice, 16320);
    assert.equal(breakdown[0].taxAmount, 4080);
    assert.equal(breakdown[1].taxableSlice, 3680);
    assert.equal(breakdown[1].taxAmount, 1472);
    assert.equal(breakdown[2].taxableSlice, 0);
    assert.equal(breakdown[3].taxableSlice, 0);
  });

  it('throws RangeError for negative or invalid taxable income', () => {
    assert.throws(() => getBracketBreakdown(-1), RangeError);
    assert.throws(() => getBracketBreakdown(Number.NaN), RangeError);
  });
});

describe('estimateExtraBenefits', () => {
  it('defaults to zero when called without arguments', () => {
    assert.deepEqual(estimateExtraBenefits(), {
      monthlyExtraNet: 0,
      annualExtraNet: 0,
    });
  });

  it('calculates annual and monthly extra net estimates', () => {
    const benefits = estimateExtraBenefits({
      mealVouchersPerMonth: 160,
      netExpenseAllowance: 150,
      ecoChequesAnnual: 250,
    });
    assert.equal(benefits.annualExtraNet, 3970);
    assert.equal(benefits.monthlyExtraNet, 330.83);
  });

  it('throws RangeError for negative benefit values', () => {
    assert.throws(() => estimateExtraBenefits({ mealVouchersPerMonth: -10 }), RangeError);
    assert.throws(() => estimateExtraBenefits({ netExpenseAllowance: -5 }), RangeError);
    assert.throws(() => estimateExtraBenefits({ ecoChequesAnnual: -250 }), RangeError);
  });
});


describe('TAX_YEAR_PRESETS and compareSalaryOffers', () => {
  it('exposes 2025 and 2026 presets with ascending brackets', () => {
    assert.equal(TAX_YEAR_PRESETS[2025].taxFreeAllowance, 10910);
    assert.equal(TAX_YEAR_PRESETS[2026].taxFreeAllowance, 11180);
    assert.equal(TAX_YEAR_PRESETS[2026].brackets.length, 4);
  });

  it('compares two offers and reports exact net deltas', () => {
    const cmp = compareSalaryOffers(
      { grossMonthly: 3500, months: 13.92, municipalTaxPct: 7 },
      { grossMonthly: 4200, months: 13.92, municipalTaxPct: 7 },
    );
    assert.equal(cmp.betterOffer, 'B');
    assert.ok(cmp.deltaNetAnnual > 0);
    assert.ok(cmp.deltaNetMonthly > 0);

    const tie = compareSalaryOffers(
      { grossMonthly: 4000, months: 12 },
      { grossMonthly: 4000, months: 12 },
    );
    assert.equal(tie.betterOffer, 'tie');
    assert.equal(tie.deltaNetAnnual, 0);
  });
});


describe('formatSalaryReportJson and formatSalaryReportCsv', () => {
  it('exports salary report deterministically as JSON and RFC 4180 CSV', () => {
    const report = estimateBelgiumNetSalary({ grossMonthly: 4000, months: 12 });
    const json = JSON.parse(formatSalaryReportJson(report));
    assert.equal(json.grossAnnual, 48000);

    const csv = formatSalaryReportCsv(report);
    assert.match(csv, /^"metric","value"\n/);
    assert.match(csv, /"grossAnnual","48000"/);
  });
});
