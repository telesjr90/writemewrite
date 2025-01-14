import type {
  Character as BaseCharacter,
  CharacterTrait,
} from '../../analysis/types/character';
import type { Mention } from './analysis';

export interface DramaticaCharacter extends BaseCharacter {
  confidence: number;
  mentions: Mention[];
  arc: string;
  goals: string[];
  conflicts: string[];
  description: string;
}

export interface DramaticaTrait extends CharacterTrait {
  strength: number;
  evidence: string[];
}

export interface CharacterDevelopment {
  motivation: string;
  methodology: string;
  evaluationMethod: string;
  purpose: string;
  throughline: string;
}
