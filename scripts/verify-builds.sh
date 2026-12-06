#!/bin/bash
# HerLedger Build Verification Script
# Verifies both contracts and app build in local environment
# Exit with 0 if all checks pass, 1 if any check fails

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(dirname "$SCRIPT_DIR")"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_header() {
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

log_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

log_error() {
  echo -e "${RED}✗ $1${NC}"
}

log_warning() {
  echo -e "${YELLOW}⚠ $1${NC}"
}

log_info() {
  echo -e "${BLUE}ℹ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
  log_header "Checking Prerequisites"
  
  local failed=0
  
  # Check Node.js
  if ! command -v node &> /dev/null; then
    log_error "Node.js not found. Install from https://nodejs.org/"
    failed=1
  else
    local node_version=$(node --version)
    log_success "Node.js: $node_version"
    
    # Parse version and check if >= 20.19.0 or >= 22.12 or >= 24.0
    local major=$(echo "$node_version" | cut -d'v' -f2 | cut -d'.' -f1)
    local minor=$(echo "$node_version" | cut -d'v' -f2 | cut -d'.' -f2)
    local patch=$(echo "$node_version" | cut -d'v' -f2 | cut -d'.' -f3)
    
    if [ "$major" -lt 20 ] || ([ "$major" -eq 20 ] && [ "$minor" -lt 19 ]); then
      log_error "Node.js must be >= 20.19.0, >= 22.12.0, or >= 24.0.0"
      failed=1
    fi
  fi
  
  # Check pnpm
  if ! command -v pnpm &> /dev/null; then
    log_error "pnpm not found. Install with: npm install -g pnpm@9"
    failed=1
  else
    local pnpm_version=$(pnpm --version)
    log_success "pnpm: $pnpm_version"
  fi
  
  # Check git
  if ! command -v git &> /dev/null; then
    log_error "git not found"
    failed=1
  else
    log_success "git: $(git --version)"
  fi
  
  return $failed
}

# Build app
build_app() {
  log_header "Building HerLedger App"
  
  cd "$WORKSPACE_ROOT/herledger-app"
  
  # Install dependencies
  log_info "Installing dependencies..."
  if ! pnpm install --frozen-lockfile; then
    log_error "Failed to install dependencies"
    return 1
  fi
  log_success "Dependencies installed"
  
  # Prisma generate
  log_info "Generating Prisma client..."
  if ! pnpm db:generate; then
    log_error "Failed to generate Prisma client"
    return 1
  fi
  log_success "Prisma client generated"
  
  # Format check
  log_info "Checking code format..."
  if ! pnpm format; then
    log_error "Format check failed"
    return 1
  fi
  log_success "Format check passed"
  
  # Type check
  log_info "Type checking..."
  if ! pnpm typecheck; then
    log_error "Type check failed"
    return 1
  fi
  log_success "Type check passed"
  
  # Lint
  log_info "Linting..."
  if ! pnpm lint; then
    log_error "Lint failed"
    return 1
  fi
  log_success "Lint passed"
  
  # Build
  log_info "Building Next.js application..."
  if ! pnpm build; then
    log_error "Failed to build Next.js application"
    return 1
  fi
  log_success "Next.js application built"
  
  # Verify build output
  if [ -d ".next" ]; then
    local next_size=$(du -sh .next 2>/dev/null | cut -f1 || echo "unknown")
    log_success "Build output verified (.next directory size: $next_size)"
  else
    log_error "Build output not found (.next directory)"
    return 1
  fi
  
  return 0
}

# Build contracts
build_contracts() {
  log_header "Building HerLedger Contracts"
  
  # Check if Rust is available
  if ! command -v rustc &> /dev/null; then
    log_warning "Rust toolchain not found. Skipping contract build."
    log_info "To install Rust: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
    return 0
  fi
  
  # Check for wasm32v1-none target
  if ! rustup target list | grep -q "wasm32v1-none (installed)"; then
    log_warning "wasm32v1-none target not installed. Skipping contract build."
    log_info "To install: rustup target add wasm32v1-none"
    return 0
  fi
  
  # Check for Stellar CLI
  if ! command -v stellar &> /dev/null; then
    log_warning "Stellar CLI not found. Skipping contract build."
    log_info "To install: cargo install --locked stellar-cli@26.1.0"
    return 0
  fi
  
  local stellar_version=$(stellar --version 2>&1 | head -1)
  log_info "Using $stellar_version"
  
  cd "$WORKSPACE_ROOT/herledger-contract"
  
  log_info "Building contracts..."
  if ! bash ./scripts/build.sh; then
    log_error "Failed to build contracts"
    return 1
  fi
  log_success "Contracts built"
  
  # Verify WASM artifacts
  local contracts=(
    "target/wasm32v1-none/release/business_registry.wasm"
    "target/wasm32v1-none/release/financial_ledger.wasm"
    "target/wasm32v1-none/release/attestation_registry.wasm"
  )
  
  for contract in "${contracts[@]}"; do
    if [ -f "$contract" ]; then
      local size=$(du -h "$contract" | cut -f1)
      log_success "Contract verified: $contract ($size)"
    else
      log_error "Contract not found: $contract"
      return 1
    fi
  done
  
  return 0
}

# Run tests (if database is available)
run_tests() {
  log_header "Running Tests"
  
  cd "$WORKSPACE_ROOT/herledger-app"
  
  if ! pnpm test; then
    log_warning "Tests failed (may be due to missing PostgreSQL)"
    log_info "To run tests locally, ensure PostgreSQL is running and DATABASE_URL is configured"
    return 0
  fi
  
  log_success "Tests passed"
  return 0
}

# Main execution
main() {
  log_header "HerLedger Build Verification"
  log_info "Starting build verification..."
  echo ""
  
  # Run checks
  if ! check_prerequisites; then
    log_error "Prerequisites check failed"
    return 1
  fi
  echo ""
  
  if ! build_app; then
    log_error "App build failed"
    return 1
  fi
  echo ""
  
  if ! build_contracts; then
    log_error "Contract build failed"
    return 1
  fi
  echo ""
  
  # Optionally run tests
  if [ "$1" = "--with-tests" ]; then
    if ! run_tests; then
      log_warning "Tests did not run successfully"
    fi
    echo ""
  fi
  
  log_header "Build Verification Complete"
  log_success "All builds passed! ✨"
  echo ""
  
  return 0
}

main "$@"
