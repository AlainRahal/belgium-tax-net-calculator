import {
  estimateBelgiumNetSalary,
  estimateExtraBenefits,
  formatSalaryReportCsv,
  formatSalaryReportJson,
  getBracketBreakdown,
} from '../src/tax.js';

const eurFormatter = new Intl.NumberFormat('en-BE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const form = document.getElementById('tax-form');
const errorBanner = document.getElementById('error-banner');
const presetButtons = Array.from(document.querySelectorAll('.preset-btn'));

const fields = {
  grossMonthly: document.getElementById('grossMonthly'),
  months: document.getElementById('months'),
  municipalTaxPct: document.getElementById('municipalTaxPct'),
  taxFreeAllowance: document.getElementById('taxFreeAllowance'),
  mealVouchersPerMonth: document.getElementById('mealVouchersPerMonth'),
  netExpenseAllowance: document.getElementById('netExpenseAllowance'),
  ecoChequesAnnual: document.getElementById('ecoChequesAnnual'),
};

const outputs = {
  grossAnnual: document.getElementById('grossAnnual'),
  employeeOnss: document.getElementById('employeeOnss'),
  taxableBase: document.getElementById('taxableBase'),
  federalTax: document.getElementById('federalTax'),
  taxCredit: document.getElementById('taxCredit'),
  netFederalTax: document.getElementById('netFederalTax'),
  municipalTax: document.getElementById('municipalTax'),
  netAnnual: document.getElementById('netAnnual'),
  netAnnualTable: document.getElementById('netAnnualTable'),
  netMonthly: document.getElementById('netMonthly'),
  annualExtraNet: document.getElementById('annualExtraNet'),
  totalEffectiveMonthly: document.getElementById('totalEffectiveMonthly'),
  totalEffectiveAnnual: document.getElementById('totalEffectiveAnnual'),
  totalEffectiveAnnualTable: document.getElementById('totalEffectiveAnnualTable'),
  effectiveTaxRatePct: document.getElementById('effectiveTaxRatePct'),
  effectiveTaxRatePctTable: document.getElementById('effectiveTaxRatePctTable'),
  barNet: document.getElementById('bar-net'),
  barOnss: document.getElementById('bar-onss'),
  barTax: document.getElementById('bar-tax'),
  legendNet: document.getElementById('legend-net'),
  legendOnss: document.getElementById('legend-onss'),
  legendTax: document.getElementById('legend-tax'),
  bracketRows: document.getElementById('bracket-rows'),
  bracketTotalSlice: document.getElementById('bracket-total-slice'),
  bracketTotalTax: document.getElementById('bracket-total-tax'),
};

function updatePresetStates() {
  const currentMonths = Number(fields.months.value);
  const currentGross = Number(fields.grossMonthly.value);

  for (const btn of presetButtons) {
    if (btn.dataset.presetMonths !== undefined) {
      btn.classList.toggle('active', Number(btn.dataset.presetMonths) === currentMonths);
    } else if (btn.dataset.presetGross !== undefined) {
      btn.classList.toggle('active', Number(btn.dataset.presetGross) === currentGross);
    }
  }
}

function updateStackedBar(result) {
  const total = result.grossAnnual;
  const totalTax = Math.max(0, result.netFederalTax + result.municipalTax);
  const onss = Math.max(0, result.employeeOnss);
  const net = Math.max(0, result.netAnnual);

  if (total <= 0) {
    outputs.barNet.setAttribute('x', '0');
    outputs.barNet.setAttribute('width', '0');
    outputs.barOnss.setAttribute('x', '0');
    outputs.barOnss.setAttribute('width', '0');
    outputs.barTax.setAttribute('x', '0');
    outputs.barTax.setAttribute('width', '0');
    outputs.legendNet.textContent = '0.0%';
    outputs.legendOnss.textContent = '0.0%';
    outputs.legendTax.textContent = '0.0%';
    return;
  }

  const netPct = (net / total) * 100;
  const onssPct = (onss / total) * 100;
  const taxPct = Math.max(0, 100 - netPct - onssPct);

  outputs.barNet.setAttribute('x', '0');
  outputs.barNet.setAttribute('width', netPct.toFixed(2));
  outputs.barOnss.setAttribute('x', netPct.toFixed(2));
  outputs.barOnss.setAttribute('width', onssPct.toFixed(2));
  outputs.barTax.setAttribute('x', (netPct + onssPct).toFixed(2));
  outputs.barTax.setAttribute('width', taxPct.toFixed(2));

  outputs.legendNet.textContent = `${netPct.toFixed(1)}%`;
  outputs.legendOnss.textContent = `${onssPct.toFixed(1)}%`;
  outputs.legendTax.textContent = `${((totalTax / total) * 100).toFixed(1)}%`;
}

function updateBracketTable(taxableBase) {
  const brackets = getBracketBreakdown(taxableBase);
  outputs.bracketRows.textContent = '';

  let totalSlice = 0;
  let totalTax = 0;

  for (const bracket of brackets) {
    totalSlice += bracket.taxableSlice;
    totalTax += bracket.taxAmount;

    const row = document.createElement('tr');

    const rangeCell = document.createElement('td');
    rangeCell.textContent = bracket.label;

    const rateCell = document.createElement('td');
    rateCell.className = 'num-col';
    const badge = document.createElement('span');
    badge.className = 'rate-badge';
    badge.textContent = `${bracket.ratePct}%`;
    rateCell.appendChild(badge);

    const sliceCell = document.createElement('td');
    sliceCell.className = 'num-col';
    sliceCell.textContent = eurFormatter.format(bracket.taxableSlice);

    const taxCell = document.createElement('td');
    taxCell.className = 'num-col';
    taxCell.textContent = eurFormatter.format(bracket.taxAmount);

    row.append(rangeCell, rateCell, sliceCell, taxCell);
    outputs.bracketRows.appendChild(row);
  }

  outputs.bracketTotalSlice.textContent = eurFormatter.format(totalSlice);
  outputs.bracketTotalTax.textContent = eurFormatter.format(totalTax);
}

function parseOptionalNumber(inputEl) {
  const raw = inputEl.value.trim();
  if (raw === '') {
    return 0;
  }
  return Number(raw);
}

function render() {
  updatePresetStates();
  try {
    const result = estimateBelgiumNetSalary({
      grossMonthly: Number(fields.grossMonthly.value),
      months: Number(fields.months.value),
      municipalTaxPct: Number(fields.municipalTaxPct.value),
      taxFreeAllowance: Number(fields.taxFreeAllowance.value),
    });

    const benefits = estimateExtraBenefits({
      mealVouchersPerMonth: parseOptionalNumber(fields.mealVouchersPerMonth),
      netExpenseAllowance: parseOptionalNumber(fields.netExpenseAllowance),
      ecoChequesAnnual: parseOptionalNumber(fields.ecoChequesAnnual),
    });

    const totalEffectiveAnnual = result.netAnnual + benefits.annualExtraNet;
    const totalEffectiveMonthly = result.netMonthly + benefits.monthlyExtraNet;

    errorBanner.textContent = '';
    errorBanner.classList.add('hidden');

    outputs.grossAnnual.textContent = eurFormatter.format(result.grossAnnual);
    outputs.employeeOnss.textContent = eurFormatter.format(result.employeeOnss);
    outputs.taxableBase.textContent = eurFormatter.format(result.taxableBase);
    outputs.federalTax.textContent = eurFormatter.format(result.federalTax);
    outputs.taxCredit.textContent = eurFormatter.format(result.taxCredit);
    outputs.netFederalTax.textContent = eurFormatter.format(result.netFederalTax);
    outputs.municipalTax.textContent = eurFormatter.format(result.municipalTax);
    outputs.netAnnual.textContent = eurFormatter.format(result.netAnnual);
    outputs.netAnnualTable.textContent = eurFormatter.format(result.netAnnual);
    outputs.netMonthly.textContent = eurFormatter.format(result.netMonthly);
    outputs.annualExtraNet.textContent = eurFormatter.format(benefits.annualExtraNet);
    outputs.totalEffectiveMonthly.textContent = eurFormatter.format(totalEffectiveMonthly);
    outputs.totalEffectiveAnnual.textContent = eurFormatter.format(totalEffectiveAnnual);
    outputs.totalEffectiveAnnualTable.textContent = eurFormatter.format(totalEffectiveAnnual);

    const rateText = `${result.effectiveTaxRatePct.toFixed(2)}%`;
    outputs.effectiveTaxRatePct.textContent = rateText;
    outputs.effectiveTaxRatePctTable.textContent = rateText;

    updateStackedBar(result);
    updateBracketTable(result.taxableBase);
  } catch (error) {
    errorBanner.textContent = error instanceof Error ? error.message : String(error);
    errorBanner.classList.remove('hidden');
  }
}

for (const btn of presetButtons) {
  btn.addEventListener('click', () => {
    if (btn.dataset.presetMonths !== undefined) {
      fields.months.value = btn.dataset.presetMonths;
    }
    if (btn.dataset.presetGross !== undefined) {
      fields.grossMonthly.value = btn.dataset.presetGross;
    }
    render();
  });
}

form.addEventListener('input', render);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});

render();


function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const exportJsonBtn = document.getElementById('export-json-btn');
const exportCsvBtn = document.getElementById('export-csv-btn');

if (exportJsonBtn) {
  exportJsonBtn.addEventListener('click', () => {
    const report = estimateBelgiumNetSalary({
      grossMonthly: Number(fields.grossMonthly.value),
      months: Number(fields.months.value),
      municipalTaxPct: Number(fields.municipalTaxPct.value),
      taxFreeAllowance: Number(fields.taxFreeAllowance.value),
    });
    downloadTextFile('belgium-salary-report.json', formatSalaryReportJson(report), 'application/json');
  });
}

if (exportCsvBtn) {
  exportCsvBtn.addEventListener('click', () => {
    const report = estimateBelgiumNetSalary({
      grossMonthly: Number(fields.grossMonthly.value),
      months: Number(fields.months.value),
      municipalTaxPct: Number(fields.municipalTaxPct.value),
      taxFreeAllowance: Number(fields.taxFreeAllowance.value),
    });
    downloadTextFile('belgium-salary-report.csv', formatSalaryReportCsv(report), 'text/csv;charset=utf-8');
  });
}
