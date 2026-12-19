/**
 * Educational Belgian Net Salary & Tax Estimator.
 *
 * Pure ES module with zero external dependencies.
 * Note: This module provides an illustrative, educational estimate only and
 * does not constitute formal Belgian tax, payroll, or legal advice.
 */

export const EMPLOYEE_ONSS_RATE = 0.1307;

export const DEFAULT_TAX_FREE_ALLOWANCE = 10910;

export const DEFAULT_BRACKETS = Object.freeze([
  Object.freeze({ upTo: 16320, rate: 0.25 }),
  Object.freeze({ upTo: 28800, rate: 0.40 }),
  Object.freeze({ upTo: 49840, rate: 0.45 }),
  Object.freeze({ upTo: Infinity, rate: 0.50 }),
]);

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function assertNonNegativeFinite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number.`);
  }
}

function assertPositiveFinite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number.`);
  }
}

function validateBrackets(brackets) {
  if (!Array.isArray(brackets) || brackets.length === 0) {
    throw new RangeError('brackets must be a non-empty array.');
  }

  let previousLimit = 0;
  for (let i = 0; i < brackets.length; i += 1) {
    const bracket = brackets[i];
    if (!bracket || typeof bracket !== 'object') {
      throw new RangeError(`brackets[${i}] must be an object with upTo and rate.`);
    }
    const { upTo, rate } = bracket;
    const isValidLimit =
      typeof upTo === 'number' &&
      !Number.isNaN(upTo) &&
      upTo > previousLimit &&
      (Number.isFinite(upTo) || upTo === Infinity);
    if (!isValidLimit) {
      throw new RangeError(
        `brackets[${i}].upTo must be strictly greater than ${previousLimit}.`
      );
    }
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate < 0 || rate > 1) {
      throw new RangeError(`brackets[${i}].rate must be a finite number between 0 and 1.`);
    }
    previousLimit = upTo;
  }
}

/**
 * Calculates the employee ONSS social security contribution (13.07% of gross annual).
 *
 * @param {number} grossAnnual - Gross annual salary in EUR.
 * @returns {number} Employee ONSS contribution in EUR, rounded to 2 decimals.
 */
export function calculateEmployeeOnss(grossAnnual) {
  assertNonNegativeFinite(grossAnnual, 'grossAnnual');
  return round2(grossAnnual * EMPLOYEE_ONSS_RATE);
}

/**
 * Calculates progressive income tax using configurable marginal brackets.
 *
 * @param {number} taxableIncome - Annual taxable income in EUR.
 * @param {Array<{upTo: number, rate: number}>} [brackets=DEFAULT_BRACKETS] - Ascending brackets.
 * @returns {number} Gross progressive tax in EUR, rounded to 2 decimals.
 */
export function calculateProgressiveTax(taxableIncome, brackets = DEFAULT_BRACKETS) {
  assertNonNegativeFinite(taxableIncome, 'taxableIncome');
  validateBrackets(brackets);

  let remaining = taxableIncome;
  let lowerBound = 0;
  let totalTax = 0;

  for (const { upTo, rate } of brackets) {
    if (remaining <= 0) {
      break;
    }
    const bandWidth = upTo === Infinity ? remaining : upTo - lowerBound;
    const taxableInBand = Math.min(remaining, bandWidth);
    totalTax += taxableInBand * rate;
    remaining -= taxableInBand;
    lowerBound = upTo;
  }

  return round2(totalTax);
}

/**
 * Formats a bracket boundary integer/number for human-readable labels.
 *
 * @param {number} value
 * @returns {string}
 */
function formatBracketLimit(value) {
  return `€${Math.round(value).toLocaleString('en-US')}`;
}

/**
 * Returns a per-bracket progressive tax breakdown for a given taxable income.
 *
 * @param {number} taxableIncome - Annual taxable income in EUR.
 * @param {Array<{upTo: number, rate: number}>} [brackets=DEFAULT_BRACKETS] - Ascending brackets.
 * @returns {Array<{label: string, ratePct: number, taxableSlice: number, taxAmount: number}>}
 */
export function getBracketBreakdown(taxableIncome, brackets = DEFAULT_BRACKETS) {
  assertNonNegativeFinite(taxableIncome, 'taxableIncome');
  validateBrackets(brackets);

  let remaining = taxableIncome;
  let lowerBound = 0;

  return brackets.map(({ upTo, rate }) => {
    const label =
      upTo === Infinity
        ? `${formatBracketLimit(lowerBound)}+`
        : `${formatBracketLimit(lowerBound)} – ${formatBracketLimit(upTo)}`;
    const bandWidth = upTo === Infinity ? remaining : upTo - lowerBound;
    const taxableSlice = remaining > 0 ? Math.min(remaining, bandWidth) : 0;
    const taxAmount = taxableSlice * rate;

    remaining = Math.max(0, remaining - taxableSlice);
    lowerBound = upTo;

    return {
      label,
      ratePct: round2(rate * 100),
      taxableSlice: round2(taxableSlice),
      taxAmount: round2(taxAmount),
    };
  });
}

/**
 * Estimates optional non-taxable Belgian extra benefits (generic educational estimates).
 *
 * @param {object} [options]
 * @param {number} [options.mealVouchersPerMonth=0] - Monthly employer meal voucher value in EUR.
 * @param {number} [options.netExpenseAllowance=0] - Monthly net expense allowance in EUR.
 * @param {number} [options.ecoChequesAnnual=0] - Annual eco-cheques value in EUR.
 * @returns {{monthlyExtraNet: number, annualExtraNet: number}}
 */
export function estimateExtraBenefits({
  mealVouchersPerMonth = 0,
  netExpenseAllowance = 0,
  ecoChequesAnnual = 0,
} = {}) {
  assertNonNegativeFinite(mealVouchersPerMonth, 'mealVouchersPerMonth');
  assertNonNegativeFinite(netExpenseAllowance, 'netExpenseAllowance');
  assertNonNegativeFinite(ecoChequesAnnual, 'ecoChequesAnnual');

  const annualExtraNet = round2(
    (mealVouchersPerMonth + netExpenseAllowance) * 12 + ecoChequesAnnual
  );
  const monthlyExtraNet = round2(annualExtraNet / 12);

  return {
    monthlyExtraNet,
    annualExtraNet,
  };
}

/**
 * Estimates annual and monthly Belgian net salary breakdown.
 *
 * @param {object} options
 * @param {number} options.grossMonthly - Gross monthly salary in EUR.
 * @param {number} [options.months=12] - Number of paid months per year (e.g. 12 or 13.92).
 * @param {number} [options.municipalTaxPct=7] - Municipal surcharge percentage (0–100).
 * @param {number} [options.taxFreeAllowance=10910] - Annual tax-free allowance in EUR.
 * @param {Array<{upTo: number, rate: number}>} [options.brackets=DEFAULT_BRACKETS] - Progressive brackets.
 * @returns {{
 *   grossAnnual: number,
 *   employeeOnss: number,
 *   taxableBase: number,
 *   federalTax: number,
 *   taxCredit: number,
 *   netFederalTax: number,
 *   municipalTax: number,
 *   netAnnual: number,
 *   netMonthly: number,
 *   effectiveTaxRatePct: number
 * }}
 */
export function estimateBelgiumNetSalary({
  grossMonthly,
  months = 12,
  municipalTaxPct = 7,
  taxFreeAllowance = DEFAULT_TAX_FREE_ALLOWANCE,
  brackets = DEFAULT_BRACKETS,
} = {}) {
  assertNonNegativeFinite(grossMonthly, 'grossMonthly');
  assertPositiveFinite(months, 'months');
  assertNonNegativeFinite(municipalTaxPct, 'municipalTaxPct');
  if (municipalTaxPct > 100) {
    throw new RangeError('municipalTaxPct must be between 0 and 100.');
  }
  assertNonNegativeFinite(taxFreeAllowance, 'taxFreeAllowance');
  validateBrackets(brackets);

  const grossAnnual = round2(grossMonthly * months);
  const employeeOnss = calculateEmployeeOnss(grossAnnual);
  const taxableBase = round2(Math.max(0, grossAnnual - employeeOnss));
  const federalTax = calculateProgressiveTax(taxableBase, brackets);
  const taxCredit = calculateProgressiveTax(
    Math.min(taxFreeAllowance, taxableBase),
    brackets
  );
  const netFederalTax = round2(Math.max(0, federalTax - taxCredit));
  const municipalTax = round2(netFederalTax * (municipalTaxPct / 100));
  const netAnnual = round2(Math.max(0, taxableBase - netFederalTax - municipalTax));
  const netMonthly = round2(netAnnual / months);
  const effectiveTaxRatePct =
    grossAnnual === 0 ? 0 : round2(((grossAnnual - netAnnual) / grossAnnual) * 100);

  return {
    grossAnnual,
    employeeOnss,
    taxableBase,
    federalTax,
    taxCredit,
    netFederalTax,
    municipalTax,
    netAnnual,
    netMonthly,
    effectiveTaxRatePct,
  };
}


/**
 * Educational indexed tax-year presets (Belgian federal bracket reference values).
 */
export const TAX_YEAR_PRESETS = Object.freeze({
  2025: Object.freeze({
    year: 2025,
    taxFreeAllowance: 10910,
    brackets: DEFAULT_BRACKETS,
  }),
  2026: Object.freeze({
    year: 2026,
    taxFreeAllowance: 11180,
    brackets: Object.freeze([
      { upTo: 16710, rate: 0.25 },
      { upTo: 29500, rate: 0.4 },
      { upTo: 51050, rate: 0.45 },
      { upTo: Infinity, rate: 0.5 },
    ]),
  }),
});

/**
 * Compares two Belgian gross-to-net salary offers side by side.
 *
 * @param {object} offerA
 * @param {object} offerB
 * @returns {{ offerA: object, offerB: object, deltaNetAnnual: number, deltaNetMonthly: number, betterOffer: 'A' | 'B' | 'tie' }}
 */
export function compareSalaryOffers(offerA, offerB) {
  const resA = estimateBelgiumNetSalary(offerA);
  const resB = estimateBelgiumNetSalary(offerB);
  const deltaNetAnnual = round2(resB.netAnnual - resA.netAnnual);
  const deltaNetMonthly = round2(resB.netMonthly - resA.netMonthly);
  const betterOffer = deltaNetAnnual > 0 ? 'B' : deltaNetAnnual < 0 ? 'A' : 'tie';

  return {
    offerA: resA,
    offerB: resB,
    deltaNetAnnual,
    deltaNetMonthly,
    betterOffer,
  };
}


/**
 * Formats an estimateBelgiumNetSalary() result as deterministic JSON.
 * @param {object} report
 * @returns {string}
 */
export function formatSalaryReportJson(report) {
  if (!report || typeof report !== 'object') {
    throw new TypeError('Valid salary report object is required');
  }
  return JSON.stringify(report, null, 2);
}

/**
 * Formats an estimateBelgiumNetSalary() result as RFC 4180 CSV (metric,value_eur_or_pct).
 * @param {object} report
 * @returns {string}
 */
export function formatSalaryReportCsv(report) {
  if (!report || typeof report !== 'object') {
    throw new TypeError('Valid salary report object is required');
  }
  const rows = [
    ['metric', 'value'],
    ...Object.entries(report).map(([key, value]) => [key, String(value ?? '')]),
  ];
  return rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
}
