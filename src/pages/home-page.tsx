import { SiteNav } from "@/components/layout/site-nav";
import { HeroSection } from "@/components/scene/hero-section";
import { useSound } from "@/hooks/use-sound";
import { useNavigate } from "@tanstack/react-router";

export function HomePage() {
  const { muted, toggleMuted, play } = useSound();
  const navigate = useNavigate();

  const beginHunt = () => {
    play("confirm");
    void navigate({ to: "/map" });
  };

  return (
    <div className="app-shell">
      <SiteNav muted={muted} onToggleMuted={toggleMuted} onBegin={beginHunt} />
      <main>
        <HeroSection onBegin={beginHunt} />
      </main>
    </div>
  );
}