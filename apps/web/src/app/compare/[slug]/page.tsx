import { PlaceholderPage } from "@/components/layout/placeholder-page";

export default function CompareDetailPage({ params }: { params: { slug: string } }) {
  return (
    <PlaceholderPage
      title={`Compare: ${params.slug}`}
      description="Comparison pages are not part of the shipped scope in this phase."
    />
  );
}
