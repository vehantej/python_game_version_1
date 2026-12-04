export type Action = 'bite' | 'tail' | 'wind' | 'spell' | 'dodge';
export const PIP = { health: 100, speed: 270, minX: 150, floor: 612, startX: 250 } as const;
export const ACTIONS = {
  bite: { cooldown: 600, damage: 14, range: 380, knockback: 30, duration: 620 },
  tail: { cooldown: 950, damage: 18, range: 340, knockback: 120, duration: 680 },
  wind: { cooldown: 2800, damage: 16, range: Infinity, knockback: 60, duration: 760 },
  spell: { cooldown: 7000, damage: 6, range: Infinity, knockback: 0, duration: 920 },
  dodge: { cooldown: 1100, damage: 0, range: 0, knockback: 0, duration: 380 },
} as const;
export function clampStones(value: number) { return Math.max(0, Math.min(9, Math.floor(Number.isFinite(value) ? value : 5))); }
export function victoryStars(health: number) { return health > 60 ? 3 : health > 30 ? 2 : 1; }
export function victoryScore(health: number, stones: number) {
  return Math.round(Math.max(0, health) * 10 + Math.max(0, stones) * 100);
}
export function canFinish(health: number, stones: number) { return health > 0 && health <= 48 && stones >= 1; }
