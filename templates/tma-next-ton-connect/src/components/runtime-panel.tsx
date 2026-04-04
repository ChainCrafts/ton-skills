"use client";

import { initTelegramMiniApp, isTelegramMiniAppRuntime } from "@tonskills/telegram";
import { useEffect, useState } from "react";

interface RuntimeState {
  isTelegramRuntime: boolean;
  platform: string | null;
  startParam: string | null;
  version: string | null;
}

export function RuntimePanel() {
  const [state, setState] = useState<RuntimeState>({
    isTelegramRuntime: false,
    platform: null,
    startParam: null,
    version: null,
  });

  useEffect(() => {
    const { context } = initTelegramMiniApp({
      backgroundColor: "#f5f7fb",
      expand: false,
    });

    setState({
      isTelegramRuntime: isTelegramMiniAppRuntime(),
      platform: context.platform,
      startParam: context.startParam,
      version: context.version,
    });
  }, []);

  return (
    <section className="panel">
      <h2>Telegram runtime</h2>
      <p className="muted">
        The starter can render outside Telegram, but it still reports the launch context when the
        Mini App shell is present.
      </p>
      <div className="grid two-up">
        <div>
          <span className="pill">
            {state.isTelegramRuntime ? "Telegram runtime detected" : "Browser fallback mode"}
          </span>
        </div>
        <div className="muted">
          Platform: {state.platform ?? "unknown"}
          <br />
          Start param: {state.startParam ?? "none"}
          <br />
          Version: {state.version ?? "unknown"}
        </div>
      </div>
    </section>
  );
}
