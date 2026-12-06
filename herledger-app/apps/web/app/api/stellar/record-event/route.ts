/**
 * POST /api/stellar/record-event
 * 
 * Record a financial event on-chain with Soroban
 */

import { NextRequest, NextResponse } from "next/server";
import { createSorobanClient } from "@herledger/sdk";
import { loadKeypair, generateEventHash, hashData } from "@herledger/sdk";

interface RecordEventRequest {
  businessId: string;
  type: "Sale" | "Payment" | "Receivable";
  amount: number;
  counterpartyId: string;
  date: string;
  metadata?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    const body: RecordEventRequest = await request.json();

    // Validate input
    if (
      !body.businessId ||
      !body.type ||
      !body.amount ||
      !body.counterpartyId ||
      !body.date
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (body.amount <= 0) {
      return NextResponse.json(
        { error: "Amount must be positive" },
        { status: 400 }
      );
    }

    // Get Soroban client
    const soroban = createSorobanClient();

    // Load server keypair
    const serverKeypair = loadKeypair(process.env.STELLAR_PRIVATE_KEY || "");

    // Create event data
    const eventData = {
      businessId: body.businessId,
      type: body.type,
      amount: body.amount,
      counterpartyId: body.counterpartyId,
      date: body.date,
      metadata: body.metadata || {},
      timestamp: Math.floor(Date.now() / 1000),
    };

    // Generate event hash for immutability
    const eventHash = generateEventHash(eventData);

    // Build transaction to record event
    const txXdr = await soroban.recordEvent(serverKeypair, {
      type: body.type,
      amount: BigInt(Math.floor(body.amount * 100)), // Convert to cents
      counterpartyId: body.counterpartyId,
      timestamp: Math.floor(new Date(body.date).getTime() / 1000),
    });

    // Submit transaction
    const resultXdr = await soroban.submitTransaction(txXdr, serverKeypair);

    // Return success
    return NextResponse.json(
      {
        status: "success",
        message: "Event recorded on-chain",
        data: {
          businessId: body.businessId,
          type: body.type,
          amount: body.amount,
          eventHash: eventHash,
          transactionXdr: resultXdr,
          recordedAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error recording event:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to record event",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
