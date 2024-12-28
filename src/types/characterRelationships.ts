export interface Character {
  id: string; // Unique identifier for the character
  name: string; // Name of the character
  description: string; // Description of the character
}

export interface Relationship {
  characterId: string; // ID of the related character
  type: string; // Type of relationship (e.g., friend, enemy, mentor)
}

export interface CharacterRelationshipAnalysis {
  characters: Character[]; // List of characters
  relationships: { [key: string]: Relationship[] }; // Relationships keyed by character ID
} 