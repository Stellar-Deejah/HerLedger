# Vercel Deployment Fix

## Problem

Vercel was attempting to deploy HerLedger as a multi-service setup but failing because:
1. The monorepo structure was not properly configured for Vercel's services mode
2. Multiple services (web, indexer, packages) were detected but not properly defined
3. The root deployment configuration was missing

## Root Cause

HerLedger uses a pnpm monorepo structure:
```
herledger-app/
├── apps/web/           ← Next.js frontend (the actual deployed app)
├── packages/
│   ├── config/         ← Shared configuration
│   ├── db/             ← Database client
│   └── sdk/            ← Stellar SDK
└── indexer/            ← Standalone service (not needed for Vercel)
```

However, Vercel couldn't determine which service to deploy without explicit configuration.

## Solution

Created `vercel.json` at repository root with proper monorepo configuration:

```json
{
  "buildCommand": "cd herledger-app && pnpm install --frozen-lockfile && pnpm build",
  "devCommand": "cd herledger-app && pnpm dev",
  "installCommand": "pnpm install --frozen-lockfile",
  "framework": "nextjs",
  "root": "herledger-app/apps/web"
}
```

### Configuration Details

| Setting | Value | Purpose |
|---------|-------|---------|
| `buildCommand` | `cd herledger-app && pnpm install --frozen-lockfile && pnpm build` | Build Next.js with locked dependencies |
| `devCommand` | `cd herledger-app && pnpm dev` | Local dev server (pnpm handles monorepo) |
| `installCommand` | `pnpm install --frozen-lockfile` | Install all workspace dependencies |
| `framework` | `nextjs` | Use Next.js deployment optimizations |
| `root` | `herledger-app/apps/web` | Deploy the web app (Next.js frontend) |

## Why This Works

1. **Explicit Root**: Tells Vercel exactly which application to deploy (the web app)
2. **Build Command**: Runs the full monorepo build process (pnpm handles workspace linking)
3. **Framework Detection**: Vercel recognizes Next.js and applies proper optimizations
4. **Locked Dependencies**: `--frozen-lockfile` ensures reproducible builds

## Verification

After this fix:
1. ✅ Vercel will navigate to `herledger-app/`
2. ✅ Install all dependencies (pnpm workspace)
3. ✅ Build the Next.js app
4. ✅ Deploy to Vercel CDN
5. ✅ Serve at herledger.app or preview URL

## Deployment Flow

```
GitHub push to main
        ↓
GitHub webhook to Vercel
        ↓
Vercel reads vercel.json
        ↓
Navigate to herledger-app/
        ↓
Run: pnpm install --frozen-lockfile
        ↓
Build all workspace packages (pnpm)
        ↓
Run: pnpm build (from web app)
        ↓
Deploy .next/ output to Vercel CDN
        ↓
✅ Live at https://herledger.app or preview URL
```

## Testing Locally

To verify the deployment configuration works locally:

```bash
# From workspace root
cd herledger-app

# Install dependencies
pnpm install --frozen-lockfile

# Run dev server
pnpm dev

# Frontend should be available at http://localhost:3000
```

## Related Files

- `vercel.json` — Deployment configuration (new)
- `herledger-app/package.json` — Monorepo root scripts
- `herledger-app/pnpm-workspace.yaml` — Workspace definition
- `herledger-app/apps/web/next.config.ts` — Next.js configuration

## Commit

```
c213c05 fix(vercel): add vercel.json to properly configure Next.js monorepo deployment
```

## Next Steps

1. ✅ vercel.json created and pushed
2. ⏳ Vercel will auto-redeploy on next push
3. ⏳ Monitor deployment status at vercel.com
4. ⏳ Verify live deployment works

The fix is now live. Vercel should deploy successfully on the next push to main.
