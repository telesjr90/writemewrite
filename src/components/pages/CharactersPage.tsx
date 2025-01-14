import * as React from 'react';
import styles from './CharactersPage.module.scss';

interface Character {
  id: string;
  name: string;
  role: string;
  description: string;
  traits: string[];
  relationships: Array<{
    character: string;
    type: string;
  }>;
  arc: {
    status: 'not-started' | 'in-progress' | 'complete';
    currentPhase: string;
  };
}

export const CharactersPage: React.FC = () => {
  const [characters] = React.useState<Character[]>([
    {
      id: '1',
      name: 'John Smith',
      role: 'Protagonist',
      description: 'A determined detective with a troubled past.',
      traits: ['Intelligent', 'Persistent', 'Cynical'],
      relationships: [
        { character: 'Sarah Johnson', type: 'Partner' },
        { character: 'Viktor Petrov', type: 'Nemesis' },
      ],
      arc: {
        status: 'in-progress',
        currentPhase: 'Crisis',
      },
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      role: 'Deuteragonist',
      description: 'A brilliant forensic analyst with unconventional methods.',
      traits: ['Analytical', 'Eccentric', 'Loyal'],
      relationships: [
        { character: 'John Smith', type: 'Partner' },
        { character: 'Viktor Petrov', type: 'Rival' },
      ],
      arc: {
        status: 'in-progress',
        currentPhase: 'Development',
      },
    },
  ]);

  return (
    <div className={styles.charactersPage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton}>Add Character</button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.charactersContent}>
        <div className={styles.charactersGrid}>
          {characters.map(character => (
            <div key={character.id} className={styles.characterCard}>
              <div className={styles.characterHeader}>
                <h3>{character.name}</h3>
                <span className={styles.characterRole}>{character.role}</span>
              </div>
              <p className={styles.characterDescription}>
                {character.description}
              </p>
              <div className={styles.characterSection}>
                <h4>Traits</h4>
                <div className={styles.characterTraits}>
                  {character.traits.map(trait => (
                    <span key={trait} className={styles.traitTag}>
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
              <div className={styles.characterSection}>
                <h4>Relationships</h4>
                <div className={styles.characterRelationships}>
                  {character.relationships.map(rel => (
                    <div
                      key={rel.character}
                      className={styles.relationshipItem}
                    >
                      <span className={styles.relationshipName}>
                        {rel.character}
                      </span>
                      <span className={styles.relationshipType}>
                        {rel.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={styles.characterSection}>
                <h4>Character Arc</h4>
                <div className={styles.characterArc}>
                  <div className={styles.arcStatus}>
                    <span>Status:</span>
                    <span
                      className={`${styles.statusBadge} ${
                        styles[character.arc.status.replace('-', '')]
                      }`}
                    >
                      {character.arc.status}
                    </span>
                  </div>
                  <div className={styles.arcPhase}>
                    <span>Current Phase:</span>
                    <span>{character.arc.currentPhase}</span>
                  </div>
                </div>
              </div>
              <div className={styles.cardActions}>
                <button className={styles.actionButton}>Edit</button>
                <button className={styles.actionButton}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
