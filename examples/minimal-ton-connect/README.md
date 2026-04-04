# `minimal-ton-connect`

This example is intentionally small. It does not try to be a product surface.

It exists to prove that the first shared TON helper package is actually reusable outside the main starter.

## What It Uses

- `buildDemoTransactionRequest(...)`
- `formatTonAddress(...)`
- `resolveTonConnectManifestUrl(...)`

## Build

```bash
npm --prefix examples/minimal-ton-connect run build
```

Then serve `examples/minimal-ton-connect/index.html` with any static file server. The build emits the example entrypoint at `dist/examples/minimal-ton-connect/src/main.js` together with the compiled shared TON helper module it imports.
