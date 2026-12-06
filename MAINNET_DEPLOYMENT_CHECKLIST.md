# Mainnet Deployment Checklist

Complete checklist for deploying HerLedger to Stellar Mainnet and production infrastructure.

---

## Pre-Deployment Requirements (1-2 weeks before)

### Code Review & Testing

- [ ] All GitHub issues closed or documented
- [ ] Code review completed (peer review)
- [ ] All tests passing locally
  ```bash
  pnpm test
  pnpm test:integration
  pnpm test:e2e
  ```
- [ ] Linting passes
  ```bash
  pnpm lint
  ```
- [ ] TypeScript strict mode passes
  ```bash
  pnpm typecheck
  ```
- [ ] No console warnings in dev mode
- [ ] Build succeeds for production
  ```bash
  pnpm build
  ```

### Security & Audit

- [ ] Security audit of smart contracts (third-party)
- [ ] Code security scan (npm audit, SAST tools)
- [ ] No hardcoded secrets in codebase
- [ ] Private keys stored in secure vault (not .env)
- [ ] Environment variable validation passing
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] Authentication working correctly
- [ ] Authorization checks implemented

### Documentation

- [ ] README.md up to date
- [ ] DEPLOYMENT_ARCHITECTURE.md complete
- [ ] STELLAR_INTEGRATION_GUIDE.md complete
- [ ] API documentation current (Nextra)
- [ ] Code comments clear and complete
- [ ] Error messages user-friendly
- [ ] Troubleshooting guide written
- [ ] Runbook for ops team created

### Database & Backups

- [ ] Database backup strategy documented
- [ ] Neon backups configured (automated)
- [ ] Backup retention policy set (30+ days)
- [ ] Disaster recovery tested (restore from backup)
- [ ] Database migrations tested
  ```bash
  pnpm db:migrate deploy
  ```
- [ ] Seed data prepared for production
- [ ] Data migration script written (if needed)
- [ ] Database connection pooling configured
- [ ] Query performance optimized (indexes)

---

## 1 Week Before Deployment

### Infrastructure Preparation

- [ ] Vercel production project created
- [ ] Railway production environment ready
- [ ] Neon production database provisioned
- [ ] SSL certificates ordered/configured (auto via Vercel)
- [ ] Custom domains registered
  - [ ] www.herledger.app
  - [ ] docs.herledger.app
  - [ ] api.herledger.app (if applicable)
- [ ] DNS records prepared (CNAME, MX, etc.)
- [ ] CDN configured and tested
- [ ] Email service configured (if using)
- [ ] Error tracking (Sentry) configured
- [ ] Analytics configured (Vercel Analytics)
- [ ] Monitoring alerts set up

### Smart Contracts (Stellar Mainnet)

- [ ] Contracts compiled without errors
  ```bash
  cargo build --workspace --target wasm32-unknown-unknown --release
  ```
- [ ] Contract tests pass
  ```bash
  cargo test --workspace
  ```
- [ ] Contract security audit complete
- [ ] Mainnet Stellar account created
- [ ] Mainnet account funded (10+ XLM for deployment)
- [ ] Deployment script tested on testnet
- [ ] Deployment script prepared for mainnet
- [ ] Contract addresses documented
- [ ] Contract initialization parameters prepared

### Environment Configuration

- [ ] Production .env template created
- [ ] All required env vars documented
- [ ] Sensitive vars prepared (not in git):
  - [ ] STELLAR_PRIVATE_KEY
  - [ ] DATABASE_PASSWORD
  - [ ] JWT_SECRET
  - [ ] API_KEYS
- [ ] Environment variables configured in:
  - [ ] Vercel (frontend)
  - [ ] Railway (backend)
  - [ ] GitHub secrets (CI/CD)

### Team & Processes

- [ ] On-call rotation established
- [ ] Incident response plan written
- [ ] Rollback procedures documented
- [ ] Escalation contacts listed
- [ ] Communication plan for outages
- [ ] Team trained on deployment process
- [ ] Runbook reviewed by team

---

## Deployment Day

### Pre-Deployment (Morning)

- [ ] All team members available
- [ ] #incidents Slack channel created/ready
- [ ] On-call engineer confirmed
- [ ] Final backup taken
  ```bash
  # Neon automatic backup triggered
  ```
- [ ] Deployment checklist reviewed
- [ ] Rollback plan reviewed
- [ ] Load testing completed on staging
- [ ] Final security scan passed

### Deploy Smart Contracts (Stellar Mainnet)

**Estimated Time: 15-30 minutes**

1. [ ] Verify Mainnet account is funded
   ```bash
   soroban config identity show default --network mainnet
   ```

2. [ ] Deploy BusinessRegistry contract
   ```bash
   pnpm deploy:mainnet --contract business_registry
   ```
   - Save contract ID: `CABC...`

3. [ ] Deploy FinancialLedger contract
   ```bash
   pnpm deploy:mainnet --contract financial_ledger
   ```
   - Save contract ID: `CBDE...`

4. [ ] Deploy AttestationRegistry contract
   ```bash
   pnpm deploy:mainnet --contract attestation_registry
   ```
   - Save contract ID: `CCFG...`

5. [ ] Verify contracts on Stellar Expert
   - https://stellar.expert/explorer/mainnet/contract/CABC...
   - Check all 3 contracts are visible

6. [ ] Save contract addresses to Vercel secrets
   ```
   SOROBAN_BUSINESS_REGISTRY=CABC...
   SOROBAN_FINANCIAL_LEDGER=CBDE...
   SOROBAN_ATTESTATION_REGISTRY=CCFG...
   STELLAR_NETWORK=mainnet
   ```

### Deploy Backend (Railway)

**Estimated Time: 10-15 minutes**

1. [ ] Commit production env vars
   ```bash
   # Only non-secret vars - secrets already in Railway
   git add .
   git commit -m "chore(mainnet): update environment for mainnet"
   ```

2. [ ] Push to main branch
   ```bash
   git push origin main
   ```

3. [ ] Railway auto-deploys (watch dashboard)
   - Monitor build logs
   - Wait for "Deployment successful"

4. [ ] Test backend health endpoint
   ```bash
   curl https://api.herledger.app/api/health
   ```
   Expected response:
   ```json
   {
     "status": "ok",
     "timestamp": "2025-02-15T10:30:00Z",
     "network": "mainnet"
   }
   ```

5. [ ] Verify database connection
   ```bash
   # Check in Railway logs
   # Look for successful connections
   ```

### Deploy Frontend (Vercel)

**Estimated Time: 5-10 minutes**

1. [ ] Vercel automatically deploys with backend push
   - Or manually trigger from Vercel dashboard

2. [ ] Check Vercel deployment status
   - Should show "Ready" and green checkmark

3. [ ] Test frontend loads
   ```bash
   curl https://www.herledger.app
   # Should return HTML (not 500 error)
   ```

4. [ ] Verify API calls work from frontend
   - Check browser console (F12) for errors
   - Look for successful API requests

### Deploy Documentation (Vercel)

**Estimated Time: 5 minutes**

1. [ ] Docs redeploy automatically with main push
   - Or manually trigger from Vercel dashboard

2. [ ] Verify docs site loads
   ```bash
   curl https://docs.herledger.app
   ```

3. [ ] Spot-check documentation pages load
   - Homepage
   - Getting Started
   - API Reference
   - Architecture

### DNS & Domain Activation

**Estimated Time: 30 minutes to 24-48 hours for full propagation**

1. [ ] Add DNS records for domains:
   ```
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   
   Type: CNAME
   Name: docs
   Value: cname.vercel-dns.com
   
   Type: CNAME
   Name: api
   Value: api-railway.app (or Railway domain)
   ```

2. [ ] Verify DNS resolves
   ```bash
   nslookup www.herledger.app
   nslookup docs.herledger.app
   nslookup api.herledger.app
   ```

3. [ ] Verify HTTPS works
   ```bash
   curl -I https://www.herledger.app
   # Check for SSL certificate
   ```

---

## Post-Deployment (First 24 Hours)

### Monitoring

- [ ] Error tracking dashboard open (Sentry)
- [ ] Performance dashboard open (Vercel Analytics)
- [ ] Logs being streamed
- [ ] Alerts configured and active

### Testing

- [ ] Manual smoke tests completed:
  - [ ] Homepage loads
  - [ ] Can register business
  - [ ] Can record event
  - [ ] Can request attestation
  - [ ] Can view reputation

- [ ] API endpoints tested:
  ```bash
  curl -X POST https://api.herledger.app/api/stellar/register-business \
    -H "Content-Type: application/json" \
    -d '{...}'
  ```

- [ ] Stellar contract calls working:
  - [ ] Transaction recorded on-chain
  - [ ] Visible on Stellar Expert
  - [ ] Credential issued and signed

- [ ] Database queries performing:
  - [ ] Business lookup fast (<100ms)
  - [ ] Transaction list fast (<200ms)
  - [ ] Reputation calculation fast (<500ms)

- [ ] No error spikes
- [ ] No timeout errors
- [ ] No 5xx errors

### Team Communication

- [ ] Deployment summary posted
- [ ] Success message sent to team
- [ ] Team standing by for issues
- [ ] On-call engineer confirmed available

### Monitoring (First Hour)

- [ ] Check error logs every 5-10 minutes
- [ ] Monitor response times
- [ ] Check database connections
- [ ] Verify Stellar contract calls succeeding
- [ ] No unusual patterns

### Monitoring (First Day)

- [ ] Review all error messages
- [ ] Check performance trends
- [ ] Monitor database growth
- [ ] Verify backups working
- [ ] Check API rate limiting

---

## Post-Deployment (First Week)

### Stability Verification

- [ ] 99.9% uptime achieved
- [ ] Error rate < 0.1%
- [ ] API latency < 500ms
- [ ] Database latency < 100ms
- [ ] Zero data corruption issues
- [ ] All transactions recorded correctly

### User Feedback

- [ ] Gather feedback from beta users
- [ ] Address any issues reported
- [ ] Document lessons learned
- [ ] Update runbook based on learnings

### Optimization

- [ ] Analyze performance metrics
- [ ] Optimize slow queries
- [ ] Increase cache TTLs if safe
- [ ] Reduce unnecessary logging
- [ ] Update monitoring thresholds

---

## Potential Issues & Rollback

### If Deployment Fails

**Immediate Actions:**
1. [ ] Stop traffic to new version
2. [ ] Revert to previous deployment
3. [ ] Notify team immediately
4. [ ] Assess damage:
   - [ ] Check data integrity
   - [ ] Verify no data loss
   - [ ] Review error logs
5. [ ] Fix issue locally
6. [ ] Thoroughly test before retry

### How to Rollback (Vercel)

**Frontend:**
```
Vercel Dashboard
→ Deployments tab
→ Find previous successful deployment
→ Click "..."
→ Select "Promote to Production"
```

**Backend (Railway):**
```
Railway Dashboard
→ Deployments
→ Click on previous successful deployment
→ Click "Redeploy"
```

**Smart Contracts:**
If contract is compromised:
1. Deploy fixed version to new address
2. Update environment variable
3. Redeploy backend
4. Notify users of migration

### Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| "Contracts not found" | Wrong contract address | Check env var, verify on explorer |
| "Database connection failed" | Neon down or IP blocked | Check Neon status, add IP to allowlist |
| "API returns 500" | Backend crashed | Check Railway logs, restart if needed |
| "Slow performance" | High load or missing indexes | Add indexes, enable caching, scale up |
| "CORS errors" | Frontend/backend mismatch | Check CORS config, verify domains |

---

## Post-Rollout (1-2 Weeks After)

### Gather Metrics

- [ ] User adoption rate
- [ ] Transaction volume
- [ ] Error rates
- [ ] Performance metrics
- [ ] Cost metrics
- [ ] User feedback

### Send Status Update

- [ ] Email team with results
- [ ] Update stakeholders
- [ ] Document metrics in GitHub
- [ ] Share press release (optional)

### Plan Next Phase

- [ ] Analyze what went well
- [ ] Document improvements
- [ ] Plan next features
- [ ] Adjust deployment process

---

## Final Checklist

Before declaring "mainnet deployment complete":

- [ ] All systems green (no errors)
- [ ] Performance within targets
- [ ] Data integrity verified
- [ ] Team trained on procedures
- [ ] Runbook updated
- [ ] Monitoring active
- [ ] Backup verified
- [ ] Disaster recovery tested
- [ ] Team communication clear
- [ ] User documentation updated

---

## Success Criteria

**Deployment is considered successful when:**

✅ All 3 Vercel deployments live (frontend, docs, staging)  
✅ All 3 Stellar contracts deployed and callable  
✅ Database populated and queryable  
✅ API endpoints returning 200 OK  
✅ No errors in logs (or acceptable error rate < 0.1%)  
✅ Performance < 500ms latency  
✅ Uptime > 99.5%  
✅ HTTPS working for all domains  
✅ Users can complete full flow (register → record → verify → attest)  
✅ Transactions visible on Stellar Expert  
✅ Team confident in system stability  

---

## Post-Deployment Support (Ongoing)

### Daily (First Week)

- [ ] Check error logs
- [ ] Monitor performance
- [ ] Be available for critical issues
- [ ] Update status daily

### Weekly (First Month)

- [ ] Team meeting to discuss issues
- [ ] Review metrics
- [ ] Plan optimizations
- [ ] Update documentation

### Monthly (Ongoing)

- [ ] Security audit
- [ ] Performance review
- [ ] Database optimization
- [ ] Dependency updates
- [ ] Disaster recovery test

---

**Estimated Total Deployment Time: 1-2 hours**

**Team Required:**
- 1 DevOps/SRE engineer
- 1 Backend engineer
- 1 Frontend engineer
- 1 Product lead
- On-call support (24/7 for first week)

**Success Rate Target:** 99%+ (plan for rollback)

---

**Mainnet deployment checklist complete. Ready for production launch.** 🚀

