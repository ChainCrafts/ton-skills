import {
  buildDemoTransactionRequest,
  formatTonAddress,
  resolveTonConnectManifestUrl,
  type DemoTransactionOptions,
  type TonConnectSession,
  type TonConnectTransactionRequest
} from "@tonskills/ton";
import { initTelegramMiniApp, type TelegramLaunchContext, type WindowLikeWithTelegram } from "@tonskills/telegram";

import type { TonConnectDriver, TonConnectSendResult } from "./tonconnect-driver";

export interface StarterControllerOptions {
  driver: TonConnectDriver;
  origin: string;
  manifestPath?: string;
  manifestUrl?: string;
  demo?: DemoTransactionOptions;
  telegramWindow?: WindowLikeWithTelegram;
}

export interface StarterSnapshot {
  eyebrow: string;
  title: string;
  description: string;
  manifestUrl: string;
  runtimeLabel: string;
  runtimeContext: TelegramLaunchContext;
  walletState: "disconnected" | "connecting" | "connected" | "error";
  actionState: "idle" | "sending" | "sent" | "error";
  session: TonConnectSession | null;
  formattedAddress: string | null;
  demoRequest: TonConnectTransactionRequest;
  lastEvent: string;
  lastResult: TonConnectSendResult | null;
}

const EMPTY_RUNTIME_CONTEXT: TelegramLaunchContext = {
  platform: null,
  startParam: null,
  version: null,
  themeParams: {}
};

export function createInitialStarterSnapshot(): StarterSnapshot {
  return {
    eyebrow: "TONSkills starter",
    title: "TON + Telegram starter",
    description: "Connect a wallet, keep Telegram runtime state legible, and send one narrow demo request.",
    manifestUrl: "",
    runtimeLabel: "Loading runtime context",
    runtimeContext: EMPTY_RUNTIME_CONTEXT,
    walletState: "disconnected",
    actionState: "idle",
    session: null,
    formattedAddress: null,
    demoRequest: buildDemoTransactionRequest(),
    lastEvent: "Initialize the starter to inspect runtime state and restore any previous wallet session.",
    lastResult: null
  };
}

function getRuntimeLabel(context: TelegramLaunchContext, hasTelegramShell: boolean): string {
  if (!hasTelegramShell) {
    return "Browser preview";
  }

  if (context.platform) {
    return `Telegram Mini App (${context.platform})`;
  }

  return "Telegram Mini App";
}

export class StarterController {
  private readonly driver: TonConnectDriver;
  private readonly options: StarterControllerOptions;
  private snapshotState: StarterSnapshot;

  constructor(options: StarterControllerOptions) {
    this.driver = options.driver;
    this.options = options;
    this.snapshotState = createInitialStarterSnapshot();
  }

  snapshot(): StarterSnapshot {
    return {
      ...this.snapshotState,
      runtimeContext: {
        ...this.snapshotState.runtimeContext,
        themeParams: { ...this.snapshotState.runtimeContext.themeParams }
      },
      session: this.snapshotState.session
        ? {
            ...this.snapshotState.session,
            account: { ...this.snapshotState.session.account }
          }
        : null,
      demoRequest: {
        ...this.snapshotState.demoRequest,
        messages: this.snapshotState.demoRequest.messages.map((message) => ({ ...message }))
      },
      lastResult: this.snapshotState.lastResult ? { ...this.snapshotState.lastResult } : null
    };
  }

  async init(): Promise<StarterSnapshot> {
    const { context, webApp } = initTelegramMiniApp({
      backgroundColor: "#10151f",
      windowLike: this.options.telegramWindow
    });
    const manifestUrl = resolveTonConnectManifestUrl({
      origin: this.options.origin,
      manifestPath: this.options.manifestPath,
      manifestUrl: this.options.manifestUrl
    });

    this.snapshotState = {
      ...this.snapshotState,
      manifestUrl,
      runtimeContext: context,
      runtimeLabel: getRuntimeLabel(context, webApp !== null),
      demoRequest: buildDemoTransactionRequest(this.options.demo),
      lastEvent: `Runtime ready in ${webApp ? "Telegram-aware" : "browser-only"} mode.`
    };

    const restoredSession = await this.driver.restoreConnection();

    if (restoredSession) {
      this.applySession(restoredSession);
      this.snapshotState.lastEvent = "Restored a previous wallet session.";
    }

    return this.snapshot();
  }

  async connectWallet(): Promise<StarterSnapshot> {
    this.snapshotState.walletState = "connecting";
    this.snapshotState.lastEvent = `Opening the ${this.driver.mode} TON Connect flow.`;

    try {
      const session = await this.driver.connect();
      this.applySession(session);
      this.snapshotState.lastEvent = "Wallet connected and session state is now explicit in the app.";
      return this.snapshot();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Wallet connection failed.";
      this.snapshotState.walletState = "error";
      this.snapshotState.lastEvent = message;
      return this.snapshot();
    }
  }

  async disconnectWallet(): Promise<StarterSnapshot> {
    await this.driver.disconnect();
    this.snapshotState.walletState = "disconnected";
    this.snapshotState.actionState = "idle";
    this.snapshotState.session = null;
    this.snapshotState.formattedAddress = null;
    this.snapshotState.lastResult = null;
    this.snapshotState.lastEvent = "Wallet disconnected.";
    return this.snapshot();
  }

  async sendDemoTransaction(): Promise<StarterSnapshot> {
    if (!this.snapshotState.session) {
      this.snapshotState.actionState = "error";
      this.snapshotState.lastEvent = "Connect a wallet before sending the demo transaction.";
      return this.snapshot();
    }

    this.snapshotState.actionState = "sending";
    this.snapshotState.lastEvent = "Sending the demo transaction request through TON Connect.";

    try {
      const result = await this.driver.sendTransaction(this.snapshotState.demoRequest);
      this.snapshotState.actionState = "sent";
      this.snapshotState.lastResult = result;
      this.snapshotState.lastEvent = "The demo request completed and the result is available for inspection.";
      return this.snapshot();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Demo transaction failed.";
      this.snapshotState.actionState = "error";
      this.snapshotState.lastEvent = message;
      return this.snapshot();
    }
  }

  private applySession(session: TonConnectSession) {
    this.snapshotState.session = session;
    this.snapshotState.formattedAddress = formatTonAddress(session.account.address);
    this.snapshotState.walletState = "connected";
  }
}
