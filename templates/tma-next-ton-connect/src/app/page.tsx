import {
  buildDemoTransactionRequest,
  formatTonAddress,
  resolveTonConnectManifestUrl,
} from "@tonskills/ton";

import { RuntimePanel } from "@/components/runtime-panel";

function getAppOrigin(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "https://example.com";
}

export default function HomePage() {
  const manifestUrl = resolveTonConnectManifestUrl({
    origin: getAppOrigin(),
  });
  const demoRequest = buildDemoTransactionRequest();
  const firstMessage = demoRequest.messages[0];

  return (
    <main>
      <section className="hero">
        <span className="pill">TONSkills starter</span>
        <h1>Telegram Mini App skeleton with a real TON Connect contract.</h1>
        <p>
          This template keeps the first integration slice honest: one manifest, one Telegram
          runtime probe, and one demo transaction payload you can replace with product logic.
        </p>
      </section>

      <div className="grid">
        <section className="panel">
          <h2>Manifest resolution</h2>
          <p className="muted">
            Wallet SDKs should resolve the checked-in manifest instead of inventing it in code.
          </p>
          <pre>{manifestUrl}</pre>
        </section>

        <section className="panel">
          <h2>Demo transaction payload</h2>
          <p className="muted">
            Use a typed request shape before you wire in app-specific send logic.
          </p>
          <ul>
            <li>Recipient: {firstMessage ? formatTonAddress(firstMessage.address) : "unknown"}</li>
            <li>Amount nano: {firstMessage?.amount ?? "unknown"}</li>
            <li>Valid until: {demoRequest.validUntil}</li>
          </ul>
          <pre>{JSON.stringify(demoRequest, null, 2)}</pre>
        </section>

        <RuntimePanel />
      </div>
    </main>
  );
}
