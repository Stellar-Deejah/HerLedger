#!/bin/bash

# HerLedger Soroban Contract Deployment Script
# Usage: ./scripts/deploy.sh [testnet|mainnet]

set -e

NETWORK=${1:-testnet}
echo "🚀 Deploying HerLedger contracts to $NETWORK..."

# Check if network is valid
if [[ "$NETWORK" != "testnet" && "$NETWORK" != "mainnet" ]]; then
    echo "❌ Invalid network. Use: testnet or mainnet"
    exit 1
fi

# Set Stellar network passphrase
if [[ "$NETWORK" == "testnet" ]]; then
    export STELLAR_NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
    export SOROBAN_RPC_URL="https://soroban-testnet.stellar.org"
    echo "📡 Using Stellar Testnet"
else
    export STELLAR_NETWORK_PASSPHRASE="Public Global Stellar Network ; September 2015"
    export SOROBAN_RPC_URL="https://soroban-mainnet.stellar.org"
    echo "📡 Using Stellar Mainnet"
fi

# Build all contracts
echo ""
echo "🔨 Building contracts..."
cargo build --manifest-path contracts/business_registry/Cargo.toml --target wasm32-unknown-unknown --release
cargo build --manifest-path contracts/financial_ledger/Cargo.toml --target wasm32-unknown-unknown --release
cargo build --manifest-path contracts/attestation_registry/Cargo.toml --target wasm32-unknown-unknown --release

# Get contract WASM paths
BUSINESS_REGISTRY_WASM="contracts/business_registry/target/wasm32-unknown-unknown/release/business_registry.wasm"
FINANCIAL_LEDGER_WASM="contracts/financial_ledger/target/wasm32-unknown-unknown/release/financial_ledger.wasm"
ATTESTATION_REGISTRY_WASM="contracts/attestation_registry/target/wasm32-unknown-unknown/release/attestation_registry.wasm"

# Deploy BusinessRegistry
echo ""
echo "📦 Deploying BusinessRegistry..."
BUSINESS_REGISTRY_ID=$(soroban contract deploy \
    --network $NETWORK \
    --source default \
    --wasm $BUSINESS_REGISTRY_WASM)
echo "✅ BusinessRegistry: $BUSINESS_REGISTRY_ID"

# Deploy FinancialLedger
echo ""
echo "📦 Deploying FinancialLedger..."
FINANCIAL_LEDGER_ID=$(soroban contract deploy \
    --network $NETWORK \
    --source default \
    --wasm $FINANCIAL_LEDGER_WASM)
echo "✅ FinancialLedger: $FINANCIAL_LEDGER_ID"

# Deploy AttestationRegistry
echo ""
echo "📦 Deploying AttestationRegistry..."
ATTESTATION_REGISTRY_ID=$(soroban contract deploy \
    --network $NETWORK \
    --source default \
    --wasm $ATTESTATION_REGISTRY_WASM)
echo "✅ AttestationRegistry: $ATTESTATION_REGISTRY_ID"

# Display results
echo ""
echo "🎉 Deployment Complete!"
echo ""
echo "Save these contract IDs to your .env file:"
echo "SOROBAN_BUSINESS_REGISTRY=$BUSINESS_REGISTRY_ID"
echo "SOROBAN_FINANCIAL_LEDGER=$FINANCIAL_LEDGER_ID"
echo "SOROBAN_ATTESTATION_REGISTRY=$ATTESTATION_REGISTRY_ID"
echo ""
echo "📄 Network: $NETWORK"
echo "🔗 Explorer: https://stellar.expert/explorer/$NETWORK"
