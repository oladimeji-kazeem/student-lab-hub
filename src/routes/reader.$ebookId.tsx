import { createFileRoute } from "@tanstack/react-router";
import { SecureEbookReader } from "@/components/SecureEbookReader";

export const Route = createFileRoute("/reader/$ebookId")({
  component: ReaderRouteComponent,
});

function ReaderRouteComponent() {
  const { ebookId } = Route.useParams();
  return <SecureEbookReader ebookId={ebookId} />;
}
