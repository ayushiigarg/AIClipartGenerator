import * as ImageManipulator from "expo-image-manipulator";
import { API_CONFIG, SDXL_ALLOWED_DIMS } from "@/constants/Styles";
import { StylePreset, GeneratedImage } from "@/types";
import { Image } from "react-native";

const API_KEY = process.env.EXPO_PUBLIC_STABILITY_API_KEY || "YOUR_API_KEY_HERE";

type GenerateResult =
  | { success: true; data: GeneratedImage }
  | { success: false; error: string };

function getClosestSdxlDimensions(width: number, height: number): [number, number] {
  const aspectRatio = width / height;
  let best = SDXL_ALLOWED_DIMS[0];
  let bestRatioDiff = Infinity;
  
  for (const [w, h] of SDXL_ALLOWED_DIMS) {
    const ratio = w / h;
    const ratioDiff = Math.abs(ratio - aspectRatio);
    if (ratioDiff < bestRatioDiff) {
      bestRatioDiff = ratioDiff;
      best = [w, h];
    }
  }
  return best;
}

export async function resizeForApi(uri: string): Promise<string> {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      async (width, height) => {
        const [targetW, targetH] = getClosestSdxlDimensions(width, height);
        
        const result = await ImageManipulator.manipulateAsync(
          uri,
          [{ resize: { width: targetW, height: targetH } }],
          { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
        );
        resolve(result.uri);
      },
      async () => {
        const result = await ImageManipulator.manipulateAsync(
          uri,
          [{ resize: { width: 1024, height: 1024 } }],
          { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
        );
        resolve(result.uri);
      }
    );
  });
}

export async function generateClipart(
  imageUri: string,
  style: StylePreset
): Promise<GenerateResult> {
  try {
    const resizedUri = await resizeForApi(imageUri);

    const formData = new FormData();
    formData.append("init_image", {
      uri: resizedUri,
      type: "image/jpeg",
      name: "image.jpg",
    } as any);
    formData.append("text_prompts[0][text]", style.prompt);
    formData.append("text_prompts[0][weight]", "1");
    formData.append("style_preset", style.preset);
    formData.append("image_strength", String(API_CONFIG.imageStrength));
    formData.append("cfg_scale", String(API_CONFIG.cfgScale));
    formData.append("steps", String(API_CONFIG.steps));
    formData.append("samples", String(API_CONFIG.samples));

    const response = await fetch(API_CONFIG.baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: "application/json",
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      let errorMessage = `API Error (${response.status})`;

      if (response.status === 401) errorMessage = "Invalid API key";
      else if (response.status === 400) errorMessage = "Invalid image format";
      else if (response.status === 403) errorMessage = "Content policy violation";
      else if (response.status === 429) errorMessage = "Rate limited. Try again shortly";
      else if (response.status === 500) errorMessage = "Server error. Please retry";

      console.error("API Error:", errorText);
      return { success: false, error: errorMessage };
    }

    const json = await response.json();
    const artifact = json.artifacts?.[0];

    if (!artifact || !artifact.base64) {
      return { success: false, error: "No image generated" };
    }

    return {
      success: true,
      data: {
        styleId: style.id,
        styleName: style.name,
        base64: artifact.base64,
        seed: artifact.seed,
        status: "success",
      },
    };
  } catch (error: any) {
    const message =
      error?.message?.includes("Network")
        ? "Network error. Check your connection"
        : "Generation failed. Please retry";
    return { success: false, error: message };
  }
}

export async function generateAllStyles(
  imageUri: string,
  styles: StylePreset[]
): Promise<GeneratedImage[]> {
  const results: GeneratedImage[] = styles.map((style) => ({
    styleId: style.id,
    styleName: style.name,
    base64: "",
    seed: 0,
    status: "processing" as const,
  }));

  const promises = styles.map(async (style, index) => {
    const result = await generateClipart(imageUri, style);
    if (result.success) {
      results[index] = result.data;
    } else {
      results[index] = {
        ...results[index],
        status: "error",
        error: result.error,
      };
    }
  });

  await Promise.allSettled(promises);
  return results;
}
