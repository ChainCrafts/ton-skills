/**
 * Minimal Transaction Verification Example
 *
 * This demonstrates the core frontend loop for confirming an on-chain transaction
 * using TonAPI after the wallet has approved the signature.
 */

const MOCK_TONAPI_URL = "https://testnet.tonapi.io/v2/blockchain/accounts";
const POLL_INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 10;

export type VerificationState = "pending" | "confirmed" | "failed" | "expired";

interface VerificationParams {
  expectedQueryId: string;
  senderAddress: string;
}

export async function verifyTransactionLoop(params: VerificationParams): Promise<VerificationState> {
  console.log(`[Verify] Starting loop for sender: ${params.senderAddress}, queryId: ${params.expectedQueryId}`);

  let attempts = 0;

  while (attempts < MAX_ATTEMPTS) {
    attempts++;
    console.log(`[Verify] Attempt ${attempts}/${MAX_ATTEMPTS}...`);

    try {
      // In production, use TonAPI trace or events endpoint for the sender account
      const res = await fetch(`${MOCK_TONAPI_URL}/${params.senderAddress}/events?limit=5`);
      if (!res.ok) throw new Error("API error");

      const data = await res.json();

      // Look for the specific query_id matching our parameter
      const matchedEvent = data.events?.find((event: any) =>
        event.actions.some((action: any) =>
          action.TonTransfer?.query_id === params.expectedQueryId ||
          action.JettonTransfer?.query_id === params.expectedQueryId
        )
      );

      if (matchedEvent) {
        const isSuccess = matchedEvent.actions.every((action: any) => action.status !== "failed");

        if (isSuccess) {
          console.log("[Verify] Verified: Confirmed correctly on chain.");
          return "confirmed";
        } else {
          console.log("[Verify] Verified: Transaction executed but failed (bounced/reverted).");
          return "failed";
        }
      }

    } catch (e) {
      console.warn("[Verify] Network warning during poll, continuing...");
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  console.log("[Verify] Expired: Timeout reached.");
  return "expired";
}

// Demo invocation (only in Node.js)
if (typeof process !== 'undefined' && process.argv && import.meta.url === `file://${process.argv[1]}`) {
  verifyTransactionLoop({
    expectedQueryId: "84729188371982",
    senderAddress: "0QDL...test"
  }).then(state => console.log(`Final State: ${state}`));
}
