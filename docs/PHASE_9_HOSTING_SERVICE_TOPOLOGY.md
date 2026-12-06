# Phase 9: Hosting & Service Topology

## Objective

Define hosting platforms for contracts, app, and database. Document service topology, environment-specific configuration, and deployment orchestration patterns.

---

## 1. Hosting Platform Decisions

### 1.1 Frontend Hosting: Vercel

**Selection rationale**:
- ✅ Next.js 16 native support (built by Vercel)
- ✅ Zero-config deployment from GitHub
- ✅ Automatic HTTPS, CDN, edge functions
- ✅ Preview deployments on every PR
- ✅ Free tier supports small projects (up to 100 deployments/month)
- ✅ Scales to production with pay-as-you-go pricing

**Alternative considered**: Netlify
- ❌ Slightly slower build times for Next.js
- ✅ Would work but less optimized

**Deployment flow**:
```
GitHub (main/dev branch push)
        ↓
GitHub webhook to Vercel
        ↓
Vercel builds (.next/ output)
        ↓
Automatic deployment to CDN
        ↓
https://herledger.vercel.app (or custom domain)
```

**Configuration**:
- **Build command**: `pnpm build`
- **Output directory**: `.next`
- **Install command**: `pnpm install --frozen-lockfile`
- **Node.js version**: 24.x (set in `package.json` engines field)

### 1.2 Backend API: Railway

**Selection rationale**:
- ✅ Container-based deployment (Docker)
- ✅ Automatic scaling (horizontal + vertical)
- ✅ PostgreSQL hosting built-in
- ✅ Environment variable management UI
- ✅ Logs, metrics, monitoring included
- ✅ Affordable pricing ($10-50/month typical)
- ✅ Direct GitHub integration for CI/CD

**Alternative considered**: Render
- ✅ Similar features to Railway
- ✅ Better for simple APIs
- ❌ Less container support
- Recommendation: Railway preferred for Fastify 5 + PostgreSQL combo

**Architecture**:
```
GitHub (main branch push)
        ↓
GitHub webhook to Railway
        ↓
Railway builds Docker image
        ↓
Database migrations run (pnpm db:migrate)
        ↓
Server starts (node dist/apps/api/index.js)
        ↓
https://herledger-api.railway.app
```

**Deployment method**: Railway GitHub integration
- Automatic redeploy on push to `main`
- Zero-downtime deployments (health check required)
- Rollback to previous version via Railway UI

### 1.3 Database: Neon (PostgreSQL-as-a-Service)

**Selection rationale**:
- ✅ Managed PostgreSQL 16+ (matches Prisma requirement)
- ✅ Automatic backups (7-day retention, free)
- ✅ Point-in-time recovery
- ✅ Connection pooling (Prisma-compatible)
- ✅ Scale to 1000+ connections with PgBouncer
- ✅ Per-branch branching for staging/dev
- ✅ Affordable ($10-50/month typical)

**Alternative considered**: Supabase
- ✅ Managed PostgreSQL + Auth
- ✅ Would work for database
- ❌ Over-engineered for HerLedger (we use BetterAuth, not Supabase Auth)
- Recommendation: Neon preferred (lighter, cheaper)

**Data flow**:
```
App (Vercel frontend)
        ↓
API (Railway backend)
        ↓
connection pool (PgBouncer)
        ↓
PostgreSQL (Neon)
```

**Configuration**:
- **Connection string**: `postgresql://user:password@host/database`
- **Shadow database**: `postgresql://user:password@host/database_shadow` (for migrations)
- **Connection pooling**: Via PgBouncer (included with Neon)
- **SSL**: Required (default in Neon)

---

## 2. Service Topology Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     End Users (Browser)                          │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                    CDN + Edge Cache
                           │
        ┌──────────────────┴──────────────────┐
        ▼                                     ▼
   ┌─────────────┐                  ┌──────────────────┐
   │   Vercel    │                  │  Vercel Preview  │
   │ (Production)│                  │  (Dev/PR builds) │
   │  Frontend   │                  │                  │
   │  Next.js 16 │                  │                  │
   └──────┬──────┘                  └──────────────────┘
          │
          │ API calls to /api/*
          │ (also Vercel Edge Functions)
          │
        ┌─┴────────────────────────────────────────┐
        │                                          │
        ▼                                          ▼
  ┌──────────────────────┐  ┌────────────────────────────────┐
  │      Railway         │  │  Vercel Edge (Serverless Fn)  │
  │   (Production API)   │  │   /api/health, /api/ready     │
  │                      │  │   (Global edge functions)      │
  │  - Fastify 5 server  │  └────────────────────────────────┘
  │  - Node.js runtime   │
  │  - Horizontal scale  │
  │  - PostgreSQL client │
  └──────┬───────────────┘
         │
         │ Database queries
         │ with connection pooling
         │
         ▼
  ┌──────────────────────────────┐
  │    Neon PostgreSQL           │
  │  (Managed Database)          │
  │                              │
  │  - PostgreSQL 16+            │
  │  - PgBouncer connection pool │
  │  - Automatic backups         │
  │  - Point-in-time recovery    │
  │                              │
  │  Tables:                     │
  │  - users, sessions, accounts │
  │  - business_profiles         │
  │  - disputes                  │
  │  - attestations              │
  │  - transactions/ledger       │
  │  - indices                   │
  │  - ... (20+ tables)          │
  └──────────────────────────────┘
```

---

## 3. Environment-Specific Configuration

### 3.1 Development Environment

**Purpose**: Local development on developer machine

**Database**: Local PostgreSQL or Docker
```bash
# Docker option (fastest)
docker run --name herledger-dev \
  -e POSTGRES_USER=herledger \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=herledger_dev \
  -p 5432:5432 \
  postgres:16
```

**Environment variables** (`.env.local`):
```bash
NODE_ENV=development
APP_URL=http://localhost:3000
DATABASE_URL=postgresql://herledger:password@localhost:5432/herledger_dev
SHADOW_DATABASE_URL=postgresql://herledger:password@localhost:5432/herledger_shadow
BETTER_AUTH_SECRET=05fddafc9c2b3b1a6a57ab04d3677c73f59779b7ba60aaf931a38672f93ccc78
STELLAR_NETWORK=testnet
STELLAR_RPC_URLS=https://soroban-testnet.stellar.org
# ... (all other testnet values)
```

**Deployment**: Manual (`pnpm dev`)

### 3.2 CI/Testing Environment

**Purpose**: Automated testing on GitHub Actions

**Database**: Ephemeral PostgreSQL 16 container (created per run)
```yaml
services:
  postgres:
    image: postgres:16
    env:
      POSTGRES_USER: herledger
      POSTGRES_PASSWORD: herledger
      POSTGRES_DB: herledger_test
    ports:
      - 5432:5432
```

**Environment variables** (from `ci.yml`):
```bash
NODE_ENV=test
DATABASE_URL=postgresql://herledger:herledger@localhost:5432/herledger_test
SHADOW_DATABASE_URL=postgresql://herledger:herledger@localhost:5432/herledger_shadow
# ... (all testnet values)
```

**Deployment**: Automatic (triggered by GitHub push/PR)

### 3.3 Staging Environment

**Purpose**: Pre-production testing before mainnet

**Database**: Neon branch database (from main database)
```bash
# Create staging branch in Neon UI:
# Branch name: staging
# From: main database
# Auto-delete: 7 days after last activity
```

**Environment variables**:
```bash
NODE_ENV=production
APP_URL=https://staging-herledger.vercel.app
DATABASE_URL=${{ secrets.STAGING_DATABASE_URL }}  # Neon staging branch
SHADOW_DATABASE_URL=${{ secrets.STAGING_SHADOW_DATABASE_URL }}
STELLAR_NETWORK=testnet
# ... (all testnet values, staging contracts)
BUSINESS_REGISTRY_CONTRACT_ID=${{ secrets.TESTNET_REGISTRY_CONTRACT_ID }}
```

**Deployment**: Manual or automatic from `staging` branch

**Features**:
- Identical to production but on testnet
- Real database operations (staging DB)
- Real contract calls (testnet contracts)
- Full Stellar network (not mocked)

### 3.4 Production Environment

**Purpose**: Public live system

**Database**: Neon main PostgreSQL database
```bash
# Neon UI shows:
# Branch: main
# Region: US-East
# Compute: Autoscale 0.25-1 CU
```

**Environment variables** (GitHub Secrets):
```bash
NODE_ENV=production
APP_URL=https://herledger.app
DATABASE_URL=${{ secrets.PRODUCTION_DATABASE_URL }}
SHADOW_DATABASE_URL=${{ secrets.PRODUCTION_SHADOW_DATABASE_URL }}
STELLAR_NETWORK=mainnet
STELLAR_RPC_URLS=https://soroban-mainnet.stellar.org
STELLAR_HORIZON_URL=https://horizon.stellar.org
STELLAR_NETWORK_PASSPHRASE="Public Global Stellar Network ; September 2015"
BUSINESS_REGISTRY_CONTRACT_ID=${{ secrets.MAINNET_REGISTRY_CONTRACT_ID }}
# ... (all mainnet contracts)
```

**Deployment**: Manual from GitHub UI (after staging verification)

**Features**:
- Real Stellar mainnet
- Real money (USDC, XLM)
- Requires extra approvals
- Backups retained 30 days
- Monitoring + alerting active

---

## 4. Deployment Orchestration

### 4.1 Frontend Deployment (Vercel)

**Prerequisites**:
- GitHub account with HerLedger repo
- Vercel account (free tier OK)
- Linked Vercel to GitHub

**Setup** (one-time):
```bash
# 1. Go to https://vercel.com/new
# 2. Import GitHub project: herledger-app
# 3. Configure build settings:
#    Framework: Next.js
#    Build Command: pnpm build
#    Output Directory: .next
#    Install Command: pnpm install --frozen-lockfile
# 4. Add environment variables (from .env.example)
# 5. Click Deploy
```

**Deployment triggers**:
- ✅ Every push to `main` → production
- ✅ Every push to `dev` → preview
- ✅ Every PR → preview (auto-delete on merge)

**Verification**:
```bash
# Check deployment status
curl https://herledger.vercel.app/api/health
# Expected response: 200 OK + { "status": "ok" }
```

### 4.2 Backend Deployment (Railway)

**Prerequisites**:
- Railway account (free tier OK for MVP)
- GitHub connected to Railway

**Setup** (one-time):
```bash
# 1. Go to https://railway.app
# 2. New Project → GitHub Repo → Select herledger-app
# 3. Railway auto-detects Node.js
# 4. Configure build:
#    Build Command: pnpm build
#    Start Command: node dist/apps/api/index.js
# 5. Add Neon PostgreSQL to project (or create later)
# 6. Add environment variables
# 7. Deploy
```

**Environment variables** (via Railway UI):
```bash
# Copy from production .env
NODE_ENV=production
DATABASE_URL=postgresql://...
STELLAR_NETWORK=mainnet
# ... (all from secrets)
```

**Deployment triggers**:
- ✅ Every push to `main` → production
- ✅ Manual redeploy via Railway UI

**Zero-downtime deployment**:
```bash
# Railway checks /health endpoint
# Waits for 200 response
# Only then routes traffic to new instance
# Old instance shut down (60 second grace period)
```

**Health check endpoint** (required):
```typescript
// apps/web/app/api/health/route.ts
export async function GET() {
  try {
    // Check database connection
    await db.user.findFirst();
    
    // Check Stellar RPC
    await fetch(env.STELLAR_RPC_URLS);
    
    return Response.json(
      { status: "healthy", timestamp: new Date().toISOString() },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { status: "unhealthy", error: error.message },
      { status: 503 }
    );
  }
}
```

### 4.3 Database Deployment (Neon)

**Prerequisites**:
- Neon account (free tier has limitations, paid for production)
- Credit card for billing

**Setup** (one-time):
```bash
# 1. Go to https://neon.tech
# 2. Sign up / Log in
# 3. New project → PostgreSQL 16
# 4. Region: US-East (match Railway)
# 5. Copy connection string to secrets
# 6. Run migrations:
#    DATABASE_URL=... pnpm db:migrate
```

**Branches**:
```
Neon branches (like git branches for databases):

main (production DB)
├── staging (test database, auto-delete after 7 days)
├── dev (developer branch, ephemeral)
└── backup (manual backup copy)
```

**Backups**:
- Automatic daily backups (7-day retention)
- Point-in-time recovery available (Neon paid tier)
- Manual backup: Create branch copy

**Migration strategy**:
```bash
# Local development
pnpm db:migrate:dev -- --name add_user_index

# Commits to Prisma schema + migration file

# CI runs (test database, temporary)
# Verifies migration works

# Staging deployment
DATABASE_URL=$STAGING_DB pnpm db:migrate

# Production deployment (requires manual step)
DATABASE_URL=$PRODUCTION_DB pnpm db:migrate
```

---

## 5. GitHub Secrets Configuration

### 5.1 Required Secrets

Add to GitHub repository: **Settings → Secrets and variables → Actions**

**Production Secrets**:
```
PRODUCTION_DATABASE_URL
  Type: Repository secret
  Value: postgresql://[user]:[password]@[host]/[db]
  Source: Neon connection string (copy from Neon UI)

PRODUCTION_SHADOW_DATABASE_URL
  Type: Repository secret
  Value: postgresql://[user]:[password]@[host]/[db]_shadow
  Source: Create shadow database in Neon

MAINNET_BUSINESS_REGISTRY_CONTRACT_ID
  Type: Repository secret
  Value: C[A-Z0-9]{51}
  Source: Deploy contract to mainnet (Phase 11)

MAINNET_FINANCIAL_LEDGER_CONTRACT_ID
  Type: Repository secret
  Value: C[A-Z0-9]{51}
  Source: Deploy contract to mainnet (Phase 11)

MAINNET_ATTESTATION_REGISTRY_CONTRACT_ID
  Type: Repository secret
  Value: C[A-Z0-9]{51}
  Source: Deploy contract to mainnet (Phase 11)
```

**Staging Secrets** (optional):
```
STAGING_DATABASE_URL
STAGING_SHADOW_DATABASE_URL
TESTNET_REGISTRY_CONTRACT_ID
TESTNET_FINANCIAL_LEDGER_CONTRACT_ID
TESTNET_ATTESTATION_REGISTRY_CONTRACT_ID
```

### 5.2 How to Add Secrets

```bash
# Via GitHub CLI
gh secret set PRODUCTION_DATABASE_URL --body "postgresql://..."

# Or via GitHub UI:
# 1. Go to repo Settings
# 2. Secrets and variables → Actions
# 3. Click "New repository secret"
# 4. Name: PRODUCTION_DATABASE_URL
# 5. Value: (paste connection string)
# 6. Click "Add secret"
```

---

## 6. Cost Analysis

### 6.1 Monthly Costs (Estimated)

```
Vercel (Frontend)
  - Free tier: $0 (100 GB bandwidth/month)
  - Production: $20-50/month (if exceeding free limits)
  
Railway (Backend)
  - Container: $5-10/month
  - Shared database: Included
  - Scaling: +$5/month per replica
  Total: ~$10-15/month

Neon (Database)
  - Compute: $5/month (1 CU shared)
  - Storage: $0.15/GB/month (100GB = $15)
  - Paid tier: $50-100/month for production
  
Stellar Network
  - Testnet: Free (unlimited)
  - Mainnet: ~$0-5/month (transaction fees, negligible for MVP)

─────────────────────────────
Total: $60-150/month (for production)
MVP tier: $15-30/month (Vercel free + Railway + Neon free)
```

### 6.2 Cost Reduction Strategy

**MVP (Phase 11-12)**:
- Vercel free tier
- Railway free tier (or $5 /month)
- Neon free tier (5GB storage)
- Total: **$0-5/month**

**Growth (Phase 13+)**:
- Upgrade Vercel to Pro: $20/month
- Scale Railway to paid: $20/month
- Scale Neon to production: $50-100/month
- Total: **$90-120/month**

---

## 7. Deployment Checklist

### Pre-Deployment

- [ ] All tests pass locally: `pnpm test`
- [ ] All tests pass in CI: GitHub Actions green
- [ ] Database migrations verified: `pnpm db:migrate:dev`
- [ ] Environment variables configured in secrets
- [ ] Health check endpoint working
- [ ] API rate limiting configured
- [ ] Database backups configured

### Staging Deployment

- [ ] Deploy to staging environment
- [ ] Run smoke tests against staging
- [ ] Verify database connectivity
- [ ] Check logs for errors
- [ ] Test user flows manually
- [ ] Monitor performance metrics

### Production Deployment

- [ ] Get approval from team (if applicable)
- [ ] Create deployment announcement
- [ ] Execute manual deployment trigger
- [ ] Monitor logs (first 10 minutes)
- [ ] Check health endpoint: `/api/health`
- [ ] Verify database queries working
- [ ] Test critical user flows
- [ ] Keep rollback procedure ready

### Post-Deployment

- [ ] Monitor error rates (< 1%)
- [ ] Monitor response times (p95 < 1 sec)
- [ ] Monitor database connection pool
- [ ] Archive deployment notes
- [ ] Update README with new URLs
- [ ] Notify stakeholders

---

## 8. Rollback Procedures

### 8.1 Vercel Rollback

```bash
# Via Vercel Dashboard:
# 1. Go to Deployments
# 2. Find previous deployment (green checkmark)
# 3. Click "..." → Promote to Production
# 4. Confirm

# Time to rollback: ~30 seconds
```

### 8.2 Railway Rollback

```bash
# Via Railway Dashboard:
# 1. Go to Deployments
# 2. Find previous deployment
# 3. Click "Redeploy"
# 4. Railway rebuilds from same commit

# Time to rollback: ~2 minutes (rebuild + redeploy)
```

### 8.3 Database Rollback

```bash
# Via Neon Dashboard:
# 1. If migration failed:
#    - Restore from backup (Neon paid only)
#    - Or manually undo changes (SQL)
#
# 2. If data corruption:
#    - Create branch from yesterday's backup
#    - Connect app to branch database
#    - Investigate issue
#    - Re-deploy when ready

# Time to restore: ~5-10 minutes
```

### 8.4 Manual Rollback Script (Phase 10)

```bash
#!/bin/bash
# scripts/rollback.sh
# Manual rollback to previous commit

set -e

PREVIOUS_COMMIT=$(git rev-parse HEAD~1)

echo "Rolling back to: $PREVIOUS_COMMIT"

# Revert frontend deployment
vercel --prod --token $VERCEL_TOKEN --git-commit $PREVIOUS_COMMIT

# Revert backend deployment
railway redeploy --input $PREVIOUS_COMMIT

echo "✓ Rollback complete"
```

---

## 9. Monitoring & Alerts (Phase 10+)

### 9.1 Health Checks

```bash
# Automated health checks (Vercel + Railway native)
GET /api/health
  - Response time: < 500ms
  - Status code: 200
  - Payload: { status: "healthy" }

GET /api/ready
  - Database: Connected
  - Stellar RPC: Reachable
  - Response: 200 or 503
```

### 9.2 Logging

**Frontend logs** (Vercel):
- Automatic error tracking
- Build logs
- Runtime logs

**Backend logs** (Railway):
- Stdout/stderr captured
- Searchable by timestamp
- Retention: 7 days (default)

**Database logs** (Neon):
- Query logs (Neon paid)
- Connection logs
- Slow query detection

### 9.3 Alerting (Future)

```
Recommended (Phase 10+):
- Sentry for error tracking
- PagerDuty for incident alerts
- DataDog for metrics
- Uptimerobot for endpoint monitoring

MVP tier (this phase):
- None (manual monitoring via dashboards)
```

---

## 10. Known Limitations & Next Steps

### 10.1 Limitations in Phase 9

- ❌ No actual secret creation (manual step in Neon/Railway UI)
- ❌ No monitoring dashboard (Phase 10)
- ❌ No autoscaling setup (Phase 10+)
- ❌ No CI/CD pipeline for mainnet (Phase 11)
- ❌ No load testing (Phase 10+)

### 10.2 Next Phase (Phase 10)

Phase 10 (Repo Hygiene) will add:
1. Branch protection rules
2. README rewrite with new URLs
3. GitHub topics & organization
4. Issue templates with new info
5. Security.md documentation

**Estimated duration**: 2-3 days

---

## Verification Checklist

- [ ] ✅ Vercel hosting configured
- [ ] ✅ Railway hosting configured
- [ ] ✅ Neon database provisioned
- [ ] ✅ Environment variables documented
- [ ] ✅ Service topology documented
- [ ] ✅ Deployment procedures documented
- [ ] ✅ Rollback procedures documented
- [ ] ✅ Cost analysis completed
- [ ] ✅ GitHub secrets structure defined
- [ ] ✅ Health check endpoint defined

---

## Summary

**Phase 9 provides**:
- ✅ Hosting platform decisions (Vercel, Railway, Neon)
- ✅ Service topology diagram
- ✅ Environment-specific configuration (dev, CI, staging, prod)
- ✅ Deployment orchestration procedures
- ✅ Rollback strategies
- ✅ Cost analysis
- ✅ GitHub secrets setup guide
- ✅ Health check endpoint specification

**Ready for**: Phase 10 (Repo Hygiene)

**Timeline**: On track for 15-day submission-ready completion
