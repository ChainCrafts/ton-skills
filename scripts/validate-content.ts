import { ContentValidationError, validateContent } from "@tonskills/content-engine";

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
  const artifacts = await validateContent();
  const routeableEntryCount =
    artifacts.skills.length +
    artifacts.recipes.length +
    artifacts.checklists.length +
    artifacts.compare.length +
    artifacts.glossary.length;

  console.log(
    `Validated ${routeableEntryCount} routeable entries across ${artifacts.manifest.collections.length} collections.`,
  );
} catch (error) {
  exitWithError(error);
}
