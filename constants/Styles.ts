import { StylePreset } from "@/types";

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "cartoon",
    name: "Cartoon",
    preset: "comic-book",
    prompt: "cartoon clipart, thick black outlines, flat colors, fun illustration",
    icon: "happy-outline",
  },
  {
    id: "anime",
    name: "Anime",
    preset: "anime",
    prompt: "anime style portrait, cel shading, vibrant colors, Studio Ghibli",
    icon: "sparkles",
  },
  {
    id: "pixel-art",
    name: "Pixel Art",
    preset: "pixel-art",
    prompt: "pixel art portrait, 16-bit retro game sprite, sharp pixels",
    icon: "grid-outline",
  },
  {
    id: "sketch",
    name: "Sketch",
    preset: "line-art",
    prompt: "pencil sketch, clean outline drawing, black and white, no fill",
    icon: "pencil-outline",
  },
  {
    id: "flat",
    name: "Flat Art",
    preset: "digital-art",
    prompt: "flat vector illustration, minimal shading, bold solid colors",
    icon: "color-palette-outline",
  },
];

export const SDXL_ALLOWED_DIMS: [number, number][] = [
  [1024, 1024],
  [1152, 896],
  [1216, 832],
  [1344, 768],
  [1536, 640],
  [640, 1536],
  [768, 1344],
  [832, 1216],
  [896, 1152],
];

export const API_CONFIG = {
  baseUrl: "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/image-to-image",
  imageStrength: 0.5,
  cfgScale: 10,
  steps: 30,
  samples: 1,
};

export const MAX_IMAGE_SIZE = 4096;
export const COMPRESSION_QUALITY = 0.8;
