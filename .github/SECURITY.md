# Security Policy

## Reporting Security Vulnerabilities

**If you discover a security vulnerability in HerLedger, please report it responsibly.**

### Do NOT

- ❌ Create a public GitHub issue
- ❌ Post about it on social media
- ❌ Disclose it without coordinating with maintainers

### Do

- ✅ Email us at: [security@herledger.app](mailto:security@herledger.app)
- ✅ Include detailed information
- ✅ Allow us time to address before disclosure
- ✅ Follow responsible disclosure practices

### What to Include

Please provide as much detail as possible:

1. **Description**: Clear explanation of the vulnerability
2. **Impact**: What could an attacker do?
3. **Steps to Reproduce**: How to trigger the issue
4. **Affected Components**: Contract, API, database, etc.
5. **Suggested Fix** (optional): Your proposed solution
6. **Your Contact**: Email for follow-up

### Example Report

```
Subject: Security Issue in Business Registry Contract

Description:
The BusinessRegistry contract does not validate the metadata hash
length before storing it, allowing arbitrary-length hashes.

Impact:
An attacker could register with invalid metadata hashes, causing
the indexer to fail when processing events.

Steps to Reproduce:
1. Call register_business with metadata_hash of length != 32
2. Observe that the transaction succeeds (should fail)

Affected Component:
- herledger-contract/contracts/business_registry/src/lib.rs::register_business

Suggested Fix:
Add validation: if metadata_hash.len() != 32 { return Err(...) }

Reporter: Your Name <your@email.com>
```

---

## Response Process

1. **Acknowledgment** (within 48 hours):
   - We'll confirm receipt and that we're investigating
   
2. **Investigation** (3-7 days):
   - We'll analyze the vulnerability
   - Develop and test a fix
   - Determine severity and impact
   
3. **Notification** (before public disclosure):
   - We'll inform you of our findings
   - Share our fix and timeline
   - Coordinate disclosure date
   
4. **Fix & Release** (1-30 days depending on severity):
   - Security patch released
   - All users notified
   - Credit given to reporter (unless anonymous preferred)

---

## Vulnerability Severity

We classify vulnerabilities using CVSS v3.1 scoring:

| Severity | CVSS | Description | Response Time |
|----------|------|-------------|---|
| Critical | 9.0-10.0 | Immediate exploitation, widespread impact | 24-48 hours |
| High | 7.0-8.9 | Easy exploitation, significant impact | 3-5 days |
| Medium | 4.0-6.9 | Requires specific conditions | 1-2 weeks |
| Low | 0.1-3.9 | Difficult exploitation, minor impact | 1 month |

---

## Security Considerations

### Soroban Smart Contracts

**Security Model**:
- Written in Rust using official Soroban SDK
- Compiled to WebAssembly (`wasm32v1-none` target)
- Deterministic execution (no randomness)
- Formal verification via type system

**Key Invariants**:
- One business per owner (enforced by contract)
- One active wallet per business (enforced by contract)
- Event lifecycle immutable: **Pending → Verified → Disputed → Revoked**
- No events are ever deleted; disputed/revoked entries preserved for auditing
- Attestations require authorization from registered attester
- Multi-sig support for critical operations (future)

**Access Control**:
- All contract methods check caller authorization
- Owner can only manage their own business
- Attesters can only attest for businesses they're authorized
- Public read methods (no auth required)

**Tested Against**:
- Integer overflow/underflow (Rust strong types prevent)
- Reentrancy (Soroban prevents by design)
- Call stack exploits (WebAssembly VM bounded)
- Front-running (Stellar finality handles)

### Application Authentication

**BetterAuth Integration**:
- Session-based authentication with encrypted tokens
- Email verification via Resend
- Secure password hashing (Argon2)
- CSRF protection via SameSite cookies
- Rate limiting on auth endpoints

**API Authentication**:
- Admin endpoints require `x-admin-token` header
- Token stored in GitHub Secrets (not in code)
- Token rotated monthly
- Audit logs for admin actions

### Database Security

**Data Protection**:
- PostgreSQL 16 with connection pooling
- All queries parameterized (Prisma ORM)
- Shadow database for schema safety
- Automatic backups with point-in-time recovery (Neon)

**Access Control**:
- Credentials stored in GitHub Secrets
- Never committed to repository
- Database firewall to Railway only
- SSL/TLS required for connections
- Connection pooling via PgBouncer

**Data Handling**:
- Personal information minimized (email, name optional)
- Metadata hashes instead of full data
- Off-chain sensitive data storage (not on-chain)
- GDPR compliance: data deletion on request

### Blockchain Security

**Network Selection**:
- Production: Stellar Mainnet (not testnet)
- Development: Stellar Testnet
- All transactions public (Stellar is public blockchain)

**Transaction Security**:
- Private keys never stored on-chain
- Transactions signed client-side
- Stellar provides finality within 3-5 seconds
- No private data stored on-chain

**Smart Contract Audit**:
- Contracts reviewed by Stellar community
- No formal audit yet (planned Phase 11)
- Contracts open source for community review
- Security best practices followed

### Deployment Security

**CI/CD Pipeline**:
- All builds run in isolated GitHub Actions containers
- Tests required before merge
- Code review required (2 approvals for `main`)
- Signed commits required
- Branch protection prevents force-pushes

**Secrets Management**:
- GitHub Secrets for all credentials
- Environment variables injected at deploy time
- Secrets never logged or cached
- Automatic rotation planned

**Infrastructure**:
- Vercel: CDN security, DDoS protection, WAF
- Railway: Container isolation, TLS termination
- Neon: Database encryption, backups, access logs

---

## Third-Party Dependencies

### Dependency Management

- **Monorepo Lock**: `pnpm-lock.yaml` locked in git
- **Regular Updates**: Renovate bot PRs for updates
- **Security Advisories**: GitHub Dependabot alerts
- **Rust Audits**: `cargo-audit` in CI pipeline

### Trusted Sources

- npm registry (official)
- cargo registry (official)
- GitHub (source code)

### High-Risk Packages

Packages with elevated privilege (network, filesystem, shell):
- None intentionally exposed
- All network access via high-level libraries
- File access limited to build and config
- No shell script execution outside CI

---

## Supported Versions

| Version | Support Status | Notes |
|---------|---|---|
| **1.0.x** | In Development | Phase 11-13 completion |
| **0.x** | Development | Pre-release, not for production |

**Security Patches**: Released for current version only

---

## Security Updates

When we release a security patch:

1. **Dedicated commit** to `main` branch
2. **Git tag**: `v1.0.x+security` (or semantic version)
3. **Announcement**: Release notes with security advisory
4. **Notification**: Emails to security reporters
5. **Deployment**: Automatic deployment to production

### Timeline

- **Day 0**: Report received
- **Day 1-3**: Investigation and fix development
- **Day 3-5**: Testing and verification
- **Day 5-7**: Release to production
- **Day 7+**: Public disclosure and CVE assignment (if applicable)

---

## Security Best Practices for Users

If you deploy HerLedger:

### For Deployment

1. **Use HTTPS** everywhere (Vercel/Railway do automatically)
2. **Secure Secrets**: Store credentials in GitHub Secrets
3. **Database Access**: Only from application servers
4. **Backups**: Neon automatic backups retained 7+ days
5. **Monitoring**: Enable logs and alerts

### For Development

1. **Never commit secrets** (use .env.local, git-ignore)
2. **Keep dependencies updated** (follow Renovate PRs)
3. **Use strong passwords** for database
4. **Rotate tokens** monthly
5. **Review access logs** regularly

### For Contracts

1. **Verify contract address** before interacting
2. **Use official RPC** (soroban-testnet.stellar.org)
3. **Test thoroughly** before mainnet
4. **Keep metadata hashes private** (don't expose off-chain data)

---

## Compliance & Standards

### Regulations

- **GDPR**: Personal data minimization and deletion on request
- **CCPA**: Right to know and delete
- **SOC2**: Logging, monitoring, incident response (Phase 11+)
- **PCI DSS**: Not applicable (no card data storage)
- **Financial Data**: Secure storage and access control

### Standards

- **OWASP Top 10**: Mitigations implemented
- **CWE/SANS**: Review quarterly
- **Stellar Best Practices**: Followed and published
- **Soroban Security Guide**: Referenced in contract development

---

## Incident Response

If a security issue occurs:

1. **Detection**: Automated alerts from monitoring
2. **Containment**: Immediate mitigation (rollback, disabling features)
3. **Investigation**: Root cause analysis
4. **Communication**: Notify affected users
5. **Recovery**: Deploy fix and verify
6. **Post-Incident**: Document lessons learned

---

## Credits & Thanks

We thank the following for security guidance and support:

- **Stellar Development Foundation (SDF)**: Security best practices
- **Soroban Security Team**: Smart contract guidance
- **Community Researchers**: Responsible disclosure

---

## Security Resources

- **Stellar Security**: https://stellar.org/security
- **OWASP**: https://owasp.org
- **CWE**: https://cwe.mitre.org
- **CVE**: https://cve.mitre.org
- **Soroban Docs**: https://soroban.stellar.org

---

## Questions?

- **Security Issue**: Email [security@herledger.app](mailto:security@herledger.app)
- **General Questions**: GitHub Discussions
- **Stellar Ecosystem**: https://stellar.org/ecosystem

---

## Policy Version

- **Last Updated**: December 2024
- **Status**: Version 1.0 (Pre-Release)
