"use client";

import { useEffect, useRef, useState } from "react";

import { createRealTonConnectDriver, createMockTonConnectDriver, type TonConnectDriver } from "@/lib/tonconnect-driver";
import {
  createInitialStarterSnapshot,
  StarterController,
  type StarterSnapshot
} from "@/lib/starter-controller";
import type { StarterRuntimeConfig } from "@/lib/runtime-config";

function createDriver(config: StarterRuntimeConfig, manifestUrl: string): TonConnectDriver {
  if (config.tonConnectMode === "real") {
    return createRealTonConnectDriver({ manifestUrl });
  }

  return createMockTonConnectDriver();
}

export function StarterApp({ config }: { config: StarterRuntimeConfig }) {
  const [snapshot, setSnapshot] = useState<StarterSnapshot>(() => createInitialStarterSnapshot());
  const controllerRef = useRef<StarterController | null>(null);

  useEffect(() => {
    const origin = window.location.origin;
    const controller = new StarterController({
      driver: createDriver(config, config.manifestUrl ?? `${origin}/tonconnect-manifest.json`),
      origin,
      manifestUrl: config.manifestUrl,
      demo: {
        to: config.demoReceiver,
        amountNano: config.demoAmountNano,
        payload: config.demoPayload
      }
    });

    controllerRef.current = controller;

    let active = true;

    controller.init().then((nextSnapshot) => {
      if (active) {
        setSnapshot(nextSnapshot);
      }
    });

    return () => {
      active = false;
    };
  }, [config]);

  async function run(
    operation: (controller: StarterController) => Promise<StarterSnapshot>
  ): Promise<void> {
    const controller = controllerRef.current;

    if (!controller) {
      return;
    }

    const nextSnapshot = await operation(controller);
    setSnapshot(nextSnapshot);
  }

  return (
    <div className="starter-shell">
      <section className="hero-card">
        <span className="eyebrow">{snapshot.eyebrow}</span>
        <h1>{snapshot.title}</h1>
        <p>{snapshot.description}</p>
        <div className="hero-actions">
          <button onClick={() => run((controller) => controller.connectWallet())} type="button">
            Connect wallet
          </button>
          <button onClick={() => run((controller) => controller.sendDemoTransaction())} type="button">
            Send demo request
          </button>
          <button className="button-secondary" onClick={() => run((controller) => controller.disconnectWallet())} type="button">
            Disconnect
          </button>
        </div>
      </section>

      <div className="panel-grid">
        <article className="panel">
          <h2>Runtime</h2>
          <dl>
            <div>
              <dt>Mode</dt>
              <dd>{config.tonConnectMode}</dd>
            </div>
            <div>
              <dt>Shell</dt>
              <dd>{snapshot.runtimeLabel}</dd>
            </div>
            <div>
              <dt>Manifest</dt>
              <dd>{snapshot.manifestUrl}</dd>
            </div>
            <div>
              <dt>Start parameter</dt>
              <dd>{snapshot.runtimeContext.startParam ?? "none"}</dd>
            </div>
          </dl>
        </article>

        <article className="panel">
          <h2>Wallet session</h2>
          <dl>
            <div>
              <dt>Status</dt>
              <dd>{snapshot.walletState}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{snapshot.formattedAddress ?? "Not connected"}</dd>
            </div>
            <div>
              <dt>Network</dt>
              <dd>{snapshot.session?.account.network ?? "Unknown"}</dd>
            </div>
            <div>
              <dt>Wallet</dt>
              <dd>{snapshot.session?.account.walletName ?? "No wallet selected"}</dd>
            </div>
          </dl>
        </article>
      </div>

      <article className="panel">
        <h2>Demo transaction request</h2>
        <pre>{JSON.stringify(snapshot.demoRequest, null, 2)}</pre>
      </article>

      <article className="panel">
        <h2>Latest event</h2>
        <p>{snapshot.lastEvent}</p>
        <p className="muted">
          The controller keeps Telegram state, wallet state, and the post-action result separate so
          reopen and retry paths stay legible.
        </p>
      </article>

      {snapshot.lastResult ? (
        <article className="panel">
          <h2>Latest result</h2>
          <pre>{JSON.stringify(snapshot.lastResult, null, 2)}</pre>
        </article>
      ) : null}
    </div>
  );
}
