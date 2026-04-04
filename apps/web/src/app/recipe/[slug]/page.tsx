import { PlaceholderPage } from "@/components/layout/placeholder-page";

export default function RecipeDetailPage({ params }: { params: { slug: string } }) {
  return (
    <PlaceholderPage
      title={`Recipe: ${params.slug}`}
      description="Recipe rendering is intentionally deferred. The route exists only as a build-safe placeholder."
    />
  );
}
