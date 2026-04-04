import { buildContentManifest } from "@tonskills/content-engine";

const manifest = await buildContentManifest();

console.log(
  `Wrote ${manifest.generatedFile} with ${manifest.collections.length} collections at ${manifest.generatedAt}.`,
);
