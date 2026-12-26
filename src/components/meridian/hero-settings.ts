export const scenes = {
  dawn: "Sunrise",
  ramparts: "Ramparts",
  rooftops: "Pink City",
  shoreline: "Lakefront",
  ridges: "Aravalli",
  monsoon: "Monsoon",
  gates: "Rose arches",
  sand: "Thar",
  plain: "Studio",
};

export type Scene = keyof typeof scenes;
export const layers = {
  portrait: "Portrait",
  clouds: "Clouds",
  birds: "Birds",
  stars: "Stars",
  motion: "Animation",
  parallax: "Parallax",
};
export const lights = ["Sun", "Moon", "Off"] as const;
export const ranges = {
  size: ["Portrait size", 70, 115],
  glow: ["Glow", 0, 150],
  fog: ["Fog", 0, 100],
  warmth: ["Warmth", -100, 100],
  shade: ["Vignette", 0, 100],
} as const;

export type Settings = Record<keyof typeof layers, boolean> &
  Record<keyof typeof ranges, number> & {
    scene: Scene;
    light: (typeof lights)[number];
  };

export const original: Settings = {
  scene: "dawn",
  light: "Sun",
  portrait: true,
  clouds: true,
  birds: true,
  motion: true,
  parallax: true,
  stars: false,
  size: 100,
  glow: 100,
  fog: 0,
  warmth: 0,
  shade: 0,
};

// Carry existing preferences across to the corresponding daylight panoramas.
const previousScenes = new Map<string, Scene>([
  ["lake", "shoreline"],
  ["city", "rooftops"],
  ["terrace", "gates"],
  ["observatory", "gates"],
  ["twilight", "ramparts"],
  ["dunes", "sand"],
]);

const storageKey = "meridian.hero.v1";

export function readSettings(): Settings {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (!stored) return original;
    const safe = { ...original };
    const scene = previousScenes.get(stored.scene) ?? stored.scene;
    if (typeof scene === "string" && Object.hasOwn(scenes, scene))
      safe.scene = scene as Scene;
    if (lights.includes(stored.light)) safe.light = stored.light;
    for (const key of Object.keys(layers) as (keyof typeof layers)[]) {
      if (typeof stored[key] === "boolean") safe[key] = stored[key];
    }
    for (const key of Object.keys(ranges) as (keyof typeof ranges)[]) {
      const [, min, max] = ranges[key];
      if (
        Number.isFinite(stored[key]) &&
        stored[key] >= min &&
        stored[key] <= max
      )
        safe[key] = stored[key];
    }
    return safe;
  } catch {
    return original;
  }
}

export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function sceneUrl(scene: Scene) {
  if (scene === "plain") return "";
  return scene === "dawn"
    ? "/meridian/dawn.webp"
    : "/meridian/hero/" + scene + ".webp";
}

export async function decodeScene(scene: Scene) {
  const src = sceneUrl(scene);
  if (!src) return;
  const image = new Image();
  image.src = src;
  await image.decode();
}
