#!/usr/bin/env node
import { estimateBelgiumNetSalary, DEFAULT_TAX_FREE_ALLOWANCE } from './tax.js';

function parseArgs(argv) {
  const options = {
    grossMonthly: 3500,
    months: 12,
    municipalTaxPct: 7,
    taxFreeAllowance: DEFAULT_TAX_FREE_ALLOWANCE,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      return { help: true };
    }
    if (arg.startsWith('--gross=')) {
      options.grossMonthly = Number(arg.slice('--gross='.length));
    } else if (arg === '--gross' && i + 1 < argv.length) {
      options.grossMonthly = Number(argv[++i]);
    } else if (arg.startsWith('--months=')) {
      options.months = Number(arg.slice('--months='.length));
    } else if (arg === '--months' && i + 1 < argv.length) {
      options.months = Number(argv[++i]);
    } else if (arg.startsWith('--municipal=')) {
      options.municipalTaxPct = Number(arg.slice('--municipal='.length));
    } else if (arg === '--municipal' && i + 1 < argv.length) {
      options.municipalTaxPct = Number(argv[++i]);
    } else if (arg.startsWith('--allowance=')) {
      options.taxFreeAllowance = Number(arg.slice('--allowance='.length));
    } else if (arg === '--allowance' && i + 1 < argv.length) {
      options.taxFreeAllowance = Number(argv[++i]);
    } else {
      throw new RangeError(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

try {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.help) {
    console.log(
      [
        'Usage: node src/cli.js [options]',
        '',
        'Options:',
        '  --gross <amount>       Gross monthly salary in EUR (default: 3500)',
        '  --months <count>       Paid months per year (default: 12)',
        '  --municipal <pct>      Municipal tax surcharge % (default: 7)',
        `  --allowance <amount>   Annual tax-free allowance in EUR (default: ${DEFAULT_TAX_FREE_ALLOWANCE})`,
        '  -h, --help             Show this help message',
      ].join('\n')
    );
    process.exit(0);
  }

  const result = estimateBelgiumNetSalary(parsed);
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(JSON.stringify({ error: error.message }));
  process.exit(1);
}
