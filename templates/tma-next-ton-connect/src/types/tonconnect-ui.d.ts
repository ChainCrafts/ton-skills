declare module "@tonconnect/ui" {
  export interface ConnectedWallet {
    account: {
      address: string;
      chain: string;
    };
    device?: {
      appName?: string;
    };
  }

  export interface SendTransactionResponse {
    boc?: string;
  }

  export class TonConnectUI {
    constructor(options: { manifestUrl: string });
    wallet: ConnectedWallet | null;
    connectionRestored: Promise<boolean>;
    openModal(): Promise<void>;
    disconnect(): Promise<void>;
    sendTransaction(request: unknown): Promise<SendTransactionResponse>;
    onStatusChange(
      callback: (wallet: ConnectedWallet | null) => void,
      errorsHandler?: (error: Error) => void
    ): () => void;
  }
}
