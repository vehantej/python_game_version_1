import { useEffect } from "react";
import { JourneyScreen } from "./JourneyScreen";
import { LESSONS } from "./data/lessons";
import { useProgress } from "./useProgress";
import { HOME_URL, studioTopicUrl } from "./runtime-urls";

const ALL_TOPICS = LESSONS.flatMap((lesson) => lesson.topics);
const BOSS_TOPICS = LESSONS.find((lesson) => lesson.id === "lesson-1")?.topics ?? [];

export function GameApp() {
  const { state, completeTopic, defeatBoss, recordBossScore } = useProgress();

  // When the studio sends us back after a topic is solved, record it here so
  // the map advances. The topic id travels in ?completed=…
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasCompletedTopic = params.has("completed");
    const completed = params.get("completed");
    if (completed) {
      const topic = ALL_TOPICS.find((t) => t.id === completed);
      if (topic) completeTopic(topic.id, topic.badgeImage);
      params.delete("completed");
    }
    // When the boss fight sends us back after a victory, mark the boss defeated.
    const bossDefeated = params.get("bossDefeated");
    const hasBossScore = params.has("bossScore");
    const bossScore = parseInt(params.get("bossScore") ?? "0", 10) || 0;
    const allTrialsComplete = BOSS_TOPICS.every(
      (topic) =>
        state.completedTopics.includes(topic.id) &&
        state.earnedBadges.includes(topic.badgeImage),
    );
    if (hasBossScore && allTrialsComplete && bossScore >= 0) {
      recordBossScore(bossScore);
      params.delete("bossScore");
    }
    if (bossDefeated === "1") {
      const stars = parseInt(params.get("stars") ?? "0", 10) || 0;
      const score = parseInt(params.get("score") ?? "0", 10) || 0;
      if (allTrialsComplete && stars >= 1 && stars <= 3 && score >= 0) {
        defeatBoss(stars, score);
      }
      params.delete("bossDefeated");
      params.delete("stars");
      params.delete("score");
    }
    if (hasCompletedTopic || bossDefeated === "1" || hasBossScore) {
      const query = params.toString();
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}`,
      );
    }
  }, [completeTopic, defeatBoss, recordBossScore, state]);

  return (
    <JourneyScreen
      onOpenTopic={(id) => {
        window.location.href = studioTopicUrl(id);
      }}
      onExit={() => {
        window.location.href = HOME_URL;
      }}
    />
  );
}
