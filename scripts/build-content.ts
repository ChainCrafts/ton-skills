import { ContentValidationError, buildGeneratedIndexes } from "@tonskills/content-engine";

function exitWithError(error: unknown): never {
  if (error instanceof ContentValidationError) {
    console.error(error.message);
    for (const issue of error.issues) {
      console.error(`- ${issue}`);
    }
  } else if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(String(error));
  }

  process.exit(1);
}

try {
  const artifacts = await buildGeneratedIndexes();
  const routeableEntryCount =
    artifacts.skills.length +
    artifacts.recipes.length +
    artifacts.checklists.length +
    artifacts.compare.length +
    artifacts.glossary.length;

  console.log(
    `Wrote ${artifacts.manifest.generatedFiles.length} generated content files for ${routeableEntryCount} routeable entries.`,
  );
} catch (error) {
  exitWithError(error);
}
