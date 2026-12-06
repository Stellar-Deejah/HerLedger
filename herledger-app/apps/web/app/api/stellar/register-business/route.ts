/**
 * POST /api/stellar/register-business
 * 
 * Register a business on-chain with Soroban
 */

import { NextRequest, NextResponse } from "next/server";
import { createSorobanClient } from "@herledger/sdk";
import { loadKeypair, addressToDid } from "@herledger/sdk";

interface RegisterBusinessRequest {
  businessId: string;
  name: string;
  industry: string;
  region: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: RegisterBusinessRequest = await request.json();

    // Validate input
    if (!body.businessId || !body.name || !body.industry || !body.region) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get Soroban client
    const soroban = createSorobanClient();

    // Load server keypair for contract calls
    // In production, use a secure key management service
    const serverKeypair = loadKeypair(process.env.STELLAR_PRIVATE_KEY || "");

    // Build transaction to register business
    const txXdr = await soroban.registerBusiness(
      serverKeypair,
      body.businessId,
      {
        name: body.name,
        industry: body.industry,
        region: body.region,
      }
    );

    // Submit transaction
    const resultXdr = await soroban.submitTransaction(txXdr, serverKeypair);

    // Return success
    return NextResponse.json(
      {
        status: "success",
        message: "Business registered on-chain",
        data: {
          businessId: body.businessId,
          name: body.name,
          onChainAddress: addressToDid(serverKeypair.publicKey()),
          transactionXdr: resultXdr,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error registering business:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to register business",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
