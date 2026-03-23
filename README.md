# Sonar Guardian

AI-powered SonarQube analysis and auto-fixer for VS Code, powered by GitHub Copilot.
Fix bugs, code smells, vulnerabilities and hotspots **before** your CI/CD pipeline runs.

## Why Sonar Guardian?

Most teams only discover SonarQube issues when the quality gate fails in the pipeline.
Sonar Guardian brings that analysis directly into VS Code during development —
catching and fixing issues before they ever reach CI/CD.

## Features

- 🐛 Detects **Bugs** — null pointers, resource leaks, empty catch blocks
- 🔧 Detects **Code Smells** — complexity, duplication, magic numbers
- 🔒 Detects **Vulnerabilities** — SQL injection, XSS, hardcoded secrets
- 🔥 Detects **Security Hotspots** — CORS, cookies, path manipulation
- ✅ Auto-fixes small, safe issues instantly
- 📋 Queues large structural changes for manual review
- 📝 Logs everything to `changelog.log` in your project root
- 💬 Chat with `@sonar` in Copilot Chat panel
- 📊 Quality Gate score report

## Requirements

- GitHub Copilot extension installed and active
- GitHub Copilot Chat extension installed and active
- Signed into GitHub with an active Copilot subscription

## Usage

### Commands (`Ctrl+Shift+P`)

| Command | Description |
|---|---|
| `Sonar: Scan Workspace for Issues` | Scan all files for issues |
| `Sonar: Apply Queued Fixes` | Apply large queued changes one by one |
| `Sonar: Show Quality Gate Report` | See quality gate score and pending issues |

### Copilot Chat (`Ctrl+Alt+I`)

| Command | Description |
|---|---|
| `@sonar /scan` | Trigger a full workspace scan |
| `@sonar /fix` | Apply queued fixes |
| `@sonar /report` | See quality gate score |
| `@sonar /explain empty-catch` | Explain any Sonar rule |
| `@sonar is my auth.js clean?` | Ask free-form questions |

## How It Works

1. Run `@sonar /scan` or `Sonar: Scan Workspace`
2. Choose whether to auto-apply small safe fixes
3. Auto-fixed lines get a comment block showing what was changed and why
4. Large/complex issues are queued for your review
5. Run `Sonar: Apply Queued Fixes` to handle them one by one
6. Run `@sonar /report` to see your quality gate score

## Auto-Fix Comments

When a fix is auto-applied, Sonar Guardian inserts a comment block above the line:
```
// ─────────────────────────────────────────────────
// Sonar Guardian Auto-Fix
// Category : CodeSmell
// Rule     : magic-number
// Severity : MAJOR
// Issue    : Magic number used instead of named constant
// Fix      : Extract to named constant
// Fixed on : 2026-03-24T10:45:02.000Z
// ─────────────────────────────────────────────────
const MAX_RETRIES = 3;
```

## Changelog Output
```
[2026-03-24T10:45:00] [SCAN STARTED]
[2026-03-24T10:45:02] [BLOCKER]  src/auth.php:42  | Bug | null-pointer → AUTO-FIXED
[2026-03-24T10:45:02] [CRITICAL] src/login.php:18 | Vulnerability | sql-injection → QUEUED
[2026-03-24T10:45:02] [MAJOR]    src/utils.js:55  | CodeSmell | magic-number → AUTO-FIXED
[2026-03-24T10:46:00] Quality Gate Score: 2/3 issues resolved (67%)
```

## Supported Languages

TypeScript, JavaScript, Python, PHP, Java, C#, Go, Ruby, C/C++, HTML, JSX, TSX

## License

MIT