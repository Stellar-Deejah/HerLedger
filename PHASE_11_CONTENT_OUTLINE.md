# Phase 11 Content Outline: Documentation Site Pages

Complete page-by-page content breakdown for the Nextra documentation site.

---

## Table of Contents

- [Getting Started](#getting-started)
- [Core Concepts](#core-concepts)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Resources](#resources)

---

## Getting Started

### pages/getting-started/index.mdx
**Title**: Getting Started
**Description**: Quick introduction to HerLedger

**Content**:
1. What is HerLedger? (paragraph)
2. Who is it for? (bullet list)
3. What problems does it solve? (bullet list)
4. Key features (3-5 features with descriptions)
5. 5-minute quickstart link
6. Next steps

**Length**: 300-400 words

### pages/getting-started/quickstart.mdx
**Title**: 5-Minute Quickstart
**Description**: Get HerLedger running in 5 minutes

**Content**:
1. Prerequisites (Node.js 24, pnpm, PostgreSQL)
2. Clone repository (command)
3. Install dependencies (command)
4. Set environment variables (copy .env.example)
5. Start dev server (command)
6. Access frontend (URL)
7. Register a business (walkthrough)
8. View your dashboard (screenshot)
9. Next: First transaction

**Length**: 200-300 words + 5 code blocks

### pages/getting-started/installation.mdx
**Title**: Installation & Setup
**Description**: Detailed setup instructions for local development

**Content**:
1. Prerequisites (detailed)
   - Node.js 24+ (or 22.12, 20.19)
   - pnpm 9.15.9+
   - PostgreSQL 16+
   - Git

2. Option A: Local PostgreSQL (platform-specific)
   - macOS (Homebrew)
   - Linux (apt/yum)
   - Windows (download link)

3. Option B: Docker PostgreSQL (all platforms)
   - Docker installation
   - docker-compose.yml example
   - Start command

4. Clone Repository
   - SSH command
   - HTTPS command
   - GitHub fork option

5. Install Dependencies
   - `pnpm install --frozen-lockfile`
   - `pnpm db:generate`

6. Configure Environment
   - `cp .env.example .env.local`
   - Edit DATABASE_URL
   - Edit STELLAR_NETWORK
   - Validate: `pnpm env:validate`

7. Start Development Server
   - `pnpm dev`
   - Frontend URL
   - API URL

8. Verify Installation
   - GET /api/health
   - Expected response

9. Next Steps

**Length**: 500-700 words + 10 code blocks

---

## Core Concepts

### pages/concepts/index.mdx
**Title**: Core Concepts
**Description**: Fundamental concepts behind HerLedger

**Content**:
1. Overview of core concepts
2. Navigation to child pages
3. Learning path suggestions

### pages/concepts/reputation.mdx
**Title**: Business Reputation
**Description**: How HerLedger captures and verifies business reputation

**Content**:
1. What is business reputation?
2. Why it matters for emerging markets
3. Traditional credit gaps
4. HerLedger's approach
5. Example: Amara's journey
6. Types of events captured
7. Privacy model
8. Data ownership

**Sources**: 
- README.md "Executive Summary"
- Phase 1-3 research
- Phase 5 specification

**Length**: 600-800 words

### pages/concepts/credentials.mdx
**Title**: Verifiable Credentials
**Description**: On-chain attestations and verifiable credentials

**Content**:
1. What are verifiable credentials?
2. On-chain attestations explained
3. Types of attestations
4. Attestation lifecycle
5. Trust levels and ratings
6. Verification process
7. Use cases
8. Standards compliance (W3C VC format, if applicable)

**Length**: 500-700 words

### pages/concepts/lifecycle.mdx
**Title**: Event Lifecycle
**Description**: The lifecycle of financial events in HerLedger

**Content**:
1. Event states (Pending → Verified → Disputed → Revoked)
2. State transition diagram (ASCII or SVG)
3. Each state explained:
   - Pending: Transaction captured, awaiting verification
   - Verified: Confirmed by attester or time passed
   - Disputed: Business flagged as incorrect
   - Revoked: Marked for audit but never deleted
4. Who can change state?
5. Immutability guarantees
6. Auditability benefits
7. Example flow

**Length**: 400-600 words + diagram

---

## Architecture

### pages/architecture/index.mdx
**Title**: Architecture Overview
**Description**: HerLedger system architecture and design

**Content**:
1. System diagram (ASCII or SVG)
2. Component descriptions:
   - Frontend (Vercel/Next.js)
   - Backend (Railway/Fastify)
   - Database (Neon/PostgreSQL)
   - Smart Contracts (Stellar/Soroban)
3. Data flow
4. Trust model
5. Links to detailed pages

**Length**: 300-400 words + diagram

### pages/architecture/contracts.mdx
**Title**: Smart Contracts
**Description**: Soroban smart contract architecture (25 functions documented)

**Content**:
1. Contract overview
2. Contract languages (Rust)
3. The 3 contracts:
   - **BusinessRegistry**
     - Functions: register_business, get_business, update_metadata
     - Invariants: 1 owner → 1 business
     - Security: multi-sig support
   - **FinancialLedger**
     - Functions: register_event, verify_event, dispute_event, revoke_event
     - Supported assets whitelist
     - Event lifecycle enforcement
   - **AttestationRegistry**
     - Functions: register_attester, issue_attestation, revoke_attestation
     - Signature verification
     - Multi-sig attestations

4. Function reference table (from Phase 5)
5. Deployment addresses (testnet + mainnet)
6. Verifying contract behavior

**Sources**: Phase 5 Contract Specification

**Length**: 800-1000 words + reference tables

### pages/architecture/database.mdx
**Title**: Database Schema
**Description**: PostgreSQL database schema and relationships

**Content**:
1. Schema overview
2. Key tables:
   - users (user accounts)
   - sessions (auth sessions)
   - business_profiles (registered businesses)
   - financial_events (transactions)
   - attestations (third-party verifications)
   - disputes (disputed events)
3. Relationships diagram (ERD)
4. Important indices
5. Data integrity constraints
6. GDPR/CCPA data handling

**Length**: 600-800 words + ERD diagram

### pages/architecture/api.mdx
**Title**: API Design
**Description**: REST API architecture and design patterns

**Content**:
1. API overview
2. Base URL and versioning
3. Authentication (bearer tokens, API keys)
4. Rate limiting
5. Error handling
6. Response format
7. Pagination
8. Filtering and sorting
9. CORS configuration
10. API versioning strategy

**Length**: 400-500 words

### pages/architecture/security.mdx
**Title**: Security Architecture
**Description**: Security model and threat mitigations

**Content** (from SECURITY.md):
1. Security model overview
2. Threat model
3. Mitigations:
   - Smart contract security
   - Database security
   - API authentication
   - User session security
4. Compliance (GDPR, CCPA, SOC2)
5. Incident response
6. Security audit procedures
7. Vulnerability reporting

**Length**: 700-900 words

---

## API Reference

### pages/api/index.mdx
**Title**: API Reference
**Description**: Complete REST API documentation

**Content**:
1. API overview
2. Quick start (authentication)
3. Base URL and versioning
4. Error codes reference
5. Rate limits
6. Navigation to endpoint categories

### pages/api/businesses.mdx
**Title**: Business Endpoints
**Description**: Endpoints for managing business registrations

**Endpoints**:
```
POST /api/v1/business/register
  - Register new business
  - Parameters: name, wallet, metadata
  - Response: business_id

GET /api/v1/businesses
  - List all businesses (paginated)
  - Parameters: limit, offset, filter
  - Response: businesses array

GET /api/v1/business/:id
  - Get single business
  - Parameters: id
  - Response: business object

PUT /api/v1/business/:id
  - Update business profile
  - Parameters: metadata
  - Response: updated business
```

**Length**: 300-400 words + API specs

### pages/api/transactions.mdx
**Title**: Transaction Endpoints
**Description**: Endpoints for transaction history and activity

**Endpoints**:
```
GET /api/v1/activity/recent
  - Get recent transactions
  - Parameters: limit, business_id
  - Response: transactions array

GET /api/v1/activity/summary
  - Get summary statistics
  - Parameters: period (day/month/year)
  - Response: summary object

GET /api/v1/activity/export
  - Export transactions to CSV
  - Parameters: format, date_range
  - Response: file download
```

**Length**: 300-400 words + API specs

### pages/api/attestations.mdx
**Title**: Attestation Endpoints
**Description**: Endpoints for managing attestations

**Endpoints**:
```
GET /api/v1/attestations
  - List attestations for business
  - Parameters: business_id, status
  - Response: attestations array

POST /api/v1/attestations
  - Issue new attestation
  - Parameters: business_id, event_id, claim
  - Response: attestation_id

GET /api/v1/attestations/:id
  - Get single attestation
  - Parameters: id
  - Response: attestation object

DELETE /api/v1/attestations/:id
  - Revoke attestation
  - Parameters: id
  - Response: success
```

**Length**: 300-400 words + API specs

---

## Deployment

### pages/deployment/local.mdx
**Title**: Local Development
**Description**: Set up and run HerLedger locally

**Content** (from Phase 8):
1. Prerequisites
2. Database setup (local or Docker)
3. Environment variables
4. Install dependencies
5. Run dev server
6. Build verification
7. Running tests
8. Troubleshooting

**Length**: 400-600 words

### pages/deployment/testnet.mdx
**Title**: Testnet Deployment
**Description**: Deploy to Stellar Testnet

**Content**:
1. Prerequisites
2. Create testnet accounts
3. Get test funds
4. Deploy contracts to testnet
5. Verify deployment
6. Run smoke tests
7. Connect frontend to testnet
8. Test workflows
9. Troubleshooting

**Length**: 500-700 words

### pages/deployment/mainnet.mdx
**Title**: Mainnet Deployment
**Description**: Deploy to Stellar Mainnet (production)

**Content** (from Phase 13):
1. Pre-deployment checklist
2. Contract deployment
3. Environment configuration
4. Database setup
5. Backend deployment
6. Frontend deployment
7. Verification
8. Health checks
9. Monitoring

**Length**: 600-800 words

### pages/deployment/platforms.mdx
**Title**: Hosting Platforms
**Description**: Setup guides for Vercel, Railway, and Neon (from Phase 9)

**Content**:
1. Frontend (Vercel)
   - Create account
   - Import repository
   - Configure build
   - Deploy

2. Backend (Railway)
   - Create account
   - New project
   - Configure environment
   - Deploy

3. Database (Neon)
   - Create account
   - Create database
   - Configure backups
   - Connect application

**Length**: 600-800 words + 3 platform guides

---

## Contributing

### pages/contributing/index.mdx
**Title**: Contributing
**Description**: How to contribute to HerLedger

**Content** (from CONTRIBUTING.md):
1. Code of conduct
2. Getting started
3. Contribution types
4. Development workflow
5. Links to detailed guides

**Length**: 300-400 words

### pages/contributing/development.mdx
**Title**: Development Setup
**Description**: Set up your development environment

**Content**:
1. Fork and clone
2. Create feature branch
3. Install dependencies
4. Run tests locally
5. Coding standards
6. Commit messages
7. Push and create PR

**Length**: 300-400 words

### pages/contributing/testing.mdx
**Title**: Testing Guide
**Description**: Write and run tests

**Content**:
1. Unit tests (Vitest)
2. Integration tests
3. E2E tests (Playwright)
4. Contract tests (Rust)
5. Test coverage
6. CI/CD pipeline
7. Running tests locally

**Length**: 400-500 words

---

## Resources

### pages/resources/faq.mdx
**Title**: Frequently Asked Questions
**Description**: Common questions and answers

**Content** (from Phase 12):
- General questions (What is HerLedger? Who is it for?)
- Technical questions (How does it work? What blockchain? What data is stored?)
- Deployment questions (How much does it cost? Can I use my own database?)
- Stellar integration questions

**Length**: 500-700 words

### pages/resources/glossary.mdx
**Title**: Glossary
**Description**: Key terms and definitions

**Content**:
- Blockchain terms (blockchain, smart contract, WASM, finality, etc.)
- Web3 terms (DeFi, non-custodial, verifiable credentials, etc.)
- HerLedger-specific (business profile, financial event, attestation, etc.)
- Stellar terms (XLM, Soroban, Stellar Network, etc.)

**Length**: 300-400 words

### pages/resources/external-links.mdx
**Title**: External Resources
**Description**: Links to external documentation and resources

**Content**:
- Stellar documentation
- Soroban documentation
- Next.js documentation
- Prisma documentation
- Community links
- Support channels

**Length**: 200-300 words

---

## Total Page Count

- Getting Started: 3 pages
- Core Concepts: 4 pages
- Architecture: 6 pages
- API Reference: 5 pages
- Deployment: 4 pages
- Contributing: 3 pages
- Resources: 3 pages

**Total: 28 pages** (can expand to 50+ with sub-pages)

---

## Content Migration Sources

| Page | Source(s) |
|------|-----------|
| Getting Started | README.md, Phase 1-3 |
| Core Concepts | Phase 1-3, Phase 5 |
| Architecture/Contracts | Phase 5 (Contract Specification) |
| Architecture/Database | Prisma schema + Phase 8 |
| Architecture/API | Phase 7 (App System Prompt) |
| Architecture/Security | SECURITY.md |
| API Reference | OpenAPI spec |
| Deployment/Local | Phase 8, PHASE_11_IMPLEMENTATION.md |
| Deployment/Testnet | Phase 13 |
| Deployment/Mainnet | Phase 13 |
| Deployment/Platforms | Phase 9, DEPLOYMENT_PLATFORMS.md |
| Contributing | CONTRIBUTING.md |
| Testing | Phase 8, CI_TROUBLESHOOTING.md |
| FAQ | Phase 12 (Submission Package) |
| Glossary | Phase 1-3, project docs |
| Resources | External links + community |

---

## Implementation Order

1. Create Getting Started (3 pages) - 1 day
2. Create Architecture (6 pages) - 2 days
3. Create API Reference (5 pages) - 1.5 days
4. Create Deployment (4 pages) - 1.5 days
5. Create Core Concepts (4 pages) - 1.5 days
6. Create Contributing (3 pages) - 1 day
7. Create Resources (3 pages) - 0.5 days
8. Polish & test - 1 day

**Total: 9 days**

---

## Success Metrics

✅ 28+ pages created
✅ All content migrated from existing docs
✅ Full-text search working
✅ All internal links working
✅ Code blocks syntax highlighted
✅ Mobile responsive
✅ Dark mode working
✅ Lighthouse score 90+
✅ < 2 second page loads
✅ Deployed to docs.herledger.app
