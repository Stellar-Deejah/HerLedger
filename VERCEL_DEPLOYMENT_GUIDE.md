# Vercel Deployment Guide for HerLedger

Complete step-by-step guide to deploy HerLedger to Vercel (frontend and documentation site).

## Overview

HerLedger has two apps to deploy on Vercel:

1. **Frontend Web App** (`herledger-app/apps/web`)
   - Main application at `www.herledger.app`
   - Next.js 16 with React 19
   - Calls backend API on Railway

2. **Documentation Site** (`herledger-app/apps/docs`)
   - Documentation at `docs.herledger.app`
   - Nextra theme with 28 pages
   - Static content, fast CDN

---

## Prerequisites

### Required

- GitHub account with HerLedger repository access
- Vercel account (free tier OK): https://vercel.com
- Domain names (optional, but recommended):
  - `herledger.app` or similar for frontend
  - `docs.herledger.app` for documentation

### Recommended

- Vercel CLI: `npm i -g vercel`
- Node.js 24+ or 22.12+
- pnpm 9.15.9+

---

## Part 1: Deploy Frontend Web App

### Step 1: Connect GitHub Repository to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New" → "Project"**
3. Click **"Import Git Repository"**
4. Search for `HerLedger` repository
5. Click **"Import"**

### Step 2: Configure Project Settings

After importing, Vercel shows configuration screen:

**Framework Preset:** Select **"Next.js"** (should auto-detect)

**Root Directory:** Set to `herledger-app/apps/web`

```
herledger-app/apps/web/
```

**Build Command:** Keep default or use:
```bash
cd ../.. && pnpm install --frozen-lockfile && pnpm build
```

**Output Directory:** Keep default (`.next`)

**Install Command:** Keep as is or use:
```bash
cd ../.. && pnpm install --frozen-lockfile
```

### Step 3: Set Environment Variables

Click **"Environment Variables"** section and add:

```
DATABASE_URL=postgresql://user:pass@neon-prod.neon.tech/herledger
NEXT_PUBLIC_API_URL=https://api.herledger.app/api
JWT_SECRET=<generate-random-secret>
STELLAR_NETWORK=testnet
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_BUSINESS_REGISTRY=<contract-address>
SOROBAN_FINANCIAL_LEDGER=<contract-address>
SOROBAN_ATTESTATION_REGISTRY=<contract-address>
```

**For Production (Mainnet):**
```
STELLAR_NETWORK=mainnet
SOROBAN_RPC_URL=https://soroban-mainnet.stellar.org
HORIZON_URL=https://horizon.stellar.org
```

### Step 4: Deploy

Click **"Deploy"** button at bottom right.

Vercel will:
- Clone repository
- Install dependencies
- Build Next.js app
- Deploy to CDN
- Assign preview URL

**Wait for deployment to complete** (usually 2-3 minutes)

### Step 5: Verify Deployment

1. Click **"Visit"** button to view live site
2. Check homepage loads
3. Test navigation to dashboard
4. Verify API calls work

---

## Part 2: Deploy Documentation Site

### Step 1: Create New Vercel Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New" → "Project"**
3. Click **"Import Git Repository"**
4. Search for `HerLedger` again
5. Click **"Import"** (Vercel can host multiple projects from same repo)

### Step 2: Configure Documentation Project

**Project Name:** Set to `herledger-docs` (or similar)

**Root Directory:** Set to `herledger-app/apps/docs`

```
herledger-app/apps/docs/
```

**Framework:** Select **"Next.js"** (Nextra uses Next.js)

**Build Command:**
```bash
cd ../.. && pnpm install --frozen-lockfile && pnpm --filter @herledger/docs build
```

**Output Directory:** `.next`

**Install Command:**
```bash
cd ../.. && pnpm install --frozen-lockfile
```

### Step 3: Environment Variables (None Needed)

Documentation site doesn't need environment variables.

You can leave this section empty.

### Step 4: Deploy

Click **"Deploy"** button.

Vercel will deploy documentation site (usually 1-2 minutes).

---

## Part 3: Configure Custom Domains

### Add Domain to Frontend (www.herledger.app)

1. In Vercel Dashboard, go to **frontend project**
2. Click **"Settings" → "Domains"**
3. Click **"Add Domain"**
4. Enter `www.herledger.app` (or your domain)
5. Follow DNS configuration instructions

**DNS Records to Add:**

For GoDaddy, Namecheap, or similar registrar:

```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
TTL: 3600
```

Or for Vercel DNS (simpler):
1. Click **"Use Vercel Nameservers"**
2. Update your registrar to use Vercel's nameservers

### Add Domain to Documentation (docs.herledger.app)

1. In Vercel Dashboard, go to **docs project**
2. Click **"Settings" → "Domains"**
3. Click **"Add Domain"**
4. Enter `docs.herledger.app`
5. Add same DNS records (or use Vercel Nameservers)

### Verify DNS

After adding domains, wait 24-48 hours for DNS propagation.

Test with:
```bash
# Frontend
curl https://www.herledger.app

# Documentation
curl https://docs.herledger.app
```

---

## Part 4: Enable HTTPS & Security

### Automatic (Vercel Default)

Vercel automatically:
- ✅ Issues SSL certificate (Let's Encrypt)
- ✅ Renews certificate before expiry
- ✅ Redirects HTTP → HTTPS
- ✅ Sets security headers

**No action needed!**

### Verify HTTPS

1. Visit both sites:
   - https://www.herledger.app
   - https://docs.herledger.app

2. Check SSL certificate:
   - Click lock icon in browser
   - Verify certificate is valid
   - Issued by Let's Encrypt

---

## Part 5: Configure Deployments

### Preview Deployments (Automatic)

Every pull request gets a preview deployment:

```
https://pr-123-herledger.vercel.app
```

**To test a PR:**
1. Create PR with changes
2. Vercel automatically builds preview
3. Click **"Visit Preview"** in PR comments
4. Test changes
5. Merge when ready

### Production Deployments

Pushes to `main` branch automatically deploy to production:

```
main → www.herledger.app
main → docs.herledger.app
```

### Staging (Optional)

Create a `staging` branch for staging deployments:

```bash
git checkout -b staging
git push origin staging
```

Then in Vercel:
1. Go to project **"Settings" → "Git"**
2. Under **"Deployment Branches"**, add:
   - Branch: `staging`
   - Production: OFF (this is staging)
3. Set custom domain: `staging.herledger.app`

---

## Part 6: Environment Management

### Different Environments

#### Testnet (Preview & Staging)

```
STELLAR_NETWORK=testnet
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
DATABASE_URL=postgresql://user:pass@neon-branch.neon.tech/herledger-test
```

#### Production (Mainnet)

```
STELLAR_NETWORK=mainnet
SOROBAN_RPC_URL=https://soroban-mainnet.stellar.org
DATABASE_URL=postgresql://user:pass@neon-prod.neon.tech/herledger
```

### Set Environment by Deployment

In Vercel project settings:

1. Go to **"Settings" → "Environment Variables"**
2. Set variables with scope:
   - **Preview & Development** (pull requests, local)
   - **Production** (main branch)
   - **Staging** (staging branch, if configured)

**Example:**

| Variable | Preview | Production |
|----------|---------|-----------|
| STELLAR_NETWORK | testnet | mainnet |
| DATABASE_URL | neon-branch | neon-prod |
| API_URL | https://api-staging | https://api |

---

## Part 7: Monitoring & Logs

### View Deployment Logs

1. Go to Vercel project
2. Click **"Deployments"** tab
3. Click on deployment to view logs
4. Check **"Build Logs"** for build errors
5. Check **"Runtime Logs"** for API errors

### Common Errors & Solutions

#### "Build failed"

**Check:**
```bash
# In your terminal
cd herledger-app/apps/web
pnpm install --frozen-lockfile
pnpm build
```

**Fix issues locally first, then push to GitHub.**

#### "Cannot find module '@herledger/sdk'"

**Solution:**
Ensure workspace dependencies are correct in `package.json`:

```json
{
  "dependencies": {
    "@herledger/sdk": "workspace:*"
  }
}
```

#### "Database connection refused"

**Check:**
1. Verify DATABASE_URL is correct
2. Check Neon database is running
3. Verify IP allowlist (Neon → Settings → IP Allowlist)
4. Add Vercel IP range (auto-detected or use `0.0.0.0/0` for testing)

#### "STELLAR_PRIVATE_KEY not set"

**Solution:**
Ensure environment variable is set in Vercel:
1. Go to **"Settings" → "Environment Variables"**
2. Add `STELLAR_PRIVATE_KEY`
3. Redeploy

---

## Part 8: Performance Optimization

### Enable Caching

Vercel automatically caches:
- ✅ Static assets (images, CSS, JS)
- ✅ Next.js optimized fonts
- ✅ API responses (with Cache-Control headers)

### Add Cache Headers (Optional)

In `next.config.js`:

```javascript
module.exports = {
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, s-maxage=60, stale-while-revalidate=300',
        },
      ],
    },
  ],
};
```

### Monitor Performance

1. Go to Vercel project
2. Click **"Analytics"** tab
3. View:
   - Core Web Vitals
   - Response times
   - Build times
   - Deployment frequency

---

## Part 9: Security

### Enable Production Protection

1. Go to **"Settings" → "Protection"**
2. Enable:
   - ✅ **Password Protection** (for staging)
   - ✅ **Deployment Protection** (require approval)
   - ✅ **Automatic Skipping** (for docs-only changes)

### Configure CORS

Vercel automatically handles CORS for same-domain requests.

For cross-origin requests, configure in Next.js:

```typescript
// middleware.ts
import { NextResponse } from 'next/server';

export function middleware(request: Request) {
  return NextResponse.next({
    headers: {
      'Access-Control-Allow-Origin': 'https://herledger.app',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
```

### Rotate Secrets

Regularly rotate:
- `JWT_SECRET`
- `STELLAR_PRIVATE_KEY`
- API keys
- Database passwords

**Steps:**
1. Generate new secret locally
2. Update in Vercel environment
3. Redeploy
4. Remove old secret

---

## Part 10: Deployment Checklist

### Pre-Deployment

- ✅ All tests passing locally
- ✅ No console errors in dev
- ✅ Environment variables configured
- ✅ Database migrations run
- ✅ API endpoints working
- ✅ Stellar contracts deployed to testnet
- ✅ GitHub repository up-to-date

### Deployment Steps

- ✅ Push to GitHub main branch
- ✅ Vercel automatically deploys
- ✅ Wait for deployment to complete
- ✅ Check deployment logs
- ✅ Verify live site works
- ✅ Test API endpoints
- ✅ Check database queries work
- ✅ Verify Stellar contract calls

### Post-Deployment

- ✅ Monitor error logs for 24 hours
- ✅ Check analytics dashboard
- ✅ Verify performance metrics
- ✅ Test user flows end-to-end
- ✅ Check email notifications (if any)
- ✅ Verify backups are running

---

## Part 11: Rollback Procedure

### Rollback to Previous Deployment

If something goes wrong:

1. Go to Vercel **"Deployments"** tab
2. Find previous successful deployment
3. Click **"..."** menu
4. Select **"Promote to Production"**

This instantly reverts to previous version.

### Rollback with Git

If Vercel rollback doesn't work:

```bash
# Find previous commit
git log --oneline -n 10

# Revert to previous commit
git revert <commit-hash>

# Push to GitHub (Vercel auto-deploys)
git push origin main
```

---

## Part 12: Advanced Configuration

### Configure Build Cache

For faster builds, Vercel caches:
- Node modules
- Build artifacts
- API responses

**To invalidate cache:**
```bash
# Redeploy with cache bypass
vercel deploy --prod --no-cache
```

Or in Vercel UI:
1. Go to **"Deployments"**
2. Click **"Redeploy"** (not normal deploy)

### Add Custom Headers

In `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Custom-Header",
          "value": "HerLedger"
        },
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains"
        }
      ]
    }
  ]
}
```

### Configure Redirects

In `vercel.json`:

```json
{
  "redirects": [
    {
      "source": "/old-page",
      "destination": "/new-page",
      "permanent": true
    }
  ]
}
```

### Configure Rewrites

In `vercel.json`:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://api.herledger.app/api/:path*"
    }
  ]
}
```

---

## Part 13: CLI Deployment (Alternative)

### Install Vercel CLI

```bash
npm install -g vercel
```

### Login to Vercel

```bash
vercel login
```

### Deploy Frontend

```bash
cd herledger-app/apps/web
vercel deploy --prod
```

### Deploy Docs

```bash
cd herledger-app/apps/docs
vercel deploy --prod
```

### View Logs

```bash
vercel logs <project-name>
```

### Configure Environment

```bash
vercel env pull .env.local
```

---

## Part 14: Troubleshooting

### "Build failed: Dependencies not found"

**Solution:**
```bash
# Ensure all dependencies are listed
cd herledger-app
pnpm install --frozen-lockfile

# Commit lock file
git add pnpm-lock.yaml
git commit -m "chore: update pnpm lock"
git push origin main
```

### "Memory limit exceeded during build"

**Solution:**
1. Optimize build
2. Split code into smaller bundles
3. Use Vercel Pro for more memory

### "Site returns 404"

**Solution:**
1. Check root directory is set correctly in Vercel
2. Verify `public/index.html` or Next.js app exists
3. Check build command is correct

### "API calls timeout"

**Solution:**
1. Increase timeout in Vercel settings
2. Check backend (Railway) is running
3. Verify DATABASE_URL is correct

### "CORS errors in browser"

**Solution:**
1. Add backend domain to CORS allowlist
2. Configure headers in `next.config.js`
3. Check API calls use correct domain

---

## Part 15: Monitoring After Deployment

### Set Up Alerts

1. Go to Vercel **"Settings" → "Notifications"**
2. Enable email alerts for:
   - Deployment failed
   - Function error rate high
   - Performance degradation

### Monitor Logs

**Vercel Functions Logs:**
1. Go to **"Analytics"** tab
2. View function execution logs
3. Check error rates

**Browser Console:**
1. Open browser developer tools (F12)
2. Check console for errors
3. Monitor network tab for failed requests

### Performance Monitoring

```bash
# Check Core Web Vitals
# In Vercel Dashboard → Analytics

# Metrics:
# - Largest Contentful Paint (LCP) < 2.5s
# - First Input Delay (FID) < 100ms
# - Cumulative Layout Shift (CLS) < 0.1
```

---

## Summary: Quick Deploy Steps

### For Frontend (www.herledger.app)

```bash
# 1. Push to GitHub
git add .
git commit -m "feat: add new feature"
git push origin main

# 2. Vercel automatically deploys
# 3. Check https://www.herledger.app
```

### For Documentation (docs.herledger.app)

```bash
# 1. Same as above, Vercel handles both
# 2. Check https://docs.herledger.app
```

### Monitor Both

1. Vercel Dashboard → Deployments
2. Check deployment status
3. View logs if needed
4. Rollback if needed

---

## Maintenance

### Weekly

- Monitor error logs
- Check performance metrics
- Review deployment frequency

### Monthly

- Update dependencies
- Review security alerts
- Optimize performance
- Backup configuration

### Quarterly

- Security audit
- Performance review
- Upgrade Node.js version
- Update Next.js version

---

## Support

- **Vercel Docs:** https://vercel.com/docs
- **Next.js Docs:** https://nextjs.org/docs
- **GitHub Issues:** https://github.com/Stellar-Deejah/HerLedger/issues
- **Vercel Support:** https://vercel.com/support

---

**Last Updated:** January 2025  
**Status:** Production Ready  
**Version:** 1.0
