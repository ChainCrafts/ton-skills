import * as assert from "node:assert/strict";
import { test } from "node:test";

import { createMockTonConnectDriver } from "../../templates/tma-next-ton-connect/src/lib/tonconnect-driver.ts";
import { StarterController } from "../../templates/tma-next-ton-connect/src/lib/starter-controller.ts";

test("starter controller boots, connects a mock wallet, and sends the demo request", async () => {
  const controller = new StarterController({
    driver: createMockTonConnectDriver(),
    origin: "https://example.org",
    manifestUrl: "https://example.org/tonconnect-manifest.json",
    demo: {
      payload: "Integration smoke request",
    },
  });

  const initial = await controller.init();

  assert.equal(initial.title, "TON + Telegram starter");
  assert.equal(initial.runtimeLabel, "Browser preview");
  assert.equal(initial.walletState, "disconnected");
  assert.equal(initial.demoRequest.messages[0]?.payload, "Integration smoke request");

  const connected = await controller.connectWallet();

  assert.equal(connected.walletState, "connected");
  assert.match(connected.formattedAddress ?? "", /\.\.\./);
  assert.equal(connected.session?.account.walletName, "Mock Wallet");

  const sent = await controller.sendDemoTransaction();

  assert.equal(sent.actionState, "sent");
  assert.equal(sent.lastResult?.mode, "mock");
  assert.equal(sent.lastResult?.boc, "te6ccgEBAQEAAwAABwE=");
});
