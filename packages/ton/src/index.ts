export interface TonConnectMessage {
  address: string;
  amount: string;
  payload?: string;
  stateInit?: string;
}

export interface TonConnectTransactionRequest {
  validUntil: number;
  messages: TonConnectMessage[];
}

export interface TonConnectSession {
  account: {
    address: string;
    network: string;
    walletName?: string;
  };
  connectedAt: string;
}

export interface TonConnectManifestResolutionOptions {
  origin: string;
  manifestPath?: string;
  manifestUrl?: string;
}

export interface DemoTransactionOptions {
  to?: string;
  amountNano?: string;
  payload?: string;
  validForSeconds?: number;
  now?: number;
}

const DEFAULT_DEMO_ADDRESS = "EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c";
const DEFAULT_DEMO_AMOUNT_NANO = "10000000";
const DEFAULT_MANIFEST_PATH = "/tonconnect-manifest.json";

function trimTrailingSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export function resolveTonConnectManifestUrl({
  origin,
  manifestPath = DEFAULT_MANIFEST_PATH,
  manifestUrl
}: TonConnectManifestResolutionOptions): string {
  if (manifestUrl) {
    return new URL(manifestUrl).toString();
  }

  return new URL(manifestPath, `${trimTrailingSlash(origin)}/`).toString();
}

export function formatTonAddress(address: string): string {
  if (address.length <= 12) {
    return address;
  }

  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function buildDemoTransactionRequest({
  to = DEFAULT_DEMO_ADDRESS,
  amountNano = DEFAULT_DEMO_AMOUNT_NANO,
  payload = "TONSkills demo transaction",
  validForSeconds = 5 * 60,
  now = Date.now()
}: DemoTransactionOptions = {}): TonConnectTransactionRequest {
  return {
    validUntil: Math.floor(now / 1000) + validForSeconds,
    messages: [
      {
        address: to,
        amount: amountNano,
        payload
      }
    ]
  };
}
