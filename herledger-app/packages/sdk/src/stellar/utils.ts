/**
 * Stellar/Soroban utility functions
 */

import { Keypair, StrKey, sign, verify } from "@stellar/js-sdk";
import { createHash } from "crypto";

/**
 * Generate a new Stellar keypair
 */
export function generateKeypair(): Keypair {
  return Keypair.random();
}

/**
 * Load keypair from secret key
 */
export function loadKeypair(secretKey: string): Keypair {
  return Keypair.fromSecret(secretKey);
}

/**
 * Validate Stellar address
 */
export function isValidStellarAddress(address: string): boolean {
  try {
    StrKey.decodeEd25519PublicKey(address);
    return address.startsWith("G") && address.length === 56;
  } catch {
    return false;
  }
}

/**
 * Validate Stellar secret key
 */
export function isValidStellarSecret(secret: string): boolean {
  try {
    StrKey.decodeEd25519SecretSeed(secret);
    return secret.startsWith("S") && secret.length === 56;
  } catch {
    return false;
  }
}

/**
 * Hash data for signing (SHA-256)
 */
export function hashData(data: string | Buffer): Buffer {
  if (typeof data === "string") {
    data = Buffer.from(data, "utf-8");
  }
  return createHash("sha256").update(data).digest();
}

/**
 * Sign data with Stellar keypair
 */
export function signData(
  data: string | Buffer,
  keypair: Keypair
): {
  signature: string;
  publicKey: string;
} {
  const hash = hashData(data);
  const signatureBuffer = keypair.sign(hash);
  return {
    signature: signatureBuffer.toString("hex"),
    publicKey: keypair.publicKey(),
  };
}

/**
 * Verify signature
 */
export function verifySignature(
  data: string | Buffer,
  signature: string,
  publicKey: string
): boolean {
  try {
    const hash = hashData(data);
    const keypair = Keypair.fromPublicKey(publicKey);
    const signatureBuffer = Buffer.from(signature, "hex");
    return keypair.verify(hash, signatureBuffer);
  } catch {
    return false;
  }
}

/**
 * Convert amount to stroops (1 XLM = 10,000,000 stroops)
 */
export function lumensToStroops(lumens: number | string): string {
  const num = typeof lumens === "string" ? parseFloat(lumens) : lumens;
  return Math.floor(num * 10_000_000).toString();
}

/**
 * Convert stroops to lumens
 */
export function stroopsToLumens(stroops: number | string): string {
  const num = typeof stroops === "string" ? BigInt(stroops) : BigInt(stroops);
  return (Number(num) / 10_000_000).toFixed(7);
}

/**
 * Format credential for W3C format
 */
export function formatW3CCredential(
  issuer: string,
  subject: string,
  claim: Record<string, unknown>,
  signature: string
): {
  "@context": string;
  type: string[];
  issuer: string;
  credentialSubject: Record<string, unknown>;
  proof: Record<string, unknown>;
} {
  return {
    "@context": "https://www.w3.org/2018/credentials/v1",
    type: ["VerifiableCredential", "HerLedgerAttestation"],
    issuer: `did:stellar:${issuer}`,
    credentialSubject: {
      id: `did:stellar:${subject}`,
      ...claim,
    },
    proof: {
      type: "Ed25519Signature2018",
      created: new Date().toISOString(),
      verificationMethod: `did:stellar:${issuer}#key-1`,
      signatureValue: signature,
    },
  };
}

/**
 * Generate event hash for immutability
 */
export function generateEventHash(eventData: Record<string, unknown>): string {
  const json = JSON.stringify(eventData);
  return hashData(json).toString("hex");
}

/**
 * Convert address to DID format
 */
export function addressToDid(address: string): string {
  return `did:stellar:${address}`;
}

/**
 * Extract address from DID
 */
export function didToAddress(did: string): string {
  if (!did.startsWith("did:stellar:")) {
    throw new Error("Invalid DID format");
  }
  return did.replace("did:stellar:", "");
}

export default {
  generateKeypair,
  loadKeypair,
  isValidStellarAddress,
  isValidStellarSecret,
  hashData,
  signData,
  verifySignature,
  lumensToStroops,
  stroopsToLumens,
  formatW3CCredential,
  generateEventHash,
  addressToDid,
  didToAddress,
};
