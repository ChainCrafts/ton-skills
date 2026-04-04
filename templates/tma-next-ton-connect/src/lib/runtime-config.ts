export interface StarterRuntimeConfig {
  tonConnectMode: "mock" | "real";
  manifestUrl?: string;
  demoReceiver?: string;
  demoAmountNano?: string;
  demoPayload?: string;
}

export function getStarterRuntimeConfig(): StarterRuntimeConfig {
  const tonConnectMode = process.env.NEXT_PUBLIC_TONCONNECT_MODE === "real" ? "real" : "mock";

  return {
    tonConnectMode,
    manifestUrl: process.env.NEXT_PUBLIC_TONCONNECT_MANIFEST_URL,
    demoReceiver: process.env.NEXT_PUBLIC_DEMO_RECEIVER,
    demoAmountNano: process.env.NEXT_PUBLIC_DEMO_AMOUNT_NANO,
    demoPayload: process.env.NEXT_PUBLIC_DEMO_PAYLOAD
  };
}
