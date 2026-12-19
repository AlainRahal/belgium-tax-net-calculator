# Security Policy

## Scope

`belgium-tax-net-calculator` is a zero-dependency, offline library, CLI, and static web
dashboard. It performs local arithmetic only, stores no data, and makes no network
requests (`connect-src 'none'`).

## Reporting a Vulnerability

If you discover a security issue (for example, a Content Security Policy bypass in `ui/`
or unexpected behavior in CLI argument parsing), please report it privately through
GitHub Security Advisories on this repository before opening a public issue.

Please include:
- A brief description of the issue and potential impact.
- Steps to reproduce or a minimal proof of concept.
- Your Node.js version (if applicable).

## Supported Versions

Only the latest release on the default branch receives security fixes.
