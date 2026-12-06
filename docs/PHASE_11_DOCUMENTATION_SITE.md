# Phase 11: Documentation Site

## Objective

Build a comprehensive documentation site with API reference, deployment runbooks, architecture guides, and FAQ for HerLedger users and developers.

---

## 1. Documentation Site Platform Choice

### Selection: Nextra (Recommended for MVP)

**Why Nextra**:
- ✅ Next.js-based (integrates with existing tech stack)
- ✅ MDX support (embedded React components in markdown)
- ✅ GitHub-flavored markdown
- ✅ Full-text search included
- ✅ Dark mode built-in
- ✅ Zero config deployment to Vercel
- ✅ Fast build times

**Alternative: GitBook**:
- ✅ Polished UI, great for non-technical users
- ❌ Limited customization
- ❌ Separate deployment (not in monorepo)
- ❌ Less developer-focused

**Decision**: Nextra for HerLedger (developer-first project)

---

## 2. Documentation Structure

### 2.1 Site Hierarchy

```
docs.herledger.app/
├── Getting Started
│   ├── Overview
│   ├── Quick Start (5 min)
│   ├── Installation
│   └── First Business Registration
├── Core Concepts
│   ├── Business Reputation
│   ├── Verifiable Credentials
│   ├── Event Lifecycle
│   ├── Attestations
│   └── Dispute Resolution
├── Architecture
│   ├── System Overview
│   ├── Smart Contracts
│   │   ├── BusinessRegistry
│   │   ├── FinancialLedger
│   │   └── AttestationRegistry
│   ├── Database Schema
│   ├── API Design
│   └── Security Model
├── API Reference
│   ├── REST Endpoints
│   │   ├── Authentication
│   │   ├── Businesses
│   │   ├── Transactions
│   │   ├── Attestations
│   │   ├── Disputes
│   │   └── Admin
│   ├── OpenAPI Spec (interactive)
│   └── Error Codes
├── Deployment
│   ├── Local Development
│   ├── Testnet
│   ├── Mainnet
│   ├── Hosting Setup
│   │   ├── Vercel (Frontend)
│   │   ├── Railway (Backend)
│   │   └── Neon (Database)
│   ├── Database Migrations
│   ├── Troubleshooting
│   └── Monitoring
├── Contributing
│   ├── Development Setup
│   ├── Coding Standards
│   ├── Testing Guide
│   ├── Review Process
│   └── Roadmap
├── FAQ
│   ├── General Questions
│   ├── Technical Questions
│   ├── Deployment Questions
│   └── Stellar Integration
├── Glossary
│   ├── Blockchain Terms
│   ├── Web3 Terms
│   └── HerLedger-Specific
└── Resources
    ├── Stellar Documentation
    ├── Soroban Guides
    ├── Community Links
    └── Support Channels
```

### 2.2 Pages to Create

**Getting Started**:
- `docs/pages/getting-started/overview.mdx`
- `docs/pages/getting-started/quickstart.mdx`
- `docs/pages/getting-started/installation.mdx`

**Core Concepts**:
- `docs/pages/concepts/reputation.mdx`
- `docs/pages/concepts/credentials.mdx`
- `docs/pages/concepts/lifecycle.mdx`

**Architecture** (from existing docs):
- `docs/pages/architecture/overview.mdx`
- `docs/pages/architecture/contracts.mdx`
- `docs/pages/architecture/database.mdx`
- `docs/pages/architecture/api.mdx`
- `docs/pages/architecture/security.mdx`

**API Reference** (from OpenAPI):
- `docs/pages/api/index.mdx`
- `docs/pages/api/businesses.mdx`
- `docs/pages/api/transactions.mdx`
- `docs/pages/api/attestations.mdx`

**Deployment**:
- `docs/pages/deployment/local.mdx`
- `docs/pages/deployment/testnet.mdx`
- `docs/pages/deployment/mainnet.mdx`
- `docs/pages/deployment/platforms.mdx` (from DEPLOYMENT_PLATFORMS.md)
- `docs/pages/deployment/troubleshooting.mdx` (from CI_TROUBLESHOOTING.md)

---

## 3. Implementation Plan

### Phase 11.1: Nextra Setup (1 day)

**Step 1**: Create Nextra documentation site

```bash
# In HerLedger root or as separate next-docs/ folder

# Option A: Monorepo (simpler)
cd herledger-app/apps
pnpm create next-app@latest docs-next -- --typescript

# Option B: Separate directory
mkdir herledger-docs
cd herledger-docs
pnpm create next-app@latest . -- --typescript
```

**Step 2**: Configure Nextra

```bash
pnpm add nextra nextra-theme-docs react-dom
```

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

**Step 3**: Create theme config

```jsx
// theme.config.jsx
export default {
  logo: <span>HerLedger</span>,
  project: {
    link: 'https://github.com/Stellar-Deejah/HerLedger'
  },
  docsRepositoryBase: 'https://github.com/Stellar-Deejah/HerLedger/blob/main/docs',
  footer: {
    text: 'HerLedger © 2024 • Built on Stellar Network'
  },
  primaryHue: { light: 200, dark: 200 }, // Blue
  primarySaturation: { light: 100, dark: 100 },
};
```

### Phase 11.2: Content Migration (3-5 days)

**Step 1**: Extract content from existing docs

```bash
# From:
# - docs/PHASE_*.md (architecture details)
# - DEPLOYMENT_PLATFORMS.md
# - CI_TROUBLESHOOTING.md
# - CONTRIBUTING.md
# - README.md (sections)
# - herledger-app/.env.example (config reference)
# - Prisma schema (database reference)
# - OpenAPI spec (API reference)
```

**Step 2**: Convert to Nextra format (MDX)

Existing markdown → MDX with frontmatter:

```mdx
---
title: Smart Contracts
description: HerLedger contract architecture and design
---

# Smart Contracts

## Overview
...
```

**Step 3**: Create interactive components

**API Explorer** (interactive):
```mdx
import { APIExplorer } from '@/components/api-explorer'

<APIExplorer spec="/api/openapi.json" />
```

**Contract Reference** (from ABI):
```mdx
import { ContractReference } from '@/components/contract-ref'

<ContractReference contract="BusinessRegistry" />
```

**Deployment Checklist**:
```mdx
import { Checklist } from '@/components/checklist'

<Checklist
  items={[
    'Install Node.js 24.x',
    'Install PostgreSQL 16',
    'Clone repository',
    'Run pnpm install'
  ]}
/>
```

### Phase 11.3: Search & Navigation (1-2 days)

**Full-Text Search** (Nextra built-in):
- Automatic indexing of all pages
- Fast client-side search
- No backend required

**Navigation** (auto-generated from folder structure):
- Sidebar navigation
- Breadcrumbs
- Previous/Next buttons

### Phase 11.4: Deployment (1 day)

**Deploy to Vercel** (zero-config):

```bash
# 1. Push docs-next/ to GitHub
# 2. Go to Vercel
# 3. Import repository
# 4. Configure root directory: docs-next/ (if separate repo)
# 5. Deploy

# Results in:
# - docs.herledger.app (production)
# - docs-pr-123.vercel.app (PR previews)
```

---

## 4. Documentation Content

### 4.1 Getting Started Pages

**overview.mdx**: 
- What is HerLedger?
- Who is it for?
- What problems does it solve?
- Key features

**quickstart.mdx**:
- 5-minute setup guide
- Register a business
- View transactions
- Verify attestation

**installation.mdx**:
- Clone repository
- Install dependencies
- Configure environment
- Run locally

### 4.2 Core Concepts Pages

**reputation.mdx**:
- What is business reputation?
- Why it matters
- How HerLedger captures it
- Examples

**credentials.mdx**:
- Verifiable credentials on-chain
- Attestation model
- Trust levels
- Verification

**lifecycle.mdx**:
- Event states: Pending → Verified → Disputed → Revoked
- State transitions
- Who can change state
- Auditability

### 4.3 Architecture Pages

**overview.mdx**:
- System diagram
- Component descriptions
- Data flow
- Trust model

**contracts.mdx** (from PHASE_6):
- BusinessRegistry contract
- FinancialLedger contract
- AttestationRegistry contract
- Contract methods and permissions

**database.mdx**:
- Schema overview
- Key tables
- Relationships
- Indices

**api.mdx**:
- REST endpoints overview
- Authentication model
- Rate limiting
- Error handling

**security.mdx** (from SECURITY.md):
- Security model
- Threat model
- Mitigations
- Best practices

### 4.4 API Reference Pages

**index.mdx**:
- API overview
- Base URL
- Authentication
- Error codes

**businesses.mdx**:
- GET /api/v1/businesses
- POST /api/v1/business/register
- GET /api/v1/business/:id
- etc.

**transactions.mdx**:
- GET /api/v1/activity/recent
- GET /api/v1/activity/summary
- GET /api/v1/activity/export
- etc.

**attestations.mdx**:
- GET /api/v1/attestations
- POST /api/v1/attestations
- GET /api/v1/attestations/:id
- etc.

**OpenAPI Reference**:
- Interactive Swagger UI
- Try it out feature
- Schema browser

### 4.5 Deployment Pages

**local.mdx** (from Phase 8):
- Prerequisites
- Database setup
- Environment variables
- Running locally
- Troubleshooting

**testnet.mdx**:
- Testnet setup
- Contract deployment
- Testing procedures
- Faucet links

**mainnet.mdx**:
- Mainnet readiness checklist
- Contract deployment
- Verification steps
- Production considerations

**platforms.mdx** (from DEPLOYMENT_PLATFORMS.md):
- Vercel setup
- Railway setup
- Neon setup
- Configuration

**troubleshooting.mdx** (from CI_TROUBLESHOOTING.md):
- Common issues
- Debugging steps
- Error messages
- Support resources

### 4.6 FAQ Page

```mdx
---
title: Frequently Asked Questions
---

## General Questions

### What is HerLedger?
HerLedger is a non-custodial, verifiable financial history...

### Who is HerLedger for?
Women-owned businesses that...

### How does HerLedger work?
1. Register business with on-chain wallet
2. Transactions are captured and indexed
3. Attesters verify transactions
4. History is verifiable and portable

## Technical Questions

### What blockchain does HerLedger use?
HerLedger is built on Stellar Network using Soroban smart contracts.

### Is my data private?
Transactions are public (Stellar is public blockchain), but...

### Can I export my data?
Yes, via GET /api/v1/activity/export endpoint.

## Deployment Questions

### How much does it cost to deploy?
MVP tier: $5-15/month using free tiers.

### Can I use my own database?
Yes, configure DATABASE_URL in environment variables.

## Stellar Integration

### Can I use HerLedger with other Stellar apps?
Yes, all transactions are on Stellar Network.

### How do I get Stellar test funds?
Use Stellar Testnet Faucet: https://lab.stellar.org/?...
```

### 4.7 Glossary Page

```mdx
---
title: Glossary
---

## Blockchain Terms

**Blockchain**: Distributed ledger technology that records transactions...

**Smart Contract**: Self-executing code on the blockchain...

**WASM**: WebAssembly bytecode format...

## Web3 Terms

**DeFi**: Decentralized Finance...

**Non-Custodial**: User retains control of private keys...

## HerLedger-Specific

**Business Profile**: On-chain registration of a business...

**Financial Event**: A transaction indexed by HerLedger...

**Attestation**: Third-party verification of a transaction...

**Attestor**: Accredited organization that issues attestations...
```

---

## 5. MDX Components to Build

### APIExplorer Component

```mdx
import { OpenAPI } from '@stoplight/elements'

<OpenAPI apiDefinitionUrl="/api/openapi.json" />
```

### ContractReference Component

```mdx
export const ContractReference = ({ contract }) => (
  <div>
    <h3>{contract}</h3>
    <table>
      <tr>
        <th>Method</th>
        <th>Parameters</th>
        <th>Returns</th>
      </tr>
      {/* Auto-generated from ABI */}
    </table>
  </div>
)
```

### Checklist Component

```mdx
export const Checklist = ({ items }) => (
  <ul>
    {items.map((item, i) => (
      <li key={i}>
        <input type="checkbox" /> {item}
      </li>
    ))}
  </ul>
)
```

### CodeTabs Component

```mdx
import { CodeTabs } from '@/components/code-tabs'

<CodeTabs
  tabs={{
    'cURL': 'curl ...',
    'JavaScript': 'fetch(...)',
    'TypeScript': 'const client = new HerLedgerClient()',
  }}
/>
```

---

## 6. Search & Analytics

### Nextra Search

- Automatic full-text indexing
- Client-side search (no backend)
- Fast and private
- No configuration needed

### Analytics (Optional)

```bash
# Option 1: Vercel Web Analytics (free tier)
# Automatic with Vercel deployment

# Option 2: Plausible Analytics
# Privacy-focused alternative
# Install: npm install next-plausible
```

---

## 7. Deployment Architecture

```
GitHub (docs content in markdown)
        ↓
Push to main
        ↓
GitHub Actions CI
        ↓
Build Nextra site
        ↓
Vercel auto-deploys
        ↓
docs.herledger.app

Also available:
- herledger.app/docs/ (embedded in main site)
- GitHub Pages (backup)
```

---

## 8. Content Maintenance

### Regular Updates

- **Weekly**: Monitor GitHub issues for FAQ additions
- **Monthly**: Update API docs from OpenAPI spec
- **Quarterly**: Review and refresh architecture docs
- **As-needed**: Add deployment notes for new platforms

### Version Control

```bash
# Docs version matches app version
# /docs/v1.0/ 
# /docs/v1.1/
# etc.

# Evergreen docs
# /docs/ (always latest)
```

---

## 9. Metrics for Success

- ✅ All architecture documented
- ✅ All API endpoints documented
- ✅ Deployment runbooks complete
- ✅ Search functional (full-text)
- ✅ Mobile-responsive
- ✅ Dark mode working
- ✅ < 2 second page loads
- ✅ 90+ Lighthouse score

---

## 10. Known Limitations

**Phase 11 does NOT include**:
- ❌ Video tutorials (Phase 12+)
- ❌ Interactive contracts simulator
- ❌ Community forum
- ❌ Blog

---

## 11. Next: Phase 12 (Submission Package)

Phase 12 will add:
1. Wave submission links and descriptions
2. Demo video recording
3. Team bios and testimonials
4. Impact metrics and case studies
5. Release notes and changelog

**Estimated duration**: 2-3 days

---

## Implementation Timeline

| Task | Duration | Notes |
|------|----------|-------|
| Nextra setup | 1 day | Zero-config, quick |
| Content migration | 3-5 days | Largest chunk |
| Component building | 1-2 days | Interactive features |
| Search & UI polish | 1 day | Refinement |
| Deploy & test | 1 day | Vercel deployment |
| **Total** | **7-10 days** | Flexible based on scope |

---

## Verification Checklist

- [ ] ✅ Nextra site created and deployed
- [ ] ✅ All pages migrated from markdown
- [ ] ✅ Search functional
- [ ] ✅ OpenAPI interactive explorer working
- [ ] ✅ Dark mode enabled
- [ ] ✅ Mobile responsive
- [ ] ✅ 90+ Lighthouse score
- [ ] ✅ No broken links
- [ ] ✅ Fast page loads (< 2s)
- [ ] ✅ Domain configured (docs.herledger.app)

---

## Summary

**Phase 11 provides**:
- ✅ Comprehensive documentation site
- ✅ Full API reference with interactive explorer
- ✅ Architecture guides and security docs
- ✅ Deployment runbooks for all platforms
- ✅ FAQ and glossary
- ✅ Full-text search
- ✅ Mobile and dark mode support

**Ready for**: Phase 12 (Submission Package)

**Timeline**: On track for 15-day submission-ready completion (may extend to 20-25 days with documentation scope)
