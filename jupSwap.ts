import { createJupiterApiClient, QuoteGetRequest } from "@jup-ag/api";
import { LAMPORTS_PER_SOL, VersionedTransaction } from "@solana/web3.js";

import { connection, wallet } from "./constants.js";
import logger from "./logger.js";
import fs from "fs/promises"
export interface SwapParams {
  inputMint: string;
  outputMint: string;
  amount: number;
  slippageBps: number;
}

const jupiterQuoteApi = createJupiterApiClient();
export async function executeJupiterSwap({
  inputMint,
  outputMint,
  amount,
  slippageBps,
}: SwapParams): Promise<string | null> {
  const startTime = performance.now();
  try {
    // Get quote
    const quoteParams: QuoteGetRequest = {
      inputMint,
      outputMint,
      amount: amount,
      slippageBps,
    };

    const quote = await jupiterQuoteApi.quoteGet(quoteParams);
    if (!quote) {
      throw new Error("Unable to get quote");
    }

    // Get swap transaction
    const swapResponse = await jupiterQuoteApi.swapPost({
      swapRequest: {
        quoteResponse: quote,
        userPublicKey: wallet.publicKey.toBase58(),
        dynamicComputeUnitLimit: true,
        // dynamicSlippage: true,
        prioritizationFeeLamports: {
          priorityLevelWithMaxLamports: {
            maxLamports: 0.003 * LAMPORTS_PER_SOL,
            priorityLevel: "high",
          },
        },
      },
    });

    // Deserialize transaction
    const swapTransactionBuf = Buffer.from(
      swapResponse.swapTransaction,
      "base64"
    );

    const transaction = VersionedTransaction.deserialize(swapTransactionBuf);

    // Sign transaction
    transaction.sign([wallet.payer]);
    // const signature = getSignature(transaction);

    // Simulate transaction
    // const { value: simulatedTransactionResponse } =
    //   await connection.simulateTransaction(transaction, {
    //     replaceRecentBlockhash: true,
    //     commitment: "processed",
    //   });
    // const { err, logs } = simulatedTransactionResponse;

    // if (err) {
    //   console.error("Simulation Error:", { err, logs });
    //   return null;
    // }

    // Execute transaction
    const serializedTransaction = Buffer.from(transaction.serialize());
    // const blockhash = transaction.message.recentBlockhash;
    const signature = await connection.sendRawTransaction(
      serializedTransaction,
      { skipPreflight: true }
    );
    // const transactionResponse = await transactionSenderAndConfirmationWaiter({
    //   connection,
    //   serializedTransaction,
    //   blockhashWithExpiryBlockHeight: {
    //     blockhash,
    //     lastValidBlockHeight: swapResponse.lastValidBlockHeight,
    //   },
    // });

    // if (!transactionResponse) {
    //   console.error("Transaction not confirmed");
    //   return null;
    // }

    // if (transactionResponse.meta?.err) {
    //   console.error("Transaction Error:", transactionResponse.meta?.err);
    //   return null;
    // }

    const txUrl = `https://solscan.io/tx/${signature}`;
    const endTime = performance.now();
    const duration = endTime - startTime;
    logger.info(`Transaction successful ${duration.toFixed(2)}ms: ${txUrl} `);
    if (inputMint === "So11111111111111111111111111111111111111112") {
      await fs.appendFile("buy.txt", `${outputMint} \n\n`)
    }
    return signature;
  } catch (error) {
    logger.error("Error executing swap:", error);
    return null;
  }
}
