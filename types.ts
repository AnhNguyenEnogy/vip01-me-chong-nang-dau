
export enum GroupType {
  HEALING = '1',
  DRAMA = '2',
  TRADITION = '3',
  TEACHING = '4',
  HEALTH = '5'
}

export interface GeneralInfo {
  characters: string;
  mascot: string;
  style: string;
  ratio: string;
}

export interface Scene {
  title: string;
  imagePrompt: string;
  motionPrompt: string;
  dialogue: string;
  generatedImage?: string;
}

export interface ScriptOutput {
  videoTitle: string;
  generalInfo: GeneralInfo;
  message: string;
  scenes: Scene[];
}

export interface GenerationState {
  loading: boolean;
  error: string | null;
  result: ScriptOutput | null;
}

export interface Concept {
  id: string;
  title: string;
  description: string;
  viralFactor: string;
}

export interface UserImage {
  data: string; // base64
  mimeType: string;
}

export interface OutfitConcept {
  id: string;
  name: string;
  milOutfit: string;
  dilOutfit: string;
}
