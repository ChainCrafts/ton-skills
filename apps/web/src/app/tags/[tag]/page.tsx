import { PlaceholderPage } from "@/components/layout/placeholder-page";

export default function TagPage({ params }: { params: { tag: string } }) {
  return (
    <PlaceholderPage
      title={`Tag: ${params.tag}`}
      description="Tag pages are not part of the current milestone."
    />
  );
}
