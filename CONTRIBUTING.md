# Contributing to HerLedger

Thank you for your interest in HerLedger! This document provides guidelines for contributing to the project.

## Code of Conduct

All contributors must follow our Code of Conduct. By participating, you are expected to uphold this code and treat all members with respect.

---

## How to Contribute

### 1. Fork & Clone

```bash
git clone https://github.com/YOUR_USERNAME/HerLedger.git
cd HerLedger
```

### 2. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

**Branch naming conventions**:
- `feature/` for new features
- `fix/` for bug fixes
- `docs/` for documentation
- `chore/` for maintenance/dependencies
- `perf/` for performance improvements
- `test/` for test additions

### 3. Make Changes

- Follow the coding style (enforced by ESLint and Prettier)
- Add tests for new functionality
- Update documentation if needed
- Keep commits focused and meaningful

### 4. Run Tests Locally

```bash
cd herledger-app

# Install dependencies
pnpm install

# Run all checks
pnpm format && pnpm lint && pnpm typecheck && pnpm test

# Run with database (optional)
pnpm test  # Requires PostgreSQL
```

**For contracts**:
```bash
cd herledger-contract

# Build
bash ./scripts/build.sh

# Run tests
cargo test --release
```

### 5. Commit Changes

```bash
git add .
git commit -m "type(scope): description"
```

**Commit message format**:
```
type(scope): description

Optional longer explanation of the change.
May span multiple lines.

Fixes #123  (if fixing an issue)
```

**Commit types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Test additions/updates
- `chore`: Build, CI, dependencies
- `perf`: Performance improvements

**Examples**:
```
feat(contracts): add dispute resolution endpoint
fix(auth): validate user email before session creation
docs(readme): update deployment information
chore(deps): upgrade Next.js to 16.3.1
```

### 6. Push & Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub with:
- **Title**: Clear, descriptive title
- **Description**: Why this change? What does it do?
- **Issue reference**: Link related issue (if any)
- **Screenshots/Video**: For UI changes

**PR title format**:
```
feat: Add dispute resolution endpoint

Add ability for business owners to dispute incorrect ledger entries.
Implements /api/disputes POST endpoint with Stellar transaction linking.

Fixes #42
```

### 7. Code Review & Merge

- Minimum 2 approvals required for `main` branch
- All CI checks must pass
- Address feedback in new commits (don't force-push)
- Maintainers will squash & merge

---

## Development Setup

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 24.x (or 22.12+, 20.19+) | JavaScript runtime |
| pnpm | 9.15.9+ | Package manager |
| PostgreSQL | 16+ | Database |
| Rust | 1.75+ | Smart contract compilation |
| Stellar CLI | 26.1.0+ | Contract deployment |

### Quick Start

```bash
# 1. Frontend setup
cd herledger-app
pnpm install
cp .env.example .env.local

# 2. Start dev server (requires PostgreSQL running)
pnpm dev

# Frontend: http://localhost:3000
# API: http://localhost:3000/api (proxied to Fastify 5000)
```

### Database Setup

**Option A: Docker (Recommended)**
```bash
docker run --name herledger-db \
  -e POSTGRES_USER=herledger \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:16

# In .env.local:
DATABASE_URL=postgresql://herledger:password@localhost:5432/herledger_dev
```

**Option B: Local PostgreSQL**
```bash
# macOS
brew install postgresql@16
brew services start postgresql@16

# Linux
sudo apt install postgresql-16

# Windows: Download installer from https://www.postgresql.org/download/windows/
```

**Then run migrations**:
```bash
cd herledger-app
pnpm db:migrate:dev
```

### Contract Development

```bash
# 1. Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"

# 2. Add wasm32 target
rustup target add wasm32v1-none

# 3. Install Stellar CLI
cargo install --locked stellar-cli@26.1.0

# 4. Build contracts
cd herledger-contract
bash ./scripts/build.sh

# 5. Verify WASM outputs
ls -lh target/wasm32v1-none/release/*.wasm
```

---

## Coding Standards

### TypeScript/JavaScript

**Style**:
- ESLint (enforced in CI)
- Prettier (auto-format)
- 2 spaces indentation

**Guidelines**:
- Explicit types over `any`
- Use async/await over callbacks
- Null-safe operators (`?.`, `??`)
- Descriptive variable names
- JSDoc for public functions

**Example**:
```typescript
/**
 * Register a new business on-chain
 * @param owner - Business owner principal
 * @param metadata - Business metadata (hashed off-chain)
 * @returns Business ID on success, null if owner already registered
 */
export async function registerBusiness(
  owner: string,
  metadata: string
): Promise<string | null> {
  if (!owner || !metadata) {
    throw new Error("Owner and metadata are required");
  }
  
  const existing = await db.businessProfile.findUnique({
    where: { ownerPrincipal: owner },
  });
  
  if (existing) {
    return null;
  }
  
  return db.businessProfile.create({
    data: { ownerPrincipal: owner, metadataHash: metadata },
  }).then(r => r.id);
}
```

### Rust/Smart Contracts

**Style**:
- `cargo fmt` for formatting
- `cargo clippy` for linting
- 4 spaces indentation

**Guidelines**:
- Document public functions with doc comments
- Use strong types (avoid string parsing)
- Handle errors explicitly
- Write tests for contract invariants

**Example**:
```rust
/// Register a business with owner and metadata
///
/// # Arguments
/// * `owner` - The principal of the business owner
/// * `wallet` - The Stellar wallet address for the business
/// * `metadata` - SHA-256 hash of business metadata
///
/// # Returns
/// Ok(business_id) on success
/// Err(ContractError) if owner already registered
pub fn register_business(
    env: &Env,
    owner: Address,
    wallet: Address,
    metadata: Bytes,
) -> Result<Bytes, ContractError> {
    owner.require_auth();
    
    if metadata.len() != 32 {
        return Err(ContractError::InvalidMetadataHash);
    }
    
    let existing = DATA.businesses.get(&owner);
    if existing.is_some() {
        return Err(ContractError::OwnerAlreadyRegistered);
    }
    
    // ... registration logic
    Ok(business_id)
}
```

### Git Commits

Keep commits focused and logical:

```bash
# Good: Small, focused changes
git commit -m "feat(api): add POST /disputes endpoint"

# Not great: Too many unrelated changes
git commit -m "fix stuff and update dependencies"
```

### Testing

**Write tests for**:
- New functions and features
- Bug fixes (test reproduces bug, then fix)
- Edge cases and error conditions

**Example**:
```typescript
describe("registerBusiness", () => {
  it("should register a new business", async () => {
    const owner = "GBF...";
    const metadata = "abc123";
    
    const result = await registerBusiness(owner, metadata);
    
    expect(result).toBeDefined();
    
    const registered = await db.businessProfile.findUnique({
      where: { ownerPrincipal: owner },
    });
    
    expect(registered?.metadataHash).toBe(metadata);
  });
  
  it("should not register if owner already exists", async () => {
    const owner = "GBF...";
    
    await registerBusiness(owner, "abc123");
    const result = await registerBusiness(owner, "def456");
    
    expect(result).toBeNull();
  });
});
```

---

## Review Process

### What We Look For

✅ **Good PR**:
- Clear, focused changes
- Tests included
- CI checks passing
- Well-documented code
- Follows coding standards

❌ **Issues We Flag**:
- Large, unfocused changes (split into smaller PRs)
- Missing tests
- No documentation
- CI checks failing
- Security concerns

### How to Respond to Feedback

- Address all comments
- Push new commits (don't force-push)
- Request re-review when ready
- Ask questions if feedback unclear
- Be respectful and collaborative

---

## Development Workflow

```
1. Fork on GitHub
2. Clone your fork locally
3. Create feature branch
4. Make changes + commit
5. Run tests: pnpm test
6. Push to your fork
7. Create PR on main repo
8. Wait for CI checks
9. Get 2 approvals
10. Maintainer merges
11. Delete branch
```

---

## Project Structure

```
HerLedger/
├── .github/
│   ├── workflows/ci.yml              # CI/CD pipeline
│   ├── SECURITY.md                   # Security policy
│   └── CODEOWNERS                    # Code ownership
├── herledger-contract/               # Smart contracts (Rust)
│   ├── contracts/
│   │   ├── business_registry/        # Business registration
│   │   ├── financial_ledger/         # Transaction ledger
│   │   └── attestation_registry/     # Third-party attestations
│   └── scripts/build.sh              # Build script
├── herledger-app/                    # Web application (TypeScript)
│   ├── apps/
│   │   └── web/                      # Next.js 16 frontend
│   ├── packages/
│   │   ├── sdk/                      # TypeScript SDK
│   │   ├── config/                   # Shared config
│   │   └── db/                       # Database client
│   ├── package.json                  # Monorepo root
│   └── pnpm-workspace.yaml           # Workspace config
├── docs/                             # Phase documentation
├── CONTRIBUTING.md                   # This file
├── SECURITY.md                       # Security policy
└── DEPLOYMENT_PLATFORMS.md           # Deployment guide
```

---

## Common Development Tasks

### Add a New API Endpoint

1. Create route file: `apps/web/app/api/[path]/route.ts`
2. Add Zod schema for validation: `apps/web/app/api/[path]/schema.ts`
3. Add tests: `apps/web/app/api/[path]/route.test.ts`
4. Update OpenAPI spec: `pnpm openapi:generate`
5. Update README/docs
6. Commit: `feat(api): add GET /[path] endpoint`

### Add a New Database Table

1. Update Prisma schema: `herledger-app/prisma/schema.prisma`
2. Create migration: `pnpm db:migrate:dev -- --name add_new_table`
3. Run migration: `pnpm db:migrate`
4. Add tests for model
5. Update SDK types if needed
6. Commit: `feat(db): add new_table schema`

### Add a New Smart Contract Function

1. Add function to contract: `herledger-contract/contracts/[contract]/src/lib.rs`
2. Add tests in contract
3. Build and verify: `bash herledger-contract/scripts/build.sh`
4. Update TypeScript SDK: `pnpm --filter @herledger/sdk generate:abi`
5. Add integration tests in app
6. Commit: `feat(contracts): add [function_name] method`

---

## Resources

- **Stellar Documentation**: https://developers.stellar.org
- **Soroban Docs**: https://soroban.stellar.org
- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **TypeScript Handbook**: https://www.typescriptlang.org/docs

---

## Questions?

- **GitHub Discussions**: For general questions and ideas
- **GitHub Issues**: For bugs and feature requests
- **Email**: reach out to the maintainers
- **Stellar Ecosystem**: https://stellar.org/ecosystem

---

## License

By contributing to HerLedger, you agree that your contributions will be licensed under the Apache License 2.0 (see LICENSE file).

## Thank You!

We appreciate all contributions to making HerLedger better for women entrepreneurs globally. 🚀
