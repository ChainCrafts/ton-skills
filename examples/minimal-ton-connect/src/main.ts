import {
  buildDemoTransactionRequest,
  formatTonAddress,
  resolveTonConnectManifestUrl
} from "../../../packages/ton/src/index.js";

const root = document.querySelector<HTMLDivElement>("#app");

if (!root) {
  throw new Error("Expected #app root element.");
}

const exampleAddress = "EQC2minimalExampleAddress00000000000000000000001";
const manifestUrl = resolveTonConnectManifestUrl({
  origin: window.location.origin || "http://localhost:4173"
});
const request = buildDemoTransactionRequest({
  payload: "Minimal TON Connect example"
});

root.innerHTML = `
  <h1>Minimal TON Connect example</h1>
  <p>This fixture proves the shared TON helper surface is reusable outside the full starter.</p>
  <ul>
    <li><strong>Formatted address:</strong> ${formatTonAddress(exampleAddress)}</li>
    <li><strong>Resolved manifest URL:</strong> ${manifestUrl}</li>
    <li><strong>Message count:</strong> ${request.messages.length}</li>
  </ul>
  <pre>${JSON.stringify(request, null, 2)}</pre>
`;
