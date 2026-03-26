export type StylePreset = {
  id: string;
  name: string;
  preset: string;
  prompt: string;
  icon: string;
};

export type GenerationStatus = "idle" | "uploading" | "processing" | "success" | "error";

export type GeneratedImage = {
  styleId: string;
  styleName: string;
  base64?: string;
  outputUri?: string;
  seed: number;
  status: GenerationStatus;
  error?: string;
};

export type ImageSource = {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileSize?: number;
};
