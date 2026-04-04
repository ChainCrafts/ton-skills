export interface TelegramLaunchContext {
  platform: string | null;
  startParam: string | null;
  version: string | null;
  themeParams: Record<string, string>;
}

export interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: Record<string, unknown>;
  version?: string;
  platform?: string;
  ready?: () => void;
  expand?: () => void;
  setBackgroundColor?: (color: string) => void;
}

export interface WindowLikeWithTelegram {
  location?: {
    search?: string;
  };
  Telegram?: {
    WebApp?: TelegramWebApp;
  };
}

export interface InitTelegramMiniAppOptions {
  backgroundColor?: string;
  expand?: boolean;
  windowLike?: WindowLikeWithTelegram;
}

function getQueryString(source?: string): string {
  if (!source) {
    return "";
  }

  return source.startsWith("?") ? source.slice(1) : source;
}

function parseThemeParams(value: string | null): Record<string, string> {
  if (!value) {
    return {};
  }

  try {
    const parsed = JSON.parse(value) as Record<string, unknown>;

    return Object.fromEntries(
      Object.entries(parsed).flatMap(([key, item]) =>
        typeof item === "string" ? [[key, item]] : []
      )
    );
  } catch {
    return {};
  }
}

export function getTelegramWebApp(windowLike?: WindowLikeWithTelegram): TelegramWebApp | null {
  const scope =
    windowLike ??
    (typeof window !== "undefined" ? (window as unknown as WindowLikeWithTelegram) : undefined);

  return scope?.Telegram?.WebApp ?? null;
}

export function isTelegramMiniAppRuntime(windowLike?: WindowLikeWithTelegram): boolean {
  return getTelegramWebApp(windowLike) !== null;
}

export function parseTelegramLaunchContext(source?: string): TelegramLaunchContext {
  const params = new URLSearchParams(getQueryString(source));

  return {
    platform: params.get("tgWebAppPlatform"),
    startParam: params.get("tgWebAppStartParam"),
    version: params.get("tgWebAppVersion"),
    themeParams: parseThemeParams(params.get("tgWebAppThemeParams"))
  };
}

export function initTelegramMiniApp({
  backgroundColor,
  expand = true,
  windowLike
}: InitTelegramMiniAppOptions = {}): {
  context: TelegramLaunchContext;
  webApp: TelegramWebApp | null;
} {
  const scope =
    windowLike ??
    (typeof window !== "undefined" ? (window as unknown as WindowLikeWithTelegram) : undefined);
  const search = scope?.location?.search;
  const context = parseTelegramLaunchContext(search);
  const webApp = getTelegramWebApp(scope);

  webApp?.ready?.();

  if (expand) {
    webApp?.expand?.();
  }

  if (backgroundColor) {
    webApp?.setBackgroundColor?.(backgroundColor);
  }

  return { context, webApp };
}
