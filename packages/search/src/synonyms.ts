const SYNONYM_GROUPS = [
  ["api", "apis"],
  ["app", "apps"],
  ["contract", "contracts"],
  ["explorer", "explorers"],
  ["jetton", "jettons"],
  ["message", "messages"],
  ["rpc", "rpcs"],
  ["wallet", "wallets"],
  ["tma", "telegram", "mini", "app", "apps"],
] as const;

const SYNONYM_LOOKUP = new Map<string, string[]>();

for (const group of SYNONYM_GROUPS) {
  for (const token of group) {
    SYNONYM_LOOKUP.set(token, [...group]);
  }
}

function singularize(token: string): string | null {
  if (token.length <= 4 || !token.endsWith("s") || token.endsWith("ss")) {
    return null;
  }

  return token.slice(0, -1);
}

export function expandNormalizedToken(token: string): string[] {
  const values = new Set<string>();
  if (token.length > 0) {
    values.add(token);
  }

  const singular = singularize(token);
  if (singular) {
    values.add(singular);
  }

  const plural = token.length > 0 && !token.endsWith("s") ? `${token}s` : null;
  if (plural) {
    values.add(plural);
  }

  for (const candidate of SYNONYM_LOOKUP.get(token) ?? []) {
    values.add(candidate);
    const candidateSingular = singularize(candidate);
    if (candidateSingular) {
      values.add(candidateSingular);
    }
  }

  return [...values].sort((left, right) => left.localeCompare(right));
}
