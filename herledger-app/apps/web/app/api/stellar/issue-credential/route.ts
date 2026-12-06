/**
 * POST /api/stellar/issue-credential
 * 
 * Issue a verifiable credential on-chain with Soroban
 */

import { NextRequest, NextResponse } from "next/server";
import { createSorobanClient } from "@herledger/sdk";
import {
  loadKeypair,
  signData,
  formatW3CCredential,
  addressToDid,
} from "@herledger/sdk";

interface IssueCredentialRequest {
  businessId: string;
  eventId: string;
  issuerBusinessId: string;
  claim: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    const body: IssueCredentialRequest = await request.json();

    // Validate input
    if (
      !body.businessId ||
      !body.eventId ||
      !body.issuerBusinessId ||
      !body.claim
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get Soroban client
    const soroban = createSorobanClient();

    // Load server keypair (issuer)
    const issuerKeypair = loadKeypair(process.env.STELLAR_PRIVATE_KEY || "");

    // Create claim JSON
    const claimJson = JSON.stringify(body.claim);

    // Sign the claim
    const { signature, publicKey } = signData(claimJson, issuerKeypair);

    // Format as W3C credential
    const credential = formatW3CCredential(
      publicKey,
      body.businessId,
      body.claim,
      signature
    );

    // Build transaction to issue credential
    const txXdr = await soroban.issueCredential(issuerKeypair, {
      businessId: body.businessId,
      eventId: body.eventId,
      claim: body.claim,
      signature: signature,
    });

    // Submit transaction
    const resultXdr = await soroban.submitTransaction(txXdr, issuerKeypair);

    // Return success with W3C credential
    return NextResponse.json(
      {
        status: "success",
        message: "Credential issued on-chain",
        data: {
          credential: credential,
          businessId: body.businessId,
          eventId: body.eventId,
          issuer: addressToDid(publicKey),
          issuedAt: new Date().toISOString(),
          transactionXdr: resultXdr,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error issuing credential:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to issue credential",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
