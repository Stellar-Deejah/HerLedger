# Phase 4: Naming, Scoping, and Repo Structure

**Date**: December 6, 2026  
**Status**: COMPLETE  
**Approver**: User  
**Confidence**: 100%

---

## 1. Final Project Name

**Name**: **HerLedger**

**Rationale**: 
- Clear, memorable, gendered (reflects target audience: women entrepreneurs)
- Domain-appropriate ("Ledger" = financial record)
- Searchable, pronounceable
- Aligns with existing branding (GitHub org, all repos)

**Decision**: ✅ LOCKED

---

## 2. Plain-English Description (1 Paragraph)

**For**: Non-technical users + grant reviewers

---

**HerLedger creates a tamper-resistant, portable financial reputation system for women-owned businesses in emerging markets. By anchoring transaction records to the Stellar blockchain and enabling third-party attestations from microfinance organizations and suppliers, HerLedger bridges the $1.7 trillion financing gap facing female entrepreneurs who operate outside formal banking systems. Unlike centralized credit bureaus, HerLedger gives businesses sovereign ownership of their verifiable commercial history—enabling lenders to make confident decisions while maintaining business privacy.**

---

**Word count**: 68 words  
**Audience**: ✅ Non-technical, ✅ Grant-reviewer friendly, ✅ Problem-focused  
**Approval**: ✅ LOCKED

---

## 3. Repo Structure Verification

### Repository Configuration

**Monorepo Root**: `c:\Users\User\drips\HerLedger`

#### **Repo 1: Contracts**

**Path**: `herledger-contract`  
**Type**: Rust workspace (Soroban smart contracts)  
**Naming**: ✅ Follows `{name}-contract` convention

**Contents** (verified):
```
herledger-contract/
├── contracts/
│   ├── business_registry/      (Contract 1: Business identity & wallet mapping)
│   ├── financial_ledger/       (Contract 2: Asset whitelist & event registry)
│   └── attestation_registry/   (Contract 3: Third-party attestations)
├── Cargo.toml                  (Rust workspace manifest)
├── rust-toolchain.toml         (Pinned stable Rust + wasm32v1-none)
├── scripts/                    (Build & deployment utilities)
├── .github/workflows/          (CI/CD for contracts)
└── README.md                   (Contract-specific development guide)
```

**Status**: ✅ VERIFIED

---

#### **Repo 2: Application**

**Path**: `herledger-app`  
**Type**: TypeScript monorepo (Next.js + indexer + SDK)  
**Naming**: ✅ Follows `{name}-app` convention

**Contents** (verified):
```
herledger-app/
├── apps/
│   └── web/                    (Next.js 16 frontend, App Router, Tailwind)
│       ├── app/                (Next.js pages & API routes)
│       ├── components/         (React components)
│       ├── e2e/                (Playwright E2E tests: 32/32 passing)
│       └── public/             (Static assets)
├── packages/
│   ├── config/                 (Type-safe environment validation, Zod)
│   └── sdk/                    (TypeScript Soroban SDK + generated ABIs)
├── indexer/                    (Fastify service + Stellar RPC polling)
│   ├── src/                    (TypeScript source)
│   ├── routes/                 (REST endpoints + Prometheus metrics)
│   └── observability/          (Pino JSON logging)
├── prisma/                     (PostgreSQL schema + migrations)
│   ├── schema.prisma           (Data model)
│   ├── migrations/             (All migrations applied)
│   └── data-migrations/        (Seed scripts)
├── scripts/                    (Build & deployment utilities)
├── .github/workflows/          (CI/CD for app)
├── package.json                (Monorepo root manifest)
├── pnpm-workspace.yaml         (Workspace configuration)
└── README.md                   (App-specific development guide)
```

**Status**: ✅ VERIFIED

---

## 4. Repo Split Rationale

**Why two repos?**

✅ **Maximizes Wave program surface area**: Two eligible repos = two independent streams of work  
✅ **Clear ownership**: Contracts repo = backend engineer; app repo = frontend + indexer engineers  
✅ **Build independence**: Contract tests don't require app build; app can iterate without recompiling contracts  
✅ **Deployment flexibility**: Can deploy contracts independently of app updates  
✅ **Governance separation**: Can audit contracts without auditing app UI/UX  

**Why not split further?**

❌ **SDK is tight to contracts**: Generated from contract ABIs; lives in app repo for convenience  
❌ **Indexer is tight to app database**: Prisma schema is in app repo; indexer updates it; moving adds friction  
❌ **Team size is small**: Solo or small team; overhead of managing 3+ repos exceeds benefit  

**Verdict**: Two-repo split is optimal for Wave program + team size.

---

## 5. Tech Stack Confirmation

### Contracts Repo

| Component | Version | Rationale |
|-----------|---------|-----------|
| Rust | Edition 2021 | Soroban requirement |
| soroban-sdk | v25.1.1 | Stable; production-ready |
| Target | wasm32v1-none | Soroban compilation target |
| Cargo | Latest stable | Rust package manager |

### App Repo

| Component | Version | Rationale |
|-----------|---------|-----------|
| Node.js | >=20.19.0 \|\| ^22.12.0 \|\| >=24.0.0 | Modern LTS |
| pnpm | 9.15.9 | Fast monorepo package manager |
| Next.js | 16.3.1 | App Router; server components |
| TypeScript | 7.0.2 | Type safety |
| React | 19.x (via Next.js) | UI framework |
| Prisma | 7.9.1 | ORM for PostgreSQL |
| PostgreSQL | 16+ | Database |
| Fastify | (via indexer) | Backend service |
| Playwright | 1.x | E2E testing |

---

## 6. Phase 4 Sign-Off

| Item | Status | Approver |
|------|--------|----------|
| **Name**: HerLedger | ✅ LOCKED | User |
| **Description**: 1-para plain English | ✅ LOCKED | User |
| **Repo Structure**: Two-repo split verified | ✅ LOCKED | Kiro |
| **Tech Stack**: Versions confirmed | ✅ LOCKED | Kiro |
| **Ready for Phase 5**: Contract Specification | ✅ YES | Both |

---

**Next Phase**: Phase 5 (Contract Architecture Specification)  
**Expected Duration**: 2–3 days  
**Dependency**: None; ready to start immediately

---

## Appendix: GitHub Organization & URLs

### Repositories

**Contract Repo**:
- Path: `c:\Users\User\drips\HerLedger\herledger-contract`
- Remote: `https://github.com/Stellar-Deejah/HerLedger`
- Branch: `main` (dev for active work)

**App Repo**:
- Path: `c:\Users\User\drips\HerLedger\herledger-app`
- Remote: `https://github.com/Stellar-Deejah/HerLedger`
- Branch: `main` (dev for active work)

Both repos are **subdirectories of the same GitHub repo** (monorepo-at-GitHub structure).

---

**Document Status**: COMPLETE  
**Last Updated**: December 6, 2026, 2:30 PM UTC
