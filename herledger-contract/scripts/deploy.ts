/**
 * TypeScript Soroban Contract Deployment Script
 * 
 * Usage:
 *   pnpm deploy:testnet
 *   pnpm deploy:mainnet
 */

import { exec } from "child_process";
import { promisify } from "util";
import { writeFileSync, readFileSync } from "fs";
import path from "path";

const execAsync = promisify(exec);

interface DeploymentConfig {
  network: "testnet" | "mainnet";
  sorobanUrl: string;
  horizonUrl: string;
  passphrase: string;
}

const NETWORKS: Record<string, DeploymentConfig> = {
  testnet: {
    network: "testnet",
    sorobanUrl: "https://soroban-testnet.stellar.org",
    horizonUrl: "https://horizon-testnet.stellar.org",
    passphrase: "Test SDF Network ; September 2015",
  },
  mainnet: {
    network: "mainnet",
    sorobanUrl: "https://soroban-mainnet.stellar.org",
    horizonUrl: "https://horizon.stellar.org",
    passphrase: "Public Global Stellar Network ; September 2015",
  },
};

interface DeployedContracts {
  network: string;
  timestamp: string;
  contracts: {
    businessRegistry: string;
    financialLedger: string;
    attestationRegistry: string;
  };
}

async function buildContract(contractName: string): Promise<string> {
  console.log(`🔨 Building ${contractName}...`);

  const wasmPath = `contracts/${contractName}/target/wasm32-unknown-unknown/release/${contractName.replace(/_/g, "-")}.wasm`;

  try {
    await execAsync(
      `cargo build --manifest-path contracts/${contractName}/Cargo.toml --target wasm32-unknown-unknown --release`,
      { cwd: path.resolve(__dirname, "..") }
    );
    console.log(`✅ ${contractName} built successfully`);
    return wasmPath;
  } catch (error) {
    console.error(`❌ Failed to build ${contractName}:`, error);
    throw error;
  }
}

async function deployContract(
  contractName: string,
  wasmPath: string,
  network: string
): Promise<string> {
  console.log(`📦 Deploying ${contractName} to ${network}...`);

  try {
    const { stdout } = await execAsync(
      `soroban contract deploy --network ${network} --source default --wasm ${wasmPath}`,
      { env: { ...process.env } }
    );

    const contractId = stdout.trim();
    console.log(`✅ ${contractName} deployed: ${contractId}`);
    return contractId;
  } catch (error) {
    console.error(`❌ Failed to deploy ${contractName}:`, error);
    throw error;
  }
}

async function deploy(networkName: "testnet" | "mainnet"): Promise<void> {
  const config = NETWORKS[networkName];
  if (!config) {
    throw new Error(`Invalid network: ${networkName}`);
  }

  console.log(`\n🚀 Starting HerLedger Contract Deployment`);
  console.log(`📡 Network: ${networkName}`);
  console.log(`🔗 Soroban RPC: ${config.sorobanUrl}\n`);

  try {
    // Build contracts
    const businessRegistryWasm = await buildContract("business_registry");
    const financialLedgerWasm = await buildContract("financial_ledger");
    const attestationRegistryWasm = await buildContract("attestation_registry");

    // Deploy contracts
    const businessRegistryId = await deployContract(
      "business_registry",
      businessRegistryWasm,
      networkName
    );
    const financialLedgerId = await deployContract(
      "financial_ledger",
      financialLedgerWasm,
      networkName
    );
    const attestationRegistryId = await deployContract(
      "attestation_registry",
      attestationRegistryWasm,
      networkName
    );

    // Save deployment info
    const deployment: DeployedContracts = {
      network: networkName,
      timestamp: new Date().toISOString(),
      contracts: {
        businessRegistry: businessRegistryId,
        financialLedger: financialLedgerId,
        attestationRegistry: attestationRegistryId,
      },
    };

    const deploymentFile = path.resolve(
      __dirname,
      `../deployments/${networkName}-deployment.json`
    );
    writeFileSync(deploymentFile, JSON.stringify(deployment, null, 2));

    // Display results
    console.log("\n🎉 Deployment Complete!\n");
    console.log("📋 Contract Addresses:");
    console.log(`   BusinessRegistry:     ${businessRegistryId}`);
    console.log(`   FinancialLedger:      ${financialLedgerId}`);
    console.log(`   AttestationRegistry:  ${attestationRegistryId}\n`);

    console.log("📝 Environment Variables (.env):");
    console.log(`   STELLAR_NETWORK=\${networkName}`);
    console.log(`   SOROBAN_BUSINESS_REGISTRY=${businessRegistryId}`);
    console.log(`   SOROBAN_FINANCIAL_LEDGER=${financialLedgerId}`);
    console.log(`   SOROBAN_ATTESTATION_REGISTRY=${attestationRegistryId}\n`);

    console.log("📍 Explorer Links:");
    console.log(
      `   https://stellar.expert/explorer/${networkName}/contract/${businessRegistryId}`
    );
    console.log(
      `   https://stellar.expert/explorer/${networkName}/contract/${financialLedgerId}`
    );
    console.log(
      `   https://stellar.expert/explorer/${networkName}/contract/${attestationRegistryId}\n`);

    console.log(`📄 Deployment saved to: ${deploymentFile}`);
  } catch (error) {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  }
}

// Run deployment
const network = (process.argv[2] as "testnet" | "mainnet") || "testnet";
deploy(network).catch((error) => {
  console.error("Deployment error:", error);
  process.exit(1);
});
