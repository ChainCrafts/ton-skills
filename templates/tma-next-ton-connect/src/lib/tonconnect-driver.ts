import type { TonConnectSession, TonConnectTransactionRequest } from "@tonskills/ton";

export interface TonConnectSendResult {
  approvedAt: string;
  boc?: string;
  mode: "mock" | "real";
}

export interface TonConnectDriver {
  readonly mode: "mock" | "real";
  restoreConnection(): Promise<TonConnectSession | null>;
  connect(): Promise<TonConnectSession>;
  disconnect(): Promise<void>;
  sendTransaction(request: TonConnectTransactionRequest): Promise<TonConnectSendResult>;
}

export interface MockTonConnectDriverOptions {
  session?: TonConnectSession;
  sendResultBoc?: string;
}

interface ConnectedWallet {
  account: {
    address: string;
    chain: string;
  };
  device?: {
    appName?: string;
  };
}

interface TonConnectUIInstance {
  wallet: ConnectedWallet | null;
  connectionRestored: Promise<boolean>;
  openModal(): Promise<void>;
  disconnect(): Promise<void>;
  sendTransaction(request: TonConnectTransactionRequest): Promise<{ boc?: string }>;
  onStatusChange(
    callback: (wallet: ConnectedWallet | null) => void,
    errorsHandler?: (error: Error) => void
  ): () => void;
}

function mapWalletToSession(wallet: ConnectedWallet): TonConnectSession {
  return {
    account: {
      address: wallet.account.address,
      network: wallet.account.chain,
      walletName: wallet.device?.appName
    },
    connectedAt: new Date().toISOString()
  };
}

async function loadTonConnectUI(): Promise<{
  TonConnectUI: new (options: { manifestUrl: string }) => TonConnectUIInstance;
}> {
  return import("@tonconnect/ui");
}

async function waitForWallet(ui: TonConnectUIInstance): Promise<ConnectedWallet> {
  if (ui.wallet) {
    return ui.wallet;
  }

  return new Promise<ConnectedWallet>((resolve, reject) => {
    const timeout = setTimeout(() => {
      unsubscribe();
      reject(new Error("Timed out waiting for wallet connection."));
    }, 60_000);

    const unsubscribe = ui.onStatusChange(
      (wallet) => {
        if (!wallet) {
          return;
        }

        clearTimeout(timeout);
        unsubscribe();
        resolve(wallet);
      },
      (error) => {
        clearTimeout(timeout);
        unsubscribe();
        reject(error);
      }
    );

    ui.openModal().catch((error: unknown) => {
      clearTimeout(timeout);
      unsubscribe();
      reject(error instanceof Error ? error : new Error("Failed to open TON Connect modal."));
    });
  });
}

export function createMockTonConnectDriver({
  session = {
    account: {
      address: "EQC2mockAddressForStarterFlow00000000000000000000001",
      network: "-239",
      walletName: "Mock Wallet"
    },
    connectedAt: new Date(0).toISOString()
  },
  sendResultBoc = "te6ccgEBAQEAAwAABwE="
}: MockTonConnectDriverOptions = {}): TonConnectDriver {
  let currentSession: TonConnectSession | null = null;

  return {
    mode: "mock",
    async restoreConnection() {
      return currentSession;
    },
    async connect() {
      currentSession = {
        ...session,
        connectedAt: new Date().toISOString()
      };
      return currentSession;
    },
    async disconnect() {
      currentSession = null;
    },
    async sendTransaction() {
      if (!currentSession) {
        throw new Error("Connect a wallet before sending the demo transaction.");
      }

      return {
        approvedAt: new Date().toISOString(),
        boc: sendResultBoc,
        mode: "mock"
      };
    }
  };
}

export function createRealTonConnectDriver(options: { manifestUrl: string }): TonConnectDriver {
  let uiPromise: Promise<TonConnectUIInstance> | null = null;

  async function getUi(): Promise<TonConnectUIInstance> {
    if (typeof window === "undefined") {
      throw new Error("TON Connect UI must run in a browser.");
    }

    if (!uiPromise) {
      uiPromise = loadTonConnectUI().then(({ TonConnectUI }) => new TonConnectUI(options));
    }

    return uiPromise;
  }

  return {
    mode: "real",
    async restoreConnection() {
      const ui = await getUi();
      await ui.connectionRestored.catch(() => false);
      return ui.wallet ? mapWalletToSession(ui.wallet) : null;
    },
    async connect() {
      const ui = await getUi();
      const wallet = await waitForWallet(ui);
      return mapWalletToSession(wallet);
    },
    async disconnect() {
      const ui = await getUi();
      await ui.disconnect();
    },
    async sendTransaction(request) {
      const ui = await getUi();

      if (!ui.wallet) {
        throw new Error("Connect a wallet before sending the demo transaction.");
      }

      const result = await ui.sendTransaction(request);

      return {
        approvedAt: new Date().toISOString(),
        boc: result.boc,
        mode: "real"
      };
    }
  };
}
