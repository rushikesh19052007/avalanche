/** @ts-nocheck */
// This is a data loader module for JSON files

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

export function loadTuning(): TuningData {
  // Default tuning values
  return {
    area: { width: 3200, height: 600 },
    layers: {
      background: { scrollSpeed: 0.2, colors: ['#1a1a2e', '#16213e', '#0f3460'] },
      midground: { scrollSpeed: 0.5, colors: ['#e94560', '#c43b52'] },
      foreground: { scrollSpeed: 0.8, colors: ['#00000080', '#2d2d2d80'] }
    },
    fog: { overlayColor: '#00000040', minAlpha: 0.3, maxAlpha: 0.7, fadeSpeed: 0.01 },
    lightFlicker: { baseIntensity: 0.8, minIntensity: 0.4, maxIntensity: 1.0, flickerSpeed: 15 }
  };
}

export function loadStory(): StoryData {
  return {
    area: "The Forgotten Outskirts",
    checkpointName: "old_railway_shed",
    checkpoints: [{ id: "old_railway_shed", x: 400, y: 450 }],
    stories: [
      {
        id: "discovery_note",
        text: "NOTE: The voices... they're not coming from outside. They're coming from INSIDE. The doors opened themselves. —E",
        position: { x: 1200, y: 480 },
        triggerRange: 40,
        interactKey: "E"
      },
      {
        id: "ghost_encounter",
        npc: {
          position: { x: 1800, y: 450 },
          dialogue: [
            { text: "You shouldn't be here...", speaker: "Ghost", portrait: "ghost_portrait" },
            { text: "It remembers you.", speaker: "Ghost", portrait: "ghost_portrait" },
            { text: "Look for the symbol on the wall. It will show you the way forward.", speaker: "Ghost", portrait: "ghost_portrait" }
          ],
          triggerRange: 60,
          interactKey: "E"
        }
      }
    ],
    unlocks: [
      { id: "double_jump", grantedAfter: "ghost_encounter", description: "Gain the ability to double jump" }
    ],
    gates: [
      { id: "ledge_gate", position: { x: 2200, y: 380 }, height: 80, requiredUnlock: "double_jump", description: "A ledge too high to reach without double jump" }
    ]
  };
}