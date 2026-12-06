# Phase 11 Implementation Guide: Documentation Site

## Quick Start

This guide walks you through building the Nextra documentation site for HerLedger.

---

## Step 1: Create Nextra Project

```bash
# Navigate to workspace root
cd /path/to/HerLedger

# Create new Nextra app
pnpm create next-app@latest docs-next -- --typescript --tailwind

# Or if you prefer to add to existing monorepo:
cd herledger-app/apps
pnpm create next-app@latest docs-next -- --typescript --tailwind
```

## Step 2: Install Nextra

```bash
cd docs-next

# Install Nextra and theme
pnpm add nextra nextra-theme-docs react-dom

# Or add to existing Next.js project
pnpm add nextra nextra-theme-docs
```

## Step 3: Configure Next.js

**Update `next.config.js`**:

```javascript
const withNextra = require('nextra')({
  theme: 'nextra-theme-docs',
  themeConfig: './theme.config.jsx',
});

module.exports = withNextra({
  reactStrictMode: true,
});
```

## Step 4: Create Theme Configuration

**Create `theme.config.jsx`**:

```jsx
export default {
  logo: <span>HerLedger</span>,
  project: {
    link: 'https://github.com/Stellar-Deejah/HerLedger'
  },
  docsRepositoryBase: 'https://github.com/Stellar-Deejah/HerLedger/blob/main/docs-next',
  footer: {
    text: 'HerLedger © 2024 • Built on Stellar Network',
  },
  search: {
    placeholder: 'Search documentation...',
  },
  navigation: true,
  primaryHue: { light: 200, dark: 200 }, // Blue
  primarySaturation: { light: 100, dark: 100 },
};
```

## Step 5: Create Directory Structure

```bash
cd pages

# Create all directories
mkdir -p getting-started
mkdir -p concepts
mkdir -p architecture
mkdir -p api
mkdir -p deployment
mkdir -p contributing
mkdir -p resources
```

## Step 6: Create Page Files

### Getting Started

**pages/getting-started/index.mdx**:
```mdx
---
title: Getting Started
description: Quick start guide for HerLedger
---

# Getting Started with HerLedger

Welcome to HerLedger...
```

**pages/getting-started/installation.mdx**:
```mdx
---
title: Installation
description: Set up HerLedger locally
---

# Installation

## Prerequisites
...
```

### Core Concepts

**pages/concepts/index.mdx**
**pages/concepts/reputation.mdx**
**pages/concepts/credentials.mdx**
**pages/concepts/lifecycle.mdx**

### Architecture

**pages/architecture/index.mdx**
**pages/architecture/contracts.mdx**
**pages/architecture/database.mdx**
**pages/architecture/api.mdx**
**pages/architecture/security.mdx**

### API Reference

**pages/api/index.mdx** - Overview
**pages/api/businesses.mdx** - Business endpoints
**pages/api/transactions.mdx** - Transaction endpoints
**pages/api/attestations.mdx** - Attestation endpoints

### Deployment

**pages/deployment/local.mdx** - Local setup
**pages/deployment/testnet.mdx** - Testnet deployment
**pages/deployment/mainnet.mdx** - Mainnet deployment
**pages/deployment/platforms.mdx** - Platform setup (Vercel, Railway, Neon)

### Contributing

**pages/contributing/index.mdx** - Contributing guidelines
**pages/contributing/development.mdx** - Development setup
**pages/contributing/testing.mdx** - Testing guide

### Resources

**pages/resources/faq.mdx** - FAQ
**pages/resources/glossary.mdx** - Glossary
**pages/resources/external-links.mdx** - External resources

## Step 7: Populate Content

### From Existing Documentation

Pull content from:
- `docs/PHASE_5_CONTRACT_SPECIFICATION.md` → Architecture pages
- `docs/PHASE_8_DEPLOYMENT_TOPOLOGY.md` → Deployment pages
- `CONTRIBUTING.md` → Contributing pages
- `DEPLOYMENT_PLATFORMS.md` → Platform setup
- `CI_TROUBLESHOOTING.md` → Troubleshooting
- README.md → Getting started

### Convert Markdown to MDX

Add frontmatter to each file:

```mdx
---
title: Page Title
description: Short description for search
---

# Page Title

[Rest of content...]
```

## Step 8: Add Interactive Components

### Create components directory

```bash
mkdir -p components
```

### APIExplorer Component

**components/APIExplorer.tsx**:
```typescript
import React from 'react';

export const APIExplorer = ({ endpoint, method, description }) => (
  <div className="border rounded-lg p-4 bg-gray-50">
    <h3>{method} {endpoint}</h3>
    <p>{description}</p>
  </div>
);
```

### Use in MDX

```mdx
import { APIExplorer } from '@/components/APIExplorer'

<APIExplorer 
  endpoint="/api/v1/businesses" 
  method="GET" 
  description="List all registered businesses"
/>
```

## Step 9: Configure Deployment

### Add to package.json

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "export": "next export"
  }
}
```

### Create vercel.json (if separate repo)

```json
{
  "buildCommand": "pnpm build",
  "devCommand": "pnpm dev",
  "installCommand": "pnpm install --frozen-lockfile",
  "framework": "nextjs"
}
```

## Step 10: Deploy to Vercel

```bash
# Option 1: GitHub integration (recommended)
# 1. Push to GitHub
# 2. Go to vercel.com
# 3. Import GitHub project
# 4. Deploy

# Option 2: Vercel CLI
pnpm add -g vercel
vercel --prod
```

---

## Content Migration Checklist

- [ ] Getting Started pages (overview, quickstart, installation)
- [ ] Core Concepts pages (reputation, credentials, lifecycle)
- [ ] Architecture pages (overview, contracts, database, API, security)
- [ ] API Reference pages (overview, endpoints by category)
- [ ] Deployment pages (local, testnet, mainnet, platforms)
- [ ] Contributing pages (guidelines, setup, testing)
- [ ] Resources pages (FAQ, glossary, external links)
- [ ] Interactive components added
- [ ] Search configured and tested
- [ ] Dark mode tested
- [ ] Mobile responsive tested

---

## Deployment Checklist

- [ ] All pages created and populated
- [ ] All links working (internal and external)
- [ ] Search functional
- [ ] Dark mode working
- [ ] Mobile responsive
- [ ] Lighthouse score > 90
- [ ] No broken images
- [ ] Code blocks syntax highlighted
- [ ] Deployed to Vercel
- [ ] Domain configured (docs.herledger.app)

---

## Timeline

| Task | Days | Cumulative |
|------|------|-----------|
| Setup Nextra | 0.5 | 0.5 |
| Create structure | 0.5 | 1 |
| Migrate content | 3-4 | 4-5 |
| Add components | 1 | 5-6 |
| Polish & test | 1-2 | 6-8 |
| Deploy & verify | 1 | 7-9 |
| **Total** | **7-9 days** | — |

---

## Commands Reference

```bash
# Development
pnpm dev              # Start dev server (http://localhost:3000)

# Building
pnpm build            # Build for production
pnpm start            # Start production server

# Testing
pnpm lint             # Lint code
pnpm typecheck        # TypeScript check

# Deployment
vercel --prod         # Deploy to Vercel production
vercel                # Deploy preview
```

---

## Tips & Tricks

### Search Indexing
- Nextra indexes all pages automatically
- No configuration needed
- Search is client-side (private)

### Code Highlighting
```mdx
import { CodeTabs } from '@/components/code-tabs'

<CodeTabs
  tabs={{
    bash: 'npm install herledger',
    pnpm: 'pnpm add herledger',
    yarn: 'yarn add herledger'
  }}
/>
```

### Callouts
```mdx
> **Note**: This is important information

> **Warning**: Be careful here

> **Info**: Additional context
```

### Image Optimization
```mdx
![Architecture Diagram](/images/architecture.png)
```

### Analytics (Optional)
```javascript
// Add to theme.config.jsx
export default {
  // ... other config
  analytics: {
    provider: 'vercel',
  },
};
```

---

## Troubleshooting

### Build fails: "Cannot find module"
```bash
# Clean install
rm -rf node_modules .next
pnpm install
pnpm build
```

### Search not working
- Ensure all pages have frontmatter with title/description
- Run build: `pnpm build`
- Restart dev server

### Dark mode not working
- Check theme.config.jsx has primaryHue setting
- Clear browser cache
- Restart dev server

---

## Success Criteria

✅ All 50+ pages created
✅ Searchable by keyword
✅ Mobile responsive
✅ Dark mode working
✅ < 2 second page load
✅ 90+ Lighthouse score
✅ Deployed to docs.herledger.app
✅ All internal links working
✅ Code syntax highlighting
✅ Interactive API explorer

---

## Next Phase

Once Phase 11 is complete, proceed to Phase 12 (Submission Package):
- Record demo video (3-5 min)
- Assemble project descriptions
- Collect impact metrics
- Submit to SDF Wave program
