# Deployment Platforms Configuration

Quick reference for deploying HerLedger to production platforms.

## Platform Choices

| Component | Platform | Why | Link |
|-----------|----------|-----|------|
| **Frontend** | Vercel | Native Next.js support, zero-config, automatic CDN | https://vercel.com |
| **Backend API** | Railway | Container-based, automatic scaling, integrated PostgreSQL | https://railway.app |
| **Database** | Neon | Managed PostgreSQL 16, connection pooling, branching | https://neon.tech |

## Quick Setup

### 1. Frontend (Vercel)

```bash
# 1. Go to https://vercel.com/new
# 2. Import GitHub repo: Stellar-Deejah/HerLedger
# 3. Configure:
#    Root Directory: herledger-app
#    Framework: Next.js
#    Build: pnpm build
#    Output: .next
#    Install: pnpm install --frozen-lockfile
# 4. Add env vars from .env.example
# 5. Deploy

# Verify:
curl https://herledger.vercel.app/api/health
```

### 2. Backend (Railway)

```bash
# 1. Go to https://railway.app
# 2. New Project → Connect GitHub → Select herledger-app
# 3. Railway auto-detects Node.js
# 4. Configure:
#    Root: herledger-app
#    Build: pnpm build
#    Start: node dist/apps/api/index.js
# 5. Add Neon PostgreSQL service
# 6. Add env vars from .env.example
# 7. Deploy

# Verify:
curl https://herledger-api.railway.app/health
```

### 3. Database (Neon)

```bash
# 1. Go to https://neon.tech
# 2. New Project → PostgreSQL 16
# 3. Region: US-East
# 4. Copy connection string
# 5. Store in GitHub Secrets (PRODUCTION_DATABASE_URL)
# 6. Run migrations:

DATABASE_URL="postgresql://..." pnpm db:migrate
```

## Environment Variables

Add to GitHub Secrets: **Settings → Secrets and variables → Actions**

```
PRODUCTION_DATABASE_URL           # From Neon
PRODUCTION_SHADOW_DATABASE_URL    # From Neon
MAINNET_BUSINESS_REGISTRY_CONTRACT_ID
MAINNET_FINANCIAL_LEDGER_CONTRACT_ID
MAINNET_ATTESTATION_REGISTRY_CONTRACT_ID
```

See `docs/PHASE_9_HOSTING_SERVICE_TOPOLOGY.md` for full setup details.

## Deployment Flow

```
Push to main
    ↓
GitHub Actions CI runs
    ↓
If all tests pass:
    ├─→ Vercel auto-deploys frontend
    ├─→ Railway auto-deploys backend
    └─→ Database migrations (manual step)

Frontend: https://herledger.vercel.app
Backend:  https://herledger-api.railway.app
```

## Health Checks

```bash
# Frontend (Vercel)
curl https://herledger.vercel.app/api/health

# Backend (Railway)
curl https://herledger-api.railway.app/health

# Expected response (200 OK):
{
  "data": {
    "status": "ok",
    "db": { "healthy": true, "latencyMs": 15 },
    "indexer": { "healthy": true, "latencyMs": 42 },
    "version": "0.0.1",
    "rpc": { "healthy": true, ... }
  }
}
```

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| "Cannot find module '@herledger/config'" | Missing workspace linking | Verify pnpm-workspace.yaml |
| "DATABASE_URL is not set" | Env var not configured | Add to Railway/Vercel UI |
| "Prisma client not found" | Prisma generation failed | Run `pnpm db:generate` |
| Health check returns 503 | DB/RPC connection failed | Check connection strings |

## Cost

| Service | MVP | Growth |
|---------|-----|--------|
| Vercel | Free | $20/mo |
| Railway | $5/mo | $20/mo |
| Neon | Free | $50/mo |
| **Total** | **$5/mo** | **$90/mo** |

## Next Steps

1. Create Neon account and PostgreSQL database
2. Connect Railway to GitHub and deploy backend
3. Connect Vercel to GitHub and deploy frontend
4. Configure GitHub Secrets with database URL
5. Run database migrations
6. Test health endpoints
7. Monitor logs for errors

See `docs/PHASE_9_HOSTING_SERVICE_TOPOLOGY.md` for detailed setup.
