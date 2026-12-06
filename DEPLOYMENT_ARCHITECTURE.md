# HerLedger Deployment Architecture

Complete system architecture showing all components and how they connect.

---

## Production Architecture (Mainnet)

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USERS                                     │
│                    (Browsers, Mobile Apps)                          │
└────────────────────┬────────────────────┬────────────────────────────┘
                     │                    │
         ┌───────────┴────────┐  ┌────────┴───────────┐
         │                    │  │                    │
         ↓                    ↓  ↓                    ↓

┌──────────────────┐           ┌──────────────────┐
│    Vercel CDN    │           │    Vercel CDN    │
│ www.herledger    │           │ docs.herledger   │
│      .app        │           │      .app        │
│                  │           │                  │
│ ┌──────────────┐ │           │ ┌──────────────┐ │
│ │  Next.js 16  │ │           │ │  Nextra Docs │ │
│ │  Frontend    │ │           │ │   (28 pages) │ │
│ │  React 19    │ │           │ │              │ │
│ └──────────────┘ │           │ └──────────────┘ │
└────────┬─────────┘           └──────────────────┘
         │
         │ API calls
         ↓
┌──────────────────────────────────────────────┐
│          Railway (Backend API)               │
│                                              │
│  ┌────────────────────────────────────────┐ │
│  │        Fastify 5 Server                │ │
│  │  - /api/events                         │ │
│  │  - /api/attestations                   │ │
│  │  - /api/businesses                     │ │
│  │  - /api/stellar/*                      │ │
│  └──────────┬───────────┬─────────────────┘ │
│             │           │                   │
│    ┌────────┴───┐   ┌───┴──────────┐       │
│    ↓            ↓   ↓              ↓       │
│  Auth      Database Stellar    Webhooks   │
└────┬────────────┬────────────────┬────────┘
     │            │                │
     │            │                │
┌────┴────┐  ┌────┴────┐  ┌────────┴────────┐
│          │  │         │  │                 │
│          ↓  ↓         ↓  ↓                 ↓

┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐
│   Neon (Database)    │  │  Stellar Blockchain  │  │   Webhooks       │
│                      │  │                      │  │   (External)     │
│ ┌──────────────────┐ │  │ ┌──────────────────┐│  │                  │
│ │   PostgreSQL 16  │ │  │ │  Soroban Smart   ││  │ Email/Slack      │
│ │                  │ │  │ │   Contracts      ││  │ Notifications    │
│ │ - businesses     │ │  │ │                  ││  │                  │
│ │ - events         │ │  │ │ 1. BusinessReg  ││  │                  │
│ │ - attestations   │ │  │ │ 2. FinLedger    ││  │                  │
│ │ - disputes       │ │  │ │ 3. AttestReg    ││  │                  │
│ │ - users          │ │  │ │                  ││  │                  │
│ └──────────────────┘ │  │ └──────────────────┘│  │                  │
│                      │  │                      │  │                  │
│ Backups: Daily       │  │ Network: Mainnet     │  │ Future: v2       │
│ Failover: Available  │  │ Explorer: Stellar    │  │ Integration      │
└──────────────────────┘  └──────────────────────┘  └──────────────────┘
```

---

## Testnet Architecture (Development/Staging)

```
┌───────────────────────────────────────────────────────────────┐
│                      DEVELOPERS                               │
│               (GitHub PRs, Local Dev)                         │
└──────────┬────────────────────────────────────┬───────────────┘
           │                                    │
    ┌──────┴──────┐                 ┌──────────┴───────┐
    ↓             ↓                 ↓                  ↓

┌──────────────────────┐    ┌──────────────────────┐
│  Vercel Preview      │    │  Vercel Preview      │
│  (PR Deployments)    │    │  (PR Docs Preview)   │
└──────────┬───────────┘    └──────────────────────┘
           │
           │ API calls
           ↓
┌─────────────────────────────────────────────┐
│    Railway Staging                          │
│                                             │
│  ┌────────────────────────────────────────┐ │
│  │     Fastify 5 Staging API              │ │
│  └──────────┬───────────┬─────────────────┘ │
│             │           │                   │
│    ┌────────┴───┐   ┌───┴──────────┐       │
│    ↓            ↓   ↓              ↓       │
│  Auth      Database Stellar    Webhooks   │
└────┬────────────┬────────────────┬────────┘
     │            │                │
     │            │                │
┌────┴────┐  ┌────┴────┐  ┌────────┴────────┐
│          │  │         │  │                 │
│          ↓  ↓         ↓  ↓                 ↓

┌──────────────────────┐  ┌──────────────────────┐
│   Neon Branch DB     │  │  Stellar Testnet     │
│                      │  │                      │
│ ┌──────────────────┐ │  │ ┌──────────────────┐ │
│ │   PostgreSQL 16  │ │  │ │  Contracts       │ │
│ │   (Test Data)    │ │  │ │  (Testnet v1)    │ │
│ └──────────────────┘ │  │ └──────────────────┘ │
│                      │  │                      │
│ Reset: Daily         │  │ Funded: Test XLM    │
└──────────────────────┘  └──────────────────────┘
```

---

## CI/CD Pipeline

```
┌──────────────────────────────────────────────────────────┐
│                   Git Push to GitHub                     │
│                  (Any branch to main)                    │
└──────────────────────┬─────────────────────────────────┘
                       │
                       ↓
┌──────────────────────────────────────────────────────────┐
│            GitHub Actions CI/CD Pipeline                 │
│                                                          │
│  1️⃣  LINT & TYPE CHECK                                  │
│      └─ ESLint, TypeScript strict mode                  │
│      └─ Fail fast on syntax errors                      │
│                                                          │
│  2️⃣  BUILD                                              │
│      └─ Build Next.js frontend                          │
│      └─ Build Nextra docs                               │
│      └─ Build SDK packages                              │
│      └─ Output: Optimized production bundles            │
│                                                          │
│  3️⃣  TEST                                               │
│      └─ Jest unit tests                                 │
│      └─ Integration tests                               │
│      └─ E2E tests (Playwright)                          │
│                                                          │
│  4️⃣  SECURITY SCAN                                      │
│      └─ npm audit for vulnerabilities                   │
│      └─ SAST (static analysis)                          │
│      └─ Dependency check                                │
│                                                          │
│  5️⃣  VERIFY BUILDS                                      │
│      └─ Build artifacts present                         │
│      └─ No hardcoded secrets                            │
│      └─ Environment vars validated                      │
│                                                          │
└─────────┬──────────────────┬──────────────────┬──────────┘
          │                  │                  │
          ↓                  ↓                  ↓
      FAIL                 PASS            MERGE TO MAIN
         │                   │                  │
         ├─→ Notify Dev      └─→ ✅ All Checks │
         │   Block Merge          Passed       ↓
         │                                   DEPLOY
         │                                      │
         ↓                                      ├─→ Vercel Frontend
      (Stop)                                   ├─→ Vercel Docs
                                               └─→ Monitor Health
```

---

## Data Flow: Recording a Business Event

```
┌─────────────────────────────┐
│  User in Frontend Browser   │
│                             │
│  POST /events               │
│  {                          │
│    businessId: "biz_123",   │
│    type: "Sale",            │
│    amount: 50000,           │
│    counterpartyId: "biz_456"│
│  }                          │
└──────────┬──────────────────┘
           │
           │ HTTPS
           ↓
┌─────────────────────────────────────────┐
│      Vercel CDN → Backend API           │
│       (Railway Fastify Server)          │
│                                         │
│  1. Validate input                      │
│  2. Check authentication (JWT)          │
│  3. Verify user owns business           │
└──────┬──────────────────┬───────────────┘
       │                  │
       │ Store           │ Send to blockchain
       ↓                  ↓
   ┌────────────┐    ┌──────────────┐
   │  PostgreSQL│    │   Soroban    │
   │  Database  │    │  Contract    │
   │            │    │              │
   │ INSERT     │    │ Call:        │
   │ INTO events│    │ record_event()
   │ ...        │    │              │
   │            │    │ Wait for:    │
   │ Event ID:  │    │ Transaction  │
   │ evt_xyz    │    │ Confirmation │
   │            │    │              │
   │ Status:    │    │ Result: TxID │
   │ PENDING    │    │ evt_123_on_  │
   │            │    │ chain        │
   └────────────┘    └──────────────┘
       │                  │
       └──────┬───────────┘
              │
              ↓
   ┌────────────────────────┐
   │   Return Response      │
   │  (HTTP 201 Created)    │
   │                        │
   │  {                     │
   │   eventId: "evt_xyz",  │
   │   status: "pending",   │
   │   onChainTxId: "...",  │
   │   credentialUrl: "..." │
   │  }                     │
   └────────────┬───────────┘
                │
                ↓
   ┌────────────────────────┐
   │  Frontend Gets Event   │
   │  Displays to User      │
   │  "Event recorded!"     │
   └────────────────────────┘
```

---

## Disaster Recovery

### Failover Chain

```
┌────────────────────────┐
│  Primary: Vercel CDN   │
│  www.herledger.app     │
└────────────┬───────────┘
             │
             └→ FAILS?
                │
                ↓
        ┌────────────────────┐
        │ Fallback: GitHub   │
        │ Pages (static only)│
        └────────────────────┘

┌────────────────────────┐
│  Primary: Railway API  │
│  api.herledger.app     │
└────────────┬───────────┘
             │
             └→ FAILS?
                │
                ↓
        ┌────────────────────┐
        │ Fallback: Render   │
        │ or Heroku (manual) │
        └────────────────────┘

┌────────────────────────┐
│  Primary: Neon DB      │
│  (PostgreSQL)          │
└────────────┬───────────┘
             │
             └→ FAILS?
                │
                ↓
        ┌────────────────────┐
        │ Restore from       │
        │ Daily Backup (12h) │
        │ or AWS RDS failover│
        └────────────────────┘
```

### Rollback Procedure

```
Issue Found ↓
   │
   ├→ Check commit log
   │  git log --oneline -n 10
   │
   ├→ Revert to previous commit
   │  git revert <commit-hash>
   │  git push origin main
   │
   ├→ Vercel auto-deploys
   │
   └→ Monitor for 1 hour
      Check error logs
      Verify data integrity
```

---

## Network Security

```
┌─────────────────────────────────────────┐
│          Internet (HTTPS Only)          │
└──────────────────┬──────────────────────┘
                   │
                   ↓
         ┌─────────────────────┐
         │   Vercel DDoS       │
         │   Protection        │
         │   (Automatic)       │
         └──────────┬──────────┘
                    │
                    ↓
         ┌─────────────────────┐
         │   SSL/TLS 1.3       │
         │   Encryption        │
         └──────────┬──────────┘
                    │
                    ↓
         ┌─────────────────────┐
         │   JWT Token Auth    │
         │   (Signed)          │
         └──────────┬──────────┘
                    │
                    ↓
         ┌─────────────────────┐
         │   Rate Limiting     │
         │   Per IP/User       │
         └──────────┬──────────┘
                    │
                    ↓
         ┌─────────────────────┐
         │   API Gateway       │
         │   (Railway)         │
         └──────────┬──────────┘
                    │
                    ↓
         ┌─────────────────────┐
         │   Internal Network  │
         │   (Private)         │
         └─────────────────────┘
```

---

## Monitoring & Alerting

```
┌─────────────────────────────┐
│   Vercel Analytics          │
│   - Core Web Vitals         │
│   - Page load times         │
│   - Function execution      │
└──────────────┬──────────────┘
               │
        ┌──────┴───────┐
        │              │
        ↓              ↓
   ┌─────────┐    ┌──────────┐
   │ WARNING │    │   ERROR  │
   │ Alerts  │    │  Alerts  │
   └────┬────┘    └────┬─────┘
        │              │
        └──────┬───────┘
               │
               ↓
        ┌─────────────────┐
        │  Email Alert    │
        │  Slack Webhook  │
        │  PagerDuty      │
        └─────────────────┘
        
        ↓ Engineer responds
        
        ├→ Check logs
        ├→ Identify issue
        ├→ Hotfix or rollback
        └→ Redeploy
```

---

## Performance Optimization

```
┌──────────────────────┐
│   Browser Request    │
└──────────┬───────────┘
           │
           ├→ DNS Query (Vercel CDN) ⚡ 10ms
           │
           ├→ TCP Connection         ⚡ 20ms
           │
           ├→ TLS Handshake         ⚡ 30ms
           │
           ├→ HTTP Request           ⚡ 50ms
           │
           ├→ Next.js Render         ⚡ 100ms
           │  (ISR or SSR)
           │
           ├→ API Call (optional)    ⚡ 100-500ms
           │  (cached when possible)
           │
           ├→ Database Query         ⚡ 50-200ms
           │  (indexed, cached)
           │
           └→ Browser Render         ⚡ 100ms
           
           ═════════════════════════
           Total: ~500ms (goal)
```

---

## Scaling Strategy

### As Users Grow

```
Phase 1: MVP (100 users)
├─ Single Vercel deployment
├─ Single Railway instance
├─ Single Neon database
└─ Works great

      ↓ (1000 users)

Phase 2: Scale Read
├─ Enable Vercel Pro (more runtimes)
├─ Database read replicas
├─ Cache layer (Redis)
└─ Works great

      ↓ (10,000 users)

Phase 3: Scale Write
├─ Railway auto-scaling
├─ Database optimization (indexing)
├─ Connection pooling
├─ Message queue (future)
└─ Works great

      ↓ (100,000 users)

Phase 4: Enterprise
├─ Multi-region deployment
├─ Global CDN
├─ Database sharding
├─ Kubernetes (future)
└─ Works great
```

---

## Cost Breakdown (Monthly Estimate)

```
Vercel
├─ Frontend: $20/mo (Pro)
└─ Docs: Free (included)

Railway
├─ Backend API: $50-100/mo
└─ Includes: Logs, monitoring

Neon (Database)
├─ PostgreSQL: $30-50/mo
├─ Backups: Included
└─ Read replicas: $20/mo (optional)

Domains
├─ www.herledger.app: $12/year
└─ docs.herledger.app: Included

Total: ~$130-180/month
```

---

**Architecture is production-ready, scalable, and secure.**
