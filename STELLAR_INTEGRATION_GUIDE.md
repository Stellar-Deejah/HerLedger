# Stellar Integration & Mainnet Deployment Guide

Complete guide to deploying HerLedger with Stellar/Soroban smart contracts.

## Overview

HerLedger integrates with Stellar blockchain through three Soroban smart contracts:

1. **BusinessRegistry** — On-chain business registration and metadata
2. **FinancialLedger** — Event recording and verification
3. **AttestationRegistry** — Verifiable credentials management

## Architecture

```
┌─────────────────────────────────────────┐
│          Next.js Frontend               │
│        (Vercel, Testnet/Mainnet)        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│          Fastify Backend API            │
│  (Railway, calls Soroban contracts)     │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│       PostgreSQL Database               │
│  (Neon, event data, user sessions)      │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│    Soroban Smart Contracts              │
│  (Stellar Blockchain, testnet/mainnet)  │
└─────────────────────────────────────────┘
```

## Setup Steps

### Step 1: Prerequisites

Required tools:
- Node.js 24+ or 22.12+
- pnpm 9.15.9+
- Rust 1.70+ (for contract compilation)
- Soroban CLI (`cargo install soroban-cli`)
- Stellar CLI (`cargo install stellar-cli`)

Verify Soroban is installed:
```bash
soroban --version
```

### Step 2: Build Contracts (Testnet)

Navigate to contract directory:
```bash
cd herledger-contract
```

Build all three contracts:
```bash
# Build BusinessRegistry
cargo build --manifest-path contracts/business_registry/Cargo.toml \
  --target wasm32-unknown-unknown --release

# Build FinancialLedger
cargo build --manifest-path contracts/financial_ledger/Cargo.toml \
  --target wasm32-unknown-unknown --release

# Build AttestationRegistry
cargo build --manifest-path contracts/attestation_registry/Cargo.toml \
  --target wasm32-unknown-unknown --release
```

Or use the deployment script:
```bash
cargo build --workspace --target wasm32-unknown-unknown --release
```

Verify WASM files:
```bash
ls -lh contracts/*/target/wasm32-unknown-unknown/release/*.wasm
```

### Step 3: Set Up Stellar Account

Create or use existing Stellar account on Testnet:

```bash
# Generate new keypair (save securely!)
stellar keys generate --network testnet

# Or load existing account from seed
stellar keys add myaccount --network testnet
# Enter secret key when prompted
```

Fund testnet account (get free XLM):
```bash
# Go to: https://developers.stellar.org/docs/learn/fundamentals/testnet#testnet-faucet
# Or use: https://laboratory.stellar.org/#account-creator?network=testnet
```

Verify account:
```bash
soroban config identity show default --network testnet
```

### Step 4: Deploy Contracts to Testnet

Using TypeScript script (recommended):
```bash
cd herledger-contract
pnpm install  # if first time
pnpm deploy:testnet
```

Or using shell script:
```bash
bash scripts/deploy.sh testnet
```

Output will show contract IDs:
```
✅ BusinessRegistry:     CABC...
✅ FinancialLedger:      CBDE...
✅ AttestationRegistry:  CCFG...
```

### Step 5: Configure Environment Variables

Save contract IDs to `.env` in `herledger-app/`:

```env
# Stellar Network
STELLAR_NETWORK="testnet"
SOROBAN_RPC_URL="https://soroban-testnet.stellar.org"
HORIZON_URL="https://horizon-testnet.stellar.org"

# Contract Addresses (from Step 4)
SOROBAN_BUSINESS_REGISTRY="CABC..."
SOROBAN_FINANCIAL_LEDGER="CBDE..."
SOROBAN_ATTESTATION_REGISTRY="CCFG..."
```

### Step 6: Start Backend with Stellar Integration

```bash
cd herledger-app
pnpm install
pnpm dev
```

API will be available at `http://localhost:3000/api`

### Step 7: Test Stellar Integration

**Record an event:**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "businessId": "biz_123",
    "type": "Sale",
    "amount": 50000,
    "counterpartyId": "biz_456",
    "date": "2024-01-15T14:30:00Z"
  }'
```

**Check on blockchain:**
```bash
# View contract on Stellar Expert
open https://stellar.expert/explorer/testnet/contract/CABC...
```

---

## Mainnet Deployment

### Prerequisites

- All testnet testing complete and verified working
- Security audit of contracts completed
- Production database (Neon production branch)
- Mainnet Stellar account with sufficient XLM funding (~10 XLM for deployment)

### Step 1: Deploy Contracts to Mainnet

```bash
cd herledger-contract
pnpm deploy:mainnet
```

This will:
1. Build contracts with `--release` optimizations
2. Deploy to Stellar Mainnet
3. Save deployment info to `deployments/mainnet-deployment.json`
4. Display contract IDs

### Step 2: Update Environment to Mainnet

In `herledger-app/.env`:

```env
# Switch to mainnet
STELLAR_NETWORK="mainnet"
SOROBAN_RPC_URL="https://soroban-mainnet.stellar.org"
HORIZON_URL="https://horizon.stellar.org"

# Update contract addresses (from mainnet deployment)
SOROBAN_BUSINESS_REGISTRY="CABC..."
SOROBAN_FINANCIAL_LEDGER="CBDE..."
SOROBAN_ATTESTATION_REGISTRY="CCFG..."

# Update database to production
DATABASE_URL="postgresql://prod-user:prod-pass@neon-prod.db/herledger-prod"

# Production settings
NODE_ENV="production"
APP_ENV="production"
```

### Step 3: Deploy Frontend & Backend

**Frontend (Vercel):**
```bash
cd herledger-app/apps/web
vercel deploy --prod
```

**Backend (Railway):**
```bash
# Commit and push changes
git add .
git commit -m "feat(mainnet): Deploy to Stellar Mainnet"
git push origin main

# Railway auto-deploys on push to main
# Monitor deployment at: https://railway.app
```

### Step 4: Verify Mainnet Deployment

**Check contract on Stellar Expert:**
```
https://stellar.expert/explorer/mainnet/contract/CABC...
```

**Test API endpoint:**
```bash
curl https://api.herledger.app/api/health
```

**Verify contract interaction:**
1. Create business via frontend
2. Check event appears on blockchain explorer
3. Request attestation and verify credential

---

## Troubleshooting

### "Contract not found" error

**Cause:** Contract address doesn't exist or is incorrect

**Solution:**
1. Verify contract address is correct in `.env`
2. Check contract is deployed to correct network (testnet vs mainnet)
3. Redeploy contract if needed

```bash
# Check deployment
soroban contract info --id CABC... --network testnet
```

### "Network request timeout"

**Cause:** RPC endpoint unavailable

**Solution:**
1. Check network status: https://status.stellar.org/
2. Try different RPC endpoint
3. Verify internet connection

### "Insufficient balance"

**Cause:** Account doesn't have enough XLM for transaction fees

**Solution:**
1. Check balance: `soroban config identity show`
2. Fund account: Send XLM from another account
3. For testnet: Use faucet

### Contract calls failing

**Cause:** Incompatible parameters or state issues

**Solution:**
1. Check contract ABI: `soroban contract spec --id CABC...`
2. Verify parameters match contract expectations
3. Test with Stellar.js SDK locally

---

## Deployment Checklist

### Pre-Deployment (Testnet)

- ✅ All contracts build without errors
- ✅ Unit tests pass: `cargo test`
- ✅ Integration tests pass: `pnpm test:integration`
- ✅ Contracts deploy to testnet successfully
- ✅ API endpoints work and call contracts
- ✅ Events recorded and appear on blockchain
- ✅ Attestations can be issued and verified
- ✅ Reputation calculation works

### Pre-Deployment (Mainnet)

- ✅ Testnet fully verified and stable
- ✅ Code security audit completed
- ✅ Contract security audit completed
- ✅ All environment variables configured
- ✅ Database backups configured
- ✅ Monitoring and alerting set up
- ✅ Rollback plan documented

### Post-Deployment

- ✅ Health check endpoint working
- ✅ Contracts visible on explorer
- ✅ Sample transaction recorded and verified
- ✅ Error logging operational
- ✅ Monitoring alerts active
- ✅ Documentation updated

---

## Monitoring & Maintenance

### Monitor Contract Status

```bash
# Check contract balance
soroban contract invoke --id CABC... -- get_balance

# View recent events
soroban contract invoke --id CBDE... -- get_events --limit 10

# Check contract gas usage
soroban contract info --id CABC... --network mainnet
```

### View Transactions

Stellar Expert: https://stellar.expert/explorer/mainnet/contract/CABC...

### Alerts

Set up alerts for:
- Contract calls failing
- Gas limits exceeded
- Unusual transaction patterns
- API latency issues

---

## Upgrade Path

### Safe Contract Upgrades

1. **Test on testnet** — Deploy new version to testnet first
2. **Verify compatibility** — Ensure data format compatibility
3. **Migration plan** — Plan for data migration if needed
4. **Scheduled maintenance** — Plan downtime if needed
5. **Gradual rollout** — Roll out to small % of users first
6. **Monitoring** — Watch metrics closely during rollout

### Zero-Downtime Deployment

For non-breaking changes:
1. Deploy new version alongside old version
2. Use feature flags to route traffic
3. Monitor new version
4. Gradually increase traffic
5. Deprecate old version after validation

---

## Security Checklist

- ✅ All private keys secured (never in code or git)
- ✅ Contracts audited by third party
- ✅ Rate limiting enabled on API
- ✅ CORS properly configured
- ✅ Input validation on all endpoints
- ✅ Secrets not logged
- ✅ HTTPS enforced everywhere
- ✅ Database backups automated

---

## Emergency Procedures

### If Contract is Compromised

1. Stop API calls to affected contract
2. Create incident issue in GitHub
3. Deploy fixed version to testnet
4. Notify users of issue
5. After verification, deploy to mainnet
6. Migrate user data if needed

### If Database is Compromised

1. Stop API
2. Verify backup integrity
3. Restore from backup
4. Update all credentials
5. Audit access logs
6. Redeploy with new secrets

---

## Resources

- **Stellar Docs:** https://developers.stellar.org/
- **Soroban Docs:** https://soroban.stellar.org/
- **Stellar Expert:** https://stellar.expert/
- **GitHub Issues:** https://github.com/Stellar-Deejah/HerLedger/issues

---

## Support

- 📧 Email: team@herledger.app
- 🐛 Issues: https://github.com/Stellar-Deejah/HerLedger/issues
- 💬 Discussions: https://github.com/Stellar-Deejah/HerLedger/discussions
- 🔒 Security: security@herledger.app

---

**Deployment Date:** January 2025  
**Status:** Production Ready  
**Last Updated:** 2025-01-15
