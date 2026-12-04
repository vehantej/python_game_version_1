export const mapUrl = (attemptScore?: number) =>
  `/map${attemptScore === undefined ? "" : `?bossScore=${encodeURIComponent(attemptScore)}`}`;

export const mapBossAttemptUrl = (score: number) =>
  `/map?bossScore=${encodeURIComponent(score)}`;

export const mapBossDefeatedUrl = (stars: number, score: number) =>
  `/map?bossDefeated=1&stars=${encodeURIComponent(stars)}&score=${encodeURIComponent(score)}`;
