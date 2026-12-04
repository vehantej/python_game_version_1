export const GLOON = { health: 240, speed: 120, startX: 930, floor: 630, maxX: 1190, dizzyDuration: 3400, dizzyMultiplier: 1.5 } as const;
export function bossCooldown(random: number, enraged: boolean) { return (1400 + random * 1100) / (enraged ? 1.35 : 1); }
export function shouldEnrage(health: number, alreadyEnraged: boolean) { return health > 0 && health < 120 && !alreadyEnraged; }
