import { createFileRoute } from "@tanstack/react-router";
import { BossFightPage } from "@/features/boss-fight/components/BossFightPage";
import "@/features/boss-fight/arena.css";

export const Route = createFileRoute("/boss-fight")({
  component: BossFightPage,
  head: () => ({
    meta: [
      { title: "Gloon the Slug · Pip & Python Boss Fight" },
      {
        name: "description",
        content: "Face Gloon in the moonlit mushroom swamp using the Python Stones you earned.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700;800;900&family=Nunito+Sans:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
});
