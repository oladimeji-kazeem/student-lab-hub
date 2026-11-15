import { createFileRoute } from "@tanstack/react-router";
import { JavaLab } from "@/components/JavaLab";

export const Route = createFileRoute("/lab/java")({
  head: () => ({
    meta: [
      { title: "Java Programming Lab — GardiaLab" },
      {
        name: "description",
        content: "Compile and execute Java 17/21 code online in your browser with OOP, Scanner, Collections, and interactive input.",
      },
      { property: "og:title", content: "Java Programming Lab — GardiaLab" },
      { property: "og:description", content: "Write and execute Java in the browser with no JDK install." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: JavaLab,
});

