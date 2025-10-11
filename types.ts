export enum GeneratorMode {
  IMAGE = 'Image',
  VIDEO = 'Video',
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export type VideoResolution = "720p" | "1080p" | "4K";

export type VideoDuration = 5 | 15 | 30 | 60;

export type VideoGenerationStatus = 'initializing' | 'processing' | 'downloading' | 'done' | 'error';