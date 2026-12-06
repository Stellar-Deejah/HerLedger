# Vercel Deployment - Quick Start (5 Minutes)

Fast track to deploy HerLedger on Vercel.

## Prerequisites (2 min)

```bash
# 1. GitHub account
# 2. Vercel account: https://vercel.com (free)
# 3. All changes pushed to main branch
git push origin main
```

## Deploy Frontend (2 min)

### Step 1: Create Vercel Project

1. Go to https://vercel.com/dashboard
2. Click **"Add New" → "Project"**
3. Click **"Import Git Repository"**
4. Select `HerLedger` repository
5. Click **"Import"**

### Step 2: Configure

**Root Directory:**
```
herledger-app/apps/web
```

**Framework:** Next.js (auto-detected)

**Build Command:** (keep default)

**Environment Variables:** Click "Add" and paste:

```env
DATABASE_URL=postgresql://user:pass@neon.neon.tech/herledger
NEXT_PUBLIC_API_URL=https://api.herledger.app/api
JWT_SECRET=generate-random-secret-here
STELLAR_NETWORK=testnet
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_BUSINESS_REGISTRY=contract-address-here
SOROBAN_FINANCIAL_LEDGER=contract-address-here
SOROBAN_ATTESTATION_REGISTRY=contract-address-here
```

### Step 3: Deploy

Click **"Deploy"** button

✅ **Frontend is live!** Check the preview URL

---

## Deploy Documentation (1 min)

### Step 1: Create Second Project

1. Click **"Add New" → "Project"** again
2. Select same `HerLedger` repository
3. Click **"Import"**

### Step 2: Configure

**Root Directory:**
```
herledger-app/apps/docs
```

**Framework:** Next.js

**Environment Variables:** None needed (leave empty)

### Step 3: Deploy

Click **"Deploy"** button

✅ **Docs are live!**

---

## Add Custom Domains (1 min)

### Frontend Domain (www.herledger.app)

1. Go to frontend project → **"Settings" → "Domains"**
2. Click **"Add Domain"**
3. Enter `www.herledger.app`
4. Follow DNS setup (option 1: CNAME, option 2: Vercel Nameservers)

### Documentation Domain (docs.herledger.app)

1. Go to docs project → **"Settings" → "Domains"**
2. Click **"Add Domain"**
3. Enter `docs.herledger.app`
4. Follow DNS setup

---

## Verify Deployment

```bash
# Frontend
curl https://www.herledger.app

# Documentation
curl https://docs.herledger.app

# Check both load correctly
```

---

## Make Changes & Redeploy

**Automatic:** Just push to GitHub main branch

```bash
# Make changes
git add .
git commit -m "feat: new feature"
git push origin main

# Vercel automatically deploys!
# Check status in Vercel Dashboard
```

---

## Environment Variables Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| DATABASE_URL | PostgreSQL connection | `postgresql://user:pass@host/db` |
| NEXT_PUBLIC_API_URL | Backend API URL | `https://api.herledger.app/api` |
| JWT_SECRET | Auth token secret | Random 32+ char string |
| STELLAR_NETWORK | Network choice | `testnet` or `mainnet` |
| SOROBAN_* | Contract addresses | Contract IDs from deployment |

---

## Troubleshooting

### "Build failed"

Check logs:
1. Click **"Deployments"** in Vercel
2. Click failed deployment
3. Check **"Build Logs"** section
4. Fix error locally and push to GitHub

### "Site shows 404"

1. Verify root directory is correct
2. Check environment variables are set
3. Redeploy: Click **"Redeploy"** button

### "Database connection error"

1. Verify DATABASE_URL is correct
2. Check Neon database is running
3. Verify IP allowlist in Neon dashboard

---

## Next Steps

After deployment:
1. ✅ Test all pages load
2. ✅ Test API calls work
3. ✅ Verify Stellar contract calls
4. ✅ Check performance in Analytics
5. ✅ Set up monitoring alerts

---

## Useful Links

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Vercel Documentation:** https://vercel.com/docs
- **Project URL:** https://www.herledger.app (after domain setup)
- **Docs URL:** https://docs.herledger.app (after domain setup)

---

**Time to Production: 5 minutes** ⚡

For detailed guide: See `VERCEL_DEPLOYMENT_GUIDE.md`
