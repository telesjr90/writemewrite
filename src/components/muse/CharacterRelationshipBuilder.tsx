import React, { useState } from 'react';
import { Character, Relationship } from '../../types/characterRelationships';

const CharacterRelationshipBuilder: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [relationships, setRelationships] = useState<{ [key: string]: Relationship[] }>({});
  const [characterName, setCharacterName] = useState('');
  const [relationshipType, setRelationshipType] = useState('');
  const [selectedCharacterId, setSelectedCharacterId] = useState('');

  const handleAddCharacter = () => {
    const newCharacter = { id: Date.now().toString(), name: characterName, description: '' };
    setCharacters([...characters, newCharacter]);
    setCharacterName('');
  };

  const handleAddRelationship = () => {
    const newRelationship: Relationship = { characterId: selectedCharacterId, type: relationshipType };
    setRelationships({
      ...relationships,
      [selectedCharacterId]: [...(relationships[selectedCharacterId] || []), newRelationship],
    });
    setRelationshipType('');
  };

  return (
    <div>
      <h2>Character Relationship Builder</h2>
      <input
        type="text"
        value={characterName}
        onChange={(e) => setCharacterName(e.target.value)}
        placeholder="Character Name"
      />
      <button onClick={handleAddCharacter}>Add Character</button>
      <select onChange={(e) => setSelectedCharacterId(e.target.value)}>
        <option value="">Select Character</option>
        {characters.map((character) => (
          <option key={character.id} value={character.id}>{character.name}</option>
        ))}
      </select>
      <input
        type="text"
        value={relationshipType}
        onChange={(e) => setRelationshipType(e.target.value)}
        placeholder="Relationship Type"
      />
      <button onClick={handleAddRelationship}>Add Relationship</button>
      <ul>
        {characters.map((character) => (
          <li key={character.id}>
            {character.name}
            <ul>
              {(relationships[character.id] || []).map((rel, index) => (
                <li key={index}>{rel.type}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CharacterRelationshipBuilder; 