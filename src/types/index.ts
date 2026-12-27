export interface TuningData {
  area: {
    width: number;
    height: number;
  };
  layers: {
    background: { scrollSpeed: number; colors: string[] };
    midground: { scrollSpeed: number; colors: string[] };
    foreground: { scrollSpeed: number; colors: string[] };
  };
  fog: {
    overlayColor: string;
    minAlpha: number;
    maxAlpha: number;
    fadeSpeed: number;
  };
  lightFlicker: {
    baseIntensity: number;
    minIntensity: number;
    maxIntensity: number;
    flickerSpeed: number;
  };
}

export interface StoryData {
  area: string;
  checkpointName: string;
  checkpoints: Array<{
    id: string;
    x: number;
    y: number;
  }>;
  stories: Array<{
    id: string;
    text?: string;
    position?: { x: number; y: number };
    triggerRange?: number;
    interactKey?: string;
    npc?: {
      position: { x: number; y: number };
      dialogue: Array<{
        text: string;
        speaker: string;
        portrait?: string;
      }>;
      triggerRange?: number;
      interactKey?: string;
    };
  }>;
  unlocks: Array<{
    id: string;
    grantedAfter: string;
    description: string;
  }>;
  gates: Array<{
    id: string;
    position: { x: number; y: number };
    height: number;
    requiredUnlock: string;
    description: string;
  }>;
}