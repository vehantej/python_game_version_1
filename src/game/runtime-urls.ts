export const mapUrl = (completedTopicId?: string) =>
  completedTopicId ? `/map?completed=${encodeURIComponent(completedTopicId)}` : "/map";
