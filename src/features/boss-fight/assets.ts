const B = "/assets/boss-fight/";

export const registry = {
  "pip-idle": { url: `${B}Emerald Diamondmarked Snake Mascot (1).png`, width: 222, height: 259 },
  "pip-ready": { url: `${B}Fierce Emerald Diamond Snake.png`, width: 335, height: 268 },
  "pip-dash": { url: `${B}Emerald Snake Attack Dash.png`, width: 558, height: 132 },
  "pip-bite-hit": { url: `${B}Emerald Snake Impact Burst.png`, width: 563, height: 123 },
  "pip-tail-windup": { url: `${B}Glossy Emerald Snake Strike.png`, width: 386, height: 272 },
  "pip-tail-whip": { url: `${B}Fierce Emerald Snake Strike.png`, width: 409, height: 194 },
  "pip-wind-charge": { url: `${B}Emerald Wind Serpent Attack.png`, width: 348, height: 259 },
  "pip-wind-release": { url: `${B}Emerald Wind Serpent Attack (1).png`, width: 374, height: 269 },
  "pip-spell-cast": { url: `${B}Hypnotic Emerald Magic Snake.png`, width: 240, height: 298 },
  "pip-spell-release": { url: `${B}Hypnotic Emerald Serpent Blast.png`, width: 373, height: 249 },
  "pip-hurt-light": { url: `${B}Startled Emerald Snake Impact.png`, width: 236, height: 291 },
  "pip-hurt-heavy": { url: `${B}Stunned Green Snake Recoil.png`, width: 294, height: 296 },
  "pip-dodge": { url: `${B}Startled Glow Snake in Motion.png`, width: 396, height: 262 },
  "pip-tired": { url: `${B}Tired Emerald Snake Sticker.png`, width: 364, height: 243 },
  "pip-defeated": { url: `${B}Dizzy Defeated Emerald Snake.png`, width: 393, height: 174 },
  "pip-victory": { url: `${B}Joyful Emerald Snake Celebration Sticker.png`, width: 269, height: 300 },
  "gloon-idle": { url: `${B}Glowing Starry Slug Monster.png`, width: 403, height: 333 },
  "gloon-roar": { url: `${B}Roaring Purple Slime Monster.png`, width: 360, height: 355 },
  "gloon-spit": { url: `${B}ElevenLabs_Background_removal.png`, width: 445, height: 274 },
  "gloon-slam": { url: `${B}Enraged Purple Slime Monster Attack.png`, width: 439, height: 329 },
  "gloon-hurt": { url: `${B}Stunned Purple Slug Monster-Photoroom.png`, width: 372, height: 339 },
  "gloon-dizzy": { url: `${B}Dizzy Purple Slime Monster with Stars.png`, width: 380, height: 368 },
  "gloon-defeated": { url: `${B}Defeated Purple Slime Monster.png`, width: 438, height: 172 },
  "fx-wind": { url: `${B}Cyan Whirlwind Slash with Leaves.png`, width: 347, height: 128 },
  "fx-vortex": { url: `${B}Neon Purple-Gold Magic Vortex-Photoroom.png`, width: 249, height: 126 },
  "fx-stars": { url: `${B}Golden Star Swirl VFX Orbital.png`, width: 288, height: 133 },
  "bg-main": { url: `${B}Moonlit Mushroom Swamp Arena.png`, width: 1280, height: 720 },
  "bg-far": { url: `${B}Moonlit Mushroom Valley.png`, width: 1280, height: 720 },
  "bg-foreground": { url: `${B}Bioluminescent Forest Overlay Frame.png`, width: 1280, height: 720 },
  "stone-bite": { url: `${B}stone-bite.png`, width: 112, height: 112 },
  "stone-tail": { url: `${B}stone-tail.png`, width: 104, height: 104 },
  "stone-wind": { url: `${B}stone-wind.png`, width: 104, height: 104 },
  "stone-spell": { url: `${B}stone-spell.png`, width: 112, height: 112 },
} as const;
export type SpriteKey = keyof typeof registry;
export type LoadedSprite = { image: HTMLCanvasElement; width: number; height: number; anchorX: number };
export type SpriteMap = Map<SpriteKey, LoadedSprite>;
export type PreloadResult = { sprites: SpriteMap; failed: SpriteKey[] };
let cached: Promise<PreloadResult> | null = null;
export function preload(onProgress: (progress: number) => void): Promise<PreloadResult> {
  if (cached) { onProgress(1); return cached; }
  cached = (async () => {
    const sprites: SpriteMap = new Map();
    const failed: SpriteKey[] = [];
    const entries = Object.entries(registry) as [SpriteKey, (typeof registry)[SpriteKey]][];
    let loaded = 0;
    await Promise.all(entries.map(async ([key, asset]) => {
      try {
        const image = new Image(); image.crossOrigin = 'anonymous'; image.src = asset.url;
        await image.decode();
        const source = document.createElement('canvas'); source.width = image.naturalWidth; source.height = image.naturalHeight;
        const ctx = source.getContext('2d'); if (!ctx) throw new Error('Your browser cannot open the arena.');
        ctx.drawImage(image, 0, 0);
        let left = 0, top = 0, right = source.width, bottom = source.height;
        const pixels = ctx.getImageData(0, 0, source.width, source.height).data;
        if (!key.startsWith('bg-')) {
          left = source.width; top = source.height; right = 0; bottom = 0;
          for (let y = 0; y < source.height; y++) for (let x = 0; x < source.width; x++) {
            if ((pixels[(y * source.width + x) * 4 + 3] ?? 0) > 35) {
              left = Math.min(left, x); right = Math.max(right, x + 1); top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
            }
          }
        }
        const canvas = document.createElement('canvas'); canvas.width = asset.width; canvas.height = asset.height;
        const out = canvas.getContext('2d'); if (!out) return;
        out.drawImage(source, left, top, Math.max(1,right-left), Math.max(1,bottom-top), 0, 0, asset.width, asset.height);
        let min = right, max = left;
        for (let y = Math.floor(top + (bottom-top)*.8); y < bottom; y++) for (let x = left; x < right; x++) {
          if ((pixels[(y * source.width + x) * 4 + 3] ?? 0) > 100) { min = Math.min(min,x); max = Math.max(max,x); }
        }
        const anchorX = key === 'pip-dash' || key === 'pip-bite-hit' ? 150 : max >= min ? ((min+max)/2-left)/(right-left)*asset.width : asset.width/2;
        sprites.set(key, { image: canvas, width: asset.width, height: asset.height, anchorX });
      } catch (err) {
        console.error(`[preload] failed to load sprite "${key}" from ${asset.url}`, err);
        failed.push(key);
      } finally {
        onProgress(++loaded / entries.length);
      }
    }));
    return { sprites, failed };
  })();
  return cached;
}
