# CI Troubleshooting Guide

## Overview

This document provides troubleshooting steps for HerLedger CI pipeline failures. The CI is defined in `.github/workflows/ci.yml` and runs on all pushes and PRs to `main` and `dev` branches.

---

## Quick Diagnosis

### 1. Check GitHub Actions Status

Navigate to: **https://github.com/Stellar-Deejah/HerLedger/actions**

Look for the latest workflow run. If it's red, click it to see which job failed.

### 2. Job Dependency Chain

```
setup
├── lint-typecheck (needs: setup)
├── unit-tests (needs: setup)
│   ├── build (needs: [setup, unit-tests])
│   └── e2e (needs: [setup, unit-tests])
├── abi-check (runs regardless, can fail without blocking)
└── testnet-smoke (nightly only, can fail without blocking)
```

**Quality gates** (must pass):
- `lint-typecheck`
- `unit-tests`
- `build`
- `e2e`

**Non-blocking jobs** (failures don't prevent merge):
- `abi-check`
- `testnet-smoke`

---

## Common CI Failures & Fixes

### **A. ERR_PNPM_OUTDATED_LOCKFILE**

**Error message**: `ERR_PNPM_OUTDATED_LOCKFILE`

**Root cause**: `package.json` and `pnpm-lock.yaml` are out of sync.

**Fix**:
```bash
cd herledger-app

# Ensure package.json has correct structure:
# - @prisma/client must be in BOTH devDependencies AND dependencies
# - pg must be in dependencies (not devDependencies)
# - dotenv version specifier must match (e.g., ^17.4.2)

# Then regenerate lockfile:
rm pnpm-lock.yaml
pnpm install  # Creates new lockfile

# Commit both
git add package.json pnpm-lock.yaml
git commit -m "fix: regenerate lockfile"
git push
```

**Verification**:
```bash
# Local test
cd herledger-app
pnpm install --frozen-lockfile  # Should succeed
```

---

### **B. lint-typecheck Failures**

#### **B.1 Format Errors**

**Error**: `Format check failed`

**Fix**:
```bash
cd herledger-app
pnpm format:write  # Auto-fix formatting
git add .
git commit -m "fix: format code"
git push
```

#### **B.2 Lint Errors**

**Error**: ESLint errors reported

**Fix**:
```bash
cd herledger-app
pnpm lint  # Shows errors
# Fix manually or with auto-fix where possible
pnpm lint -- --fix  # For some rules
git add .
git commit -m "fix: lint violations"
git push
```

#### **B.3 Type Check Errors**

**Error**: TypeScript compilation failed

**Fix**:
```bash
cd herledger-app
pnpm typecheck  # Shows errors

# Common causes:
# 1. Missing Prisma generation
pnpm db:generate

# 2. Missing type definitions
pnpm install

# 3. Invalid type in code
# Fix manually, then:
git add .
git commit -m "fix: type errors"
git push
```

---

### **C. unit-tests Failures**

#### **C.1 Prisma Migration Issues**

**Error**: `Prisma migration failed` or migration-related test errors

**Root cause**: Database schema mismatch or migration issues

**Fix**:
```bash
cd herledger-app

# 1. Regenerate Prisma client
pnpm db:generate

# 2. If migrations are out of sync:
# Check current migration status
pnpm prisma migrate status

# 3. If a migration is pending, create new migration:
pnpm db:migrate:dev -- --name fix_schema_issue

# 4. Push fix
git add prisma/migrations/
git commit -m "fix: prisma migrations"
git push
```

#### **C.2 Database Connection Errors**

**Error**: `Error: Can't reach database` or `Connection timeout`

**Root cause**: 
- In CI: PostgreSQL service didn't start
- Locally: PostgreSQL not running or DATABASE_URL missing

**Fix (CI)**:
```bash
# Check ci.yml has postgres service defined:
# Should be in unit-tests and e2e jobs under 'services:'

# If service config is broken, check:
# 1. POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD set
# 2. ports: 5432:5432 is exposed
# 3. health checks are configured

# See ci.yml unit-tests job for correct config
```

**Fix (Local)**:
```bash
# Install PostgreSQL locally (all platforms):
# Windows: https://www.postgresql.org/download/windows/
# macOS: brew install postgresql
# Linux: sudo apt install postgresql-16

# Start PostgreSQL
# Windows: Services → PostgreSQL → Start
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Create dev database
createdb -U postgres herledger_dev

# Set DATABASE_URL
export DATABASE_URL="postgresql://postgres:password@localhost:5432/herledger_dev"

# Run migrations
pnpm db:migrate

# Try tests again
pnpm test
```

#### **C.3 OpenAPI Drift Check Failures**

**Error**: `OpenAPI spec drift check failed`

**Root cause**: Actual API routes don't match the generated OpenAPI schema

**Fix**:
```bash
cd herledger-app

# 1. Regenerate OpenAPI spec
pnpm openapi:generate

# 2. Review changes
git diff apps/web/app/api/openapi.json

# 3. If correct, commit
git add apps/web/app/api/openapi.json
git commit -m "fix: update OpenAPI spec"
git push
```

---

### **D. build Failures**

#### **D.1 CSS Bundle Size Budget Exceeded**

**Error**: `CSS bundle size exceeded 50KB budget`

**Fix**:
```bash
# Check actual CSS size
du -h herledger-app/apps/web/.next/static/css/*.css

# Options:
# 1. Split CSS into smaller chunks
# 2. Remove unused styles
# 3. Increase budget if justified

# To adjust budget (not recommended):
# Edit .github/workflows/ci.yml, build job:
#   env:
#     CSS_BUDGET_KB: "60"  # Increased from 50
```

#### **D.2 Next.js Build Errors**

**Error**: `Build failed` with generic error

**Fix**:
```bash
cd herledger-app

# Check build locally
pnpm build  # Shows detailed errors

# Common causes:
# 1. Missing environment variables
#    Fix: Add to .env.local
# 2. Type errors
#    Fix: pnpm typecheck
# 3. Import errors
#    Fix: Check imports in changed files

# Rebuild
pnpm build

# If successful:
git add .
git commit -m "fix: build errors"
git push
```

---

### **E. e2e Test Failures**

#### **E.1 Playwright Browser Installation Failed**

**Error**: `Failed to install Playwright browsers`

**Root cause**: Network issue in CI downloading browser binaries

**Fix**:
```bash
# Local retry
pnpm exec playwright install --with-deps chromium

# In CI: Usually resolves on retry
# GitHub Actions → Rerun jobs
```

#### **E.2 E2E Test Timeouts**

**Error**: `Test timeout after 30000ms`

**Fix**:
```bash
# Option 1: Increase timeout in ci.yml
# Edit .github/workflows/ci.yml, e2e job:
#   timeout-minutes: 30  # Increased from 20

# Option 2: Check test performance locally
pnpm test:e2e -- --debug  # Debug mode
# or
pnpm test:e2e -- --headed  # See browser

# Fix flaky tests:
# - Add waits for elements
# - Retry on transient failures
# - Check database state before tests
```

#### **E.3 E2E Test Database Not Seeded**

**Error**: `Test failed - expected user not found`

**Root cause**: Database not migrated or seeded before tests

**Fix**:
Check `ci.yml` e2e job, verify order:
```yaml
steps:
  - run: pnpm install --frozen-lockfile
  - run: pnpm db:generate
  - run: pnpm db:migrate           # Must be before tests
  - run: pnpm exec playwright install --with-deps chromium
  - run: pnpm test:e2e
```

---

### **F. abi-check Failures**

**Status**: Non-blocking (can fail without preventing merge)

**Error**: `stellar-cli compilation failed` or `ABI diff detected`

**Fix**:
```bash
# Option 1: Ignore (it's non-blocking)

# Option 2: Fix locally
cd herledger-contract

# Install Rust + Stellar CLI
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32v1-none
cargo install --locked stellar-cli@26.1.0

# Build contracts
bash ./scripts/build.sh

# If ABI changed unexpectedly, review changes
cd ../herledger-app
git diff packages/sdk/src/generated/contracts.ts

# If correct, commit
git add packages/sdk/src/generated/
git commit -m "fix: update contract ABIs"
git push
```

---

### **G. testnet-smoke Failures**

**Status**: Non-blocking, runs only on nightly or workflow_dispatch

**Error**: `Contract ID not found on testnet` or network errors

**Root cause**: Testnet contract not deployed or network issues

**Fix**:
```bash
# Option 1: Ignore (nightly-only test, non-blocking)

# Option 2: Skip by not configuring testnet secrets
# GitHub Settings → Secrets and variables → Actions
# Delete or don't set:
#   TESTNET_BUSINESS_REGISTRY_CONTRACT_ID
#   TESTNET_FINANCIAL_LEDGER_CONTRACT_ID
#   TESTNET_ATTESTATION_REGISTRY_CONTRACT_ID

# Option 3: Configure testnet contracts (Phase 9)
# Follow Phase 9 deployment guide
```

---

## Debugging Steps

### Step 1: Run Locally First

```bash
cd herledger-app

# Reproduce CI environment locally
cp .env.example .env.local

# Run all CI checks in order
pnpm format
pnpm typecheck
pnpm lint
pnpm test  # Requires PostgreSQL
pnpm build
```

### Step 2: Check Environment Variables

```bash
# Verify all required vars are set
pnpm env:validate

# Check which vars are missing
env | grep -i stellar  # Stellar network vars
env | grep -i database  # Database URL
env | grep -i auth      # Auth secret
```

### Step 3: Clear Cache & Reinstall

```bash
cd herledger-app

# Full clean install
rm -rf node_modules .next pnpm-lock.yaml
pnpm install  # Regenerates lockfile

# Regenerate Prisma
pnpm db:generate

# Retry CI commands
pnpm build
```

### Step 4: Check GitHub Actions Logs

In GitHub UI:
1. Click failing workflow run
2. Click failing job
3. Expand failed step
4. Look for detailed error message
5. Search this guide for the error

### Step 5: Check Recent Changes

```bash
# See what changed recently
git log --oneline -10

# See what changed in last commit
git diff HEAD~1

# Check if changes broke dependencies
pnpm install --frozen-lockfile
```

---

## Prevention

### Best Practices

1. **Run CI locally before pushing**:
   ```bash
   cd herledger-app
   pnpm format && pnpm typecheck && pnpm lint && pnpm build
   ```

2. **Keep lockfile in sync**:
   - Don't manually edit `pnpm-lock.yaml`
   - After changing `package.json`, run: `pnpm install`
   - Commit both files together

3. **Test database changes**:
   ```bash
   # After changing schema
   pnpm db:migrate:dev
   # Verify in SQL: psql $DATABASE_URL -c "\d+"
   ```

4. **Use pre-commit hooks**:
   ```bash
   # Automatically runs linters before commit
   # Already configured in .husky/pre-commit
   ```

---

## Getting Help

1. **Check this guide** for your error
2. **Search GitHub Issues**: https://github.com/Stellar-Deejah/HerLedger/issues?q=CI
3. **Local reproduction**: Try running failing step locally
4. **Review recent commits**: `git log --oneline -5` might reveal the culprit

---

## Summary Checklist

- [ ] Identified which job failed in GitHub Actions
- [ ] Located error message in job logs
- [ ] Reproduced error locally
- [ ] Found error in this guide
- [ ] Applied fix
- [ ] Verified fix locally
- [ ] Committed and pushed changes
- [ ] Watched workflow re-run

**Status**: ✅ Ready for Phase 9 (Hosting & Service Topology)
