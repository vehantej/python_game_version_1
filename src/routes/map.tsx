import { createFileRoute } from "@tanstack/react-router";
import { GameApp } from "@/game/path-map/GameApp";

const PATH_FONTS =
  "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=JetBrains+Mono:wght@400;600;700&family=Nunito:wght@400;600;700;800&display=swap";

export const Route = createFileRoute("/map")({
  component: GameApp,
  head: () => ({
    meta: [
      { title: "PyArena · Python Path" },
      { name: "description", content: "Explore the Python path, complete lessons, and face Gloon the Slug." },
      { property: "og:title", content: "PyArena · Python Path" },
      { property: "og:description", content: "Explore the Python path, complete lessons, and face Gloon the Slug." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: PATH_FONTS },
    ],
  }),
});
