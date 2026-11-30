import { createFileRoute } from "@tanstack/react-router";
import { EbooksModule } from "@/components/EbooksModule";

export const Route = createFileRoute("/ebooks")({
  head: () => ({
    meta: [
      { title: "HTML Ebooks & DRM Publications — GardiaLab" },
      {
        name: "description",
        content:
          "Purchase, read online, and download DRM-protected academic HTML ebooks with strict anti-copy and 2-device licensing.",
      },
    ],
  }),
  component: EbooksModule,
});
