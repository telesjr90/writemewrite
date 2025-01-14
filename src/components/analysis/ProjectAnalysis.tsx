import { NovoCard } from 'novo-elements';
import React from 'react';
import styles from './ProjectAnalysis.module.scss';
import { CharacterAnalysis } from './sections/CharacterAnalysis';
import { LiteraryDevicesAnalysis } from './sections/LiteraryDevicesAnalysis';
import { NarrativeAnalysis } from './sections/NarrativeAnalysis';
import { ThemeAnalysis } from './sections/ThemeAnalysis';

interface ProjectConfig {
  title: string;
  author: string;
  type: string;
  genre: string;
  targetAudience: string;
  synopsis: string;
  analysis: {
    themes: string[];
    characters: Array<{
      name: string;
      role: string;
      traits: string[];
    }>;
    settings: Array<{
      name: string;
      description: string;
      significance: string;
    }>;
    literaryDevices: {
      symbolism: Array<{
        element: string;
        meaning: string;
      }>;
      irony: Array<{
        description: string;
        type: string;
      }>;
    };
  };
}

interface ProjectAnalysisProps {
  config: ProjectConfig;
  content: string;
}

export const ProjectAnalysis: React.FC<ProjectAnalysisProps> = ({
  config,
  content,
}) => {
  // Determine which analysis sections to show based on project type
  const getAnalysisSections = () => {
    switch (config.type.toLowerCase()) {
      case 'novel':
      case 'short-story':
        return {
          showThemes: true,
          showCharacters: true,
          showNarrative: true,
          showLiteraryDevices: true,
        };
      case 'screenplay':
        return {
          showThemes: true,
          showCharacters: true,
          showNarrative: false,
          showLiteraryDevices: true,
        };
      default:
        return {
          showThemes: true,
          showCharacters: false,
          showNarrative: false,
          showLiteraryDevices: false,
        };
    }
  };

  const sections = getAnalysisSections();

  return (
    <div className={styles.container}>
      <NovoCard>
        {sections.showThemes && (
          <ThemeAnalysis
            themes={config.analysis.themes}
            genre={config.genre}
            content={content}
          />
        )}

        {sections.showCharacters && (
          <CharacterAnalysis
            characters={config.analysis.characters}
            content={content}
          />
        )}

        {sections.showNarrative && (
          <NarrativeAnalysis
            settings={config.analysis.settings}
            synopsis={config.synopsis}
            content={content}
          />
        )}

        {sections.showLiteraryDevices && (
          <LiteraryDevicesAnalysis
            devices={config.analysis.literaryDevices}
            content={content}
          />
        )}
      </NovoCard>
    </div>
  );
};
