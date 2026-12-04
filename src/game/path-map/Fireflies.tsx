import { useMemo } from "react";

interface FirefliesProps {
  count?: number;
  reducedMotion: boolean;
}

interface Fly {
  left: number;
  top: number;
  delay: number;
  duration: number;
  drift: number;
  size: number;
}

export function Fireflies({ count = 15, reducedMotion }: FirefliesProps) {
  const flies = useMemo<Fly[]>(() => {
    const sample = (seed: number) => {
      return (seed * 9301 + 49297) % 233280;
    };

    return Array.from({ length: count }, (_, index) => {
      const seed = index * 6;
      return {
        left: sample(seed + 1) % 100,
        top: 40 + (sample(seed + 2) % 60),
        delay: sample(seed + 3) % 6,
        duration: 6 + (sample(seed + 4) % 6),
        drift: 20 + (sample(seed + 5) % 40),
        size: 2 + (sample(seed + 6) % 3),
      };
    });
  }, [count]);

  return (
    <div className="pa-fireflies" aria-hidden="true">
      {flies.map((f, i) => (
        <span
          key={i}
          className="pa-firefly"
          style={
            reducedMotion
              ? { left: `${f.left}%`, top: `${f.top}%`, width: f.size, height: f.size, animation: "none" }
              : {
                  left: `${f.left}%`,
                  top: `${f.top}%`,
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  animationDelay: `${f.delay}s`,
                  animationDuration: `${f.duration}s`,
                  ["--pa-drift" as string]: `${f.drift}px`,
                }
          }
        />
      ))}
    </div>
  );
}
