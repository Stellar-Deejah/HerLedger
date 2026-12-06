/**
 * Stellar/Soroban Integration Module
 */

export {
  SorobanClient,
  STELLAR_NETWORKS,
  createSorobanClient,
  type StellarNetwork,
  type ContractAddresses,
} from "./soroban-client";

export {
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
} from "./utils";
