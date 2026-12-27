/**
 * Asset Map
 * Maps logical asset names to actual textures.
 * Swap art by changing the texture keys and file paths.
 */

export const ASSET_MAP = {
  // Player textures
  player: {
    idle: 'player_idle',
    walk: 'player_walk',
    jump: 'player_jump',
    dodge: 'player_dodge',
    attack: 'player_attack'
  },
  
  // Enemy textures
  enemy: {
    idle: 'enemy_idle',
    walk: 'enemy_walk',
    attack: 'enemy_attack',
    hitstun: 'enemy_hitstun'
  },
  
  // NPC textures
  ghost: {
    idle: 'ghost_idle',
    portrait: 'ghost_portrait'
  },
  
  // Environment
  environment: {
    ground: 'ground',
    wall: 'wall',
    platform: 'platform',
    fog: 'fog_overlay'
  },
  
  // UI
  ui: {
    healthBar: 'health_bar',
    dialogueBox: 'dialogue_box',
    interactPrompt: 'interact_prompt'
  },
  
  // Effects
  effects: {
    hitFlash: 'hit_flash',
    screenShake: 'screen_shake',
    dust: 'dust_particle'
  },
  
  // Sounds (placeholder names)
  sounds: {
    player_jump: 'jump_sfx',
    player_dodge: 'dodge_sfx',
    player_attack: 'attack_sfx',
    enemy_hit: 'enemy_hit_sfx',
    enemy_death: 'enemy_death_sfx',
    dialogue: 'dialogue_sfx',
    discovery: 'discovery_sfx',
    unlock: 'unlock_sfx'
  }
} as const;

// Default texture dimensions (can be adjusted)
export const TEXTURE_SIZES = {
  player: { width: 32, height: 48 },
  enemy: { width: 32, height: 48 },
  ghost: { width: 28, height: 48 },
  ground: { width: 64, height: 16 },
  platform: { width: 64, height: 8 },
  wall: { width: 16, height: 64 }
} as const;