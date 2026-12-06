# Phase 10: Repo Hygiene

## Objective

Establish branch protection rules, update README with new deployment information, configure GitHub organization settings, and create security documentation.

---

## 1. Branch Protection Rules

### 1.1 Main Branch Protection

**Location**: GitHub Settings → Branches → Branch protection rules

**Rule name**: `main`

**Configuration**:

```
✓ Require a pull request before merging
  ✓ Require approvals: 2
  ✓ Dismiss stale pull request approvals when new commits are pushed
  ✓ Require approval from code owners
  
✓ Require status checks to pass before merging
  ✓ Require branches to be up to date before merging
  
  Required status checks:
  - lint-typecheck (CI pipeline)
  - unit-tests (CI pipeline)
  - build (CI pipeline)
  - e2e (CI pipeline)

✓ Restrict who can push to matching branches
  ✓ Allow only specified actors to push to matching branches
    - Actors: Maintainers, bot accounts (if any)

✓ Require the latest review approval for new commits
✓ Require signed commits
✓ Include administrators
✓ Restrict who can dismiss pull request reviews
```

**Purpose**:
- Enforce 2-reviewer approval (quality gate)
- Require all CI checks pass (lint, typecheck, tests, build)
- Prevent force-pushes to main
- Require signed commits (security)

### 1.2 Dev Branch Protection (Optional)

**Rule name**: `dev`

**Configuration** (lighter than main):

```
✓ Require a pull request before merging
  ✓ Require approvals: 1

✓ Require status checks to pass before merging
  - lint-typecheck
  - unit-tests
```

**Purpose**:
- Prevent direct commits to dev
- Require CI to pass
- Allow single approval (faster iteration)

### 1.3 Adding Yourself as Code Owner

**File**: `.github/CODEOWNERS`

```
# Default owners for all files
* @Stellar-Deejah

# Contract-specific owners (optional)
herledger-contract/ @Stellar-Deejah

# App-specific owners (optional)
herledger-app/ @Stellar-Deejah

# Docs owners
docs/ @Stellar-Deejah
```

**Purpose**:
- Automatic reviewer assignment
- Track who maintains which parts
- Required for `Require approval from code owners` rule

---

## 2. README Update

### 2.1 Current README Status

Existing README covers:
- ✅ Executive summary
- ✅ Problem statement ($1.7T credit gap)
- ✅ Solution overview
- ✅ Why Stellar & Soroban
- ✅ Protocol details
- ✅ System architecture
- ✅ Repository structure

**Updates needed**:
- Add deployment information (from Phase 9)
- Add quick start for developers
- Add links to hosted services
- Update tech stack version numbers
- Add contribution guidelines link
- Add Stellar SDF relationship note

### 2.2 README Sections to Add

**After "Local Development Setup" section, add**:

```markdown
## Deployment

### Live Deployments

| Environment | URL | Network | Status |
|-------------|-----|---------|--------|
| **Production** | https://herledger.app | Stellar Mainnet | Planned Phase 11 |
| **Staging** | https://staging-herledger.vercel.app | Stellar Testnet | Planned Phase 11 |

### Hosting Architecture

HerLedger is deployed across three platforms:

- **Frontend**: [Vercel](https://vercel.com) — Next.js 16, automatic deployments
- **Backend API**: [Railway](https://railway.app) — Fastify 5, container-based
- **Database**: [Neon](https://neon.tech) — PostgreSQL 16, managed service

See [DEPLOYMENT_PLATFORMS.md](DEPLOYMENT_PLATFORMS.md) for setup and configuration.

### Deployment Status

```
GitHub (main branch)
   ↓
GitHub Actions CI (all tests)
   ↓
├─→ Vercel auto-deploys frontend
├─→ Railway auto-deploys backend
└─→ Database migrations (manual)
```

Health check: `GET /api/health`

See [docs/PHASE_9_HOSTING_SERVICE_TOPOLOGY.md](docs/PHASE_9_HOSTING_SERVICE_TOPOLOGY.md) for detailed hosting information.

### Troubleshooting Deployments

See [CI_TROUBLESHOOTING.md](CI_TROUBLESHOOTING.md) for CI pipeline issues and debugging.
```

### 2.3 Add Stellar Relationship Note

**Add to "Contributing" section**:

```markdown
## Stellar Network Integration

HerLedger is built on [Stellar](https://stellar.org) and uses [Soroban](https://soroban.stellar.org) smart contracts. We are supported by the **Stellar Development Foundation (SDF)** through the [SDF Grants & Bounties](https://stellar.org/grants-and-bounties) program.

If you're building complementary tools on Stellar, please reach out to [ecosystem@stellar.org](mailto:ecosystem@stellar.org).
```

### 2.4 Tech Stack Update

**Update version badges**:

```
Current: [![Contracts: Soroban](https://img.shields.io/badge/Soroban-v22-black.svg)]

Update to: [![Contracts: Soroban](https://img.shields.io/badge/Soroban-25.1.1-black.svg)]

And add: [![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)]
         [![React](https://img.shields.io/badge/React-19-blue.svg)]
         [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)]
```

---

## 3. GitHub Topics & Organization

### 3.1 Repository Topics

**Location**: GitHub Settings → Repository → Topics

**Add these topics** (searchable on GitHub):

```
stellar
soroban
blockchain
women-entrepreneurs
financial-inclusion
microfinance
business-reputation
verifiable-credentials
web3
fintech
rust
typescript
next-js
```

**Purpose**:
- Improves discoverability
- Categorizes project
- Helps SDF find similar projects
- Attracts contributors with matching interests

### 3.2 Repository Description

**Update GitHub repo description to**:

```
Non-custodial verifiable financial history & reputation for women-owned 
businesses on Stellar. Built with Soroban smart contracts.
```

**Character limit**: 125 characters (GitHub limit)

### 3.3 Add Org/Team Info (If Applicable)

**If using GitHub organization**:
- Create team: `@herledger/maintainers`
- Add team to repo
- Set team permissions (if multi-maintainer)

---

## 4. Security Documentation

### 4.1 Create SECURITY.md

**File**: `.github/SECURITY.md`

```markdown
# Security Policy

## Reporting Security Vulnerabilities

**Do not create public GitHub issues for security vulnerabilities.**

If you discover a security issue in HerLedger, please email:
[security@herledger.app](mailto:security@herledger.app)

Please include:
1. Description of the vulnerability
2. Steps to reproduce (if applicable)
3. Potential impact
4. Suggested fix (if any)

We will acknowledge your report within 48 hours and work with you to understand and address the issue.

## Security Considerations

### Contracts

- All Soroban contracts are written in Rust using the official Soroban SDK
- Contracts target `wasm32v1-none` for deterministic execution
- Event lifecycle is immutable: **Pending → Verified → Disputed → Revoked**
- No events are ever deleted; disputed/revoked entries are marked for auditing

### Authentication

- BetterAuth handles user sessions with encrypted session tokens
- Emails are verified via Resend transactional email service
- Admin API endpoints require `x-admin-token` header

### Database

- PostgreSQL 16 with connection pooling (Prisma + PgBouncer)
- Shadow database for schema migration safety (Prisma)
- All queries are parameterized (no SQL injection)
- Credentials stored in GitHub Secrets, not in code

### Smart Contracts

- Attestations require multi-sig verification (via contract)
- Business registration is one-to-one (wallet to business)
- Dispute resolution preserves full history
- Contract methods have role-based access control (owner, attester, public)

### Blockchain Network

- Production targets Stellar Mainnet (not testnet)
- Testnet used for development and staging
- All transactions are public (Stellar is a public blockchain)
- Private user information is never stored on-chain

## Supported Versions

| Version | Support Status | Notes |
|---------|---|---|
| 1.0.x | In Development | Phase 11-13 completion |

## Security Updates

Security patches will be released as:
1. Dedicated commit to `main` branch
2. Signed tag: `v1.0.x+security`
3. Announcement in release notes
4. Notification to security reporters

## Third-Party Dependencies

- Dependencies are locked in `pnpm-lock.yaml`
- Regular `renovate` bot PRs for updates
- Security advisories monitored via GitHub Dependabot
- Rust crates audited via `cargo-audit` in CI

## Compliance & Standards

- GDPR: Personal data minimization (email, name, metadata hashes)
- CCPA: Data deletion on request (via API endpoint)
- SOC2: Logging, monitoring, incident response (Phase 11+)
- Financial Data Security: See CONTRIBUTING.md for data handling rules

## Credits & Thanks

We thank the Stellar Development Foundation (SDF) for guidance and support.
```

### 4.2 Create CONTRIBUTING.md Update

**File**: `CONTRIBUTING.md` (create if doesn't exist)

```markdown
# Contributing to HerLedger

Thank you for your interest in HerLedger! This document provides guidelines for contributing.

## Code of Conduct

All contributors must follow our Code of Conduct. By participating, you are expected to uphold this code.

## How to Contribute

### 1. Fork & Clone

```bash
git clone https://github.com/YOUR_USERNAME/HerLedger.git
cd HerLedger
```

### 2. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

Branch naming:
- `feature/` for new features
- `fix/` for bug fixes
- `docs/` for documentation
- `chore/` for maintenance

### 3. Make Changes

- Follow the coding style (ESLint/Prettier auto-format)
- Add tests for new functionality
- Update documentation if needed

### 4. Run Tests Locally

```bash
cd herledger-app
pnpm install
pnpm format && pnpm lint && pnpm typecheck && pnpm test
```

### 5. Commit Changes

```bash
git add .
git commit -m "type(scope): description"
```

Commit types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code refactoring
- `test`: Test additions
- `chore`: Build, CI, dependencies

### 6. Push & Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create PR on GitHub.

## Pull Request Process

1. **Title & Description**: Clear, descriptive PR title and body
2. **Link Issue**: Reference related issue (if any)
3. **CI Checks**: Wait for all checks to pass
4. **Code Review**: Minimum 2 approvals required
5. **Merge**: Squash & merge preferred (maintainers merge)

## Development Setup

### Prerequisites

- Node.js 24.x (or 22.12+, 20.19+)
- pnpm 9.15.9+
- PostgreSQL 16+
- Rust 1.75+ (for contracts)
- Stellar CLI 26.1.0+ (for contracts)

### Local Development

```bash
cd herledger-app
pnpm install
cp .env.example .env.local

# Start development server
pnpm dev

# Frontend: http://localhost:3000
# API: http://localhost:3000/api (proxied to Fastify)
```

### Database Setup

```bash
# Start PostgreSQL (or use Docker)
docker run --name herledger-db \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:16

# Run migrations
pnpm db:migrate:dev

# Seed database (optional)
pnpm db:seed
```

### Contract Development

```bash
cd herledger-contract

# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32v1-none

# Install Stellar CLI
cargo install --locked stellar-cli@26.1.0

# Build contracts
bash ./scripts/build.sh

# View WASM outputs
ls -lh target/wasm32v1-none/release/
```

## Style Guide

### TypeScript/JavaScript

- Use ESLint (enforced in CI)
- Use Prettier (enforced in CI)
- Prefer explicit types over `any`
- Write tests for new functions

### Rust

- Use `cargo fmt` for formatting
- Use `cargo clippy` for linting
- Document public functions with doc comments
- Run tests: `cargo test`

### Git Commits

Squash related changes into single commits with clear messages:
```
feat(contracts): add dispute resolution endpoint

- Implement /api/disputes POST endpoint
- Add database table for dispute records
- Add tests for dispute workflow
```

## Testing

### Frontend/API Tests

```bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e

# Type check
pnpm typecheck
```

### Contract Tests

```bash
cd herledger-contract

# Build with tests
cargo test --release
```

## Documentation

- Add JSDoc comments for functions
- Update README for user-facing changes
- Update docs/ for architecture changes
- Keep deployment guide current

## Security

**Never commit**:
- Private keys or secrets (.env files)
- API tokens or passwords
- Database credentials
- Personal information

If you discover a security issue, please email [security@herledger.app](mailto:security@herledger.app) instead of creating a public issue.

## Questions?

- Open a GitHub Discussion
- Ask in pull request comments
- Email the maintainers

## License

By contributing to HerLedger, you agree that your contributions will be licensed under the Apache License 2.0.
```

---

## 5. Additional Configuration

### 5.1 Create .github/CODEOWNERS

```
# Global default
* @Stellar-Deejah

# Specific paths
herledger-contract/ @Stellar-Deejah
herledger-app/ @Stellar-Deejah
docs/ @Stellar-Deejah
.github/workflows/ @Stellar-Deejah
```

### 5.2 Update GitHub Settings

**General**:
- ✅ Template repository: No
- ✅ Discussions: Enable (for community questions)
- ✅ Wikis: Disable (use docs/ instead)
- ✅ Issues: Enable (community feedback)
- ✅ Sponsorships: Optional

**Pull Requests**:
- ✅ Allow squash merging (preferred)
- ✅ Disallow rebase merging (clean history)
- ✅ Disallow merge commits (clean history)
- ✅ Automatically delete head branches

---

## 6. Documentation Files

### 6.1 Create docs/CONTRIBUTING.md

**Link**: Point to main CONTRIBUTING.md in root

```markdown
# Contributing to HerLedger

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines, development setup, and coding standards.
```

### 6.2 Create docs/ARCHITECTURE.md (Phase 11+)

Future documentation for system architecture:
- Database schema
- API endpoints
- Contract methods
- Deployment topology
- Security model

### 6.3 Create docs/DEPLOYMENT.md (Phase 11+)

Future documentation for deployment:
- Local deployment checklist
- Testnet deployment
- Mainnet deployment
- Rollback procedures
- Monitoring

---

## 7. GitHub Actions Badges

**Update README** with current CI status:

```markdown
### CI/CD Status

| Workflow | Status | Coverage |
|----------|--------|----------|
| **CI Pipeline** | [![CI](https://github.com/Stellar-Deejah/HerLedger/actions/workflows/ci.yml/badge.svg)](https://github.com/Stellar-Deejah/HerLedger/actions/workflows/ci.yml) | Lint, Test, Build, E2E |
| **Testnet Smoke** | [![Testnet Smoke](https://github.com/Stellar-Deejah/HerLedger/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Stellar-Deejah/HerLedger/actions/workflows/ci.yml) | Nightly tests |
```

---

## 8. Implementation Checklist

### In GitHub UI (Settings)

- [ ] Add branch protection rule for `main`
  - [ ] Require 2 approvals
  - [ ] Require CI checks (lint-typecheck, unit-tests, build, e2e)
  - [ ] Require signed commits
  - [ ] Include administrators
  
- [ ] Add repository topics (stellar, soroban, blockchain, etc.)

- [ ] Enable Discussions (GitHub Settings → Features)

- [ ] Update repo description (125 character limit)

- [ ] Set .github/CODEOWNERS as default

### In Repository Files

- [ ] Create `.github/SECURITY.md`
- [ ] Create/Update `CONTRIBUTING.md`
- [ ] Create `.github/CODEOWNERS`
- [ ] Update `README.md` with deployment info
- [ ] Update tech stack badges

---

## 9. Known Limitations

**Phase 10 does NOT include**:
- ❌ Formal security audit (Phase 11+)
- ❌ Documentation site (Phase 11)
- ❌ Automated deployment (automated in Phase 9, but manual final step)
- ❌ Change log / Release notes (Phase 12)

---

## 10. Next: Phase 11 (Documentation Site)

Phase 11 will add:
1. Documentation site (GitBook or Nextra)
2. API documentation (OpenAPI spec)
3. Deployment runbooks
4. Architecture deep-dives
5. Glossary and FAQ

**Estimated duration**: 1-2 weeks

---

## Verification Checklist

- [ ] ✅ Branch protection rules configured
- [ ] ✅ README updated with deployment info
- [ ] ✅ GitHub topics added
- [ ] ✅ SECURITY.md created
- [ ] ✅ CONTRIBUTING.md created
- [ ] ✅ .github/CODEOWNERS created
- [ ] ✅ Discussions enabled
- [ ] ✅ No uncommitted changes

---

## Summary

**Phase 10 provides**:
- ✅ Branch protection for `main` and `dev`
- ✅ Updated README with deployment information
- ✅ GitHub topics for discoverability
- ✅ Security vulnerability reporting process
- ✅ Contributing guidelines
- ✅ Code owner configuration
- ✅ GitHub organization settings

**Ready for**: Phase 11 (Documentation Site)

**Timeline**: On track for 15-day submission-ready completion
