import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/pages/home-page";
import homeStyles from "@/features/home/home.css?url";

const HOME_FONTS =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Lilita+One&family=Nunito:wght@400;600;700;800;900&display=swap";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "PyArena — Code. Evolve. Collect." },
      {
        name: "description",
        content:
          "Hatch Pip, solve Python challenges, win powers, and collect legendary cards in a magical jungle.",
      },
      { property: "og:title", content: "PyArena — Code. Evolve. Collect." },
      {
        property: "og:description",
        content: "A playful jungle adventure where every Python challenge helps Pip evolve.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: HOME_FONTS },
      { rel: "stylesheet", href: homeStyles },
    ],
  }),
});
