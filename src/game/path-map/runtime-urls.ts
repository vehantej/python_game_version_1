export const HOME_URL = "/";

export const studioTopicUrl = (topicId: string) =>
  `/play-preview?topic=${encodeURIComponent(topicId)}`;

export const mapUrl = (completedTopicId?: string) =>
  completedTopicId ? `/map?completed=${encodeURIComponent(completedTopicId)}` : "/map";

export const arenaBossUrl = (lesson: number = 1, stones: number = 5) =>
  `/boss-fight?lesson=${lesson}&stones=${encodeURIComponent(stones)}`;

export const mapBossDefeatedUrl = (stars: number, score: number) =>
  `/map?bossDefeated=1&stars=${encodeURIComponent(stars)}&score=${encodeURIComponent(score)}`;
