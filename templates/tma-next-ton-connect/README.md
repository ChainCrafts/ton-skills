# TMA Next TON Connect

Minimal TONSkills starter for a Telegram Mini App that keeps Telegram launch state, wallet-connect contract state, and the first demo transaction payload easy to inspect.

## What is included

- Next.js App Router shell
- checked-in `tonconnect-manifest.json`
- shared TON helpers from `@tonskills/ton`
- Telegram runtime detection via `@tonskills/telegram`
- one demo transaction payload you can replace with product logic

## Commands

```bash
pnpm --filter @tonskills/tma-next-ton-connect dev
pnpm --filter @tonskills/tma-next-ton-connect build
npm --prefix templates/tma-next-ton-connect test
```

## Environment

`NEXT_PUBLIC_APP_URL` controls the origin used when resolving the TON Connect manifest in app code.

`public/tonconnect-manifest.json` should be updated before shipping the starter on a real HTTPS domain.

## Scope

This template is intentionally narrow. It is a starter contract, not a framework:

- one page
- one manifest
- one runtime probe
- one typed transaction request

Build outward from there.
