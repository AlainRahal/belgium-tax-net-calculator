# Contributing

Thank you for your interest in contributing to `belgium-tax-net-calculator`.

## Guidelines

1. **Zero external dependencies.** Keep `package.json` free of runtime and dev
   dependencies. Use standard Node.js ES modules (`node >= 20`) and built-in `node:test`.
2. **Strict input validation.** Any new public function in `src/tax.js` should throw
   `RangeError` on invalid, negative, or non-finite inputs.
3. **Preserve offline UI constraints.** Do not add inline styles, inline scripts, or
   external network requests in `ui/`. Keep the strict CSP intact.
4. **Add tests.** Update `test/tax.test.js` for every behavioral change and run
   `node --test` before submitting a pull request.

## Local Workflow

```bash
node --test
node src/cli.js --gross 3500 --months 12 --municipal 7
```

## Pull Requests

- Keep pull requests focused on a single change.
- Update `DECISIONS.md` if you change default tax-year thresholds or modeling assumptions.
- Ensure CI passes (`node --test`).
