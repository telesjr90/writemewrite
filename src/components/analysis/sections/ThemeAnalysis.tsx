import { NovoText } from 'novo-elements';
import React from 'react';
import styles from './ThemeAnalysis.module.scss';

interface ThemeAnalysisProps {
  themes: string[];
  genre: string;
  content: string;
}

export const ThemeAnalysis: React.FC<ThemeAnalysisProps> = ({
  themes,
  genre,
  content,
}) => {
  // Helper function to find examples of themes in the content
  const findThemeExamples = (theme: string): string[] => {
    const sentences = content.split(/[.!?]+/);
    return sentences
      .filter(sentence => sentence.toLowerCase().includes(theme.toLowerCase()))
      .map(sentence => sentence.trim())
      .filter(Boolean)
      .slice(0, 2);
  };

  // Get genre-specific theme descriptions
  const getThemeDescription = (theme: string): string => {
    const descriptions: Record<string, Record<string, string>> = {
      Fantasy: {
        Family:
          'Exploration of family bonds and chosen family in magical contexts',
        Power: 'The relationship between magical ability and responsibility',
      },
      Mystery: {
        Family: 'Family secrets and their impact on relationships',
        Power: 'Power dynamics in solving mysteries and uncovering truth',
      },
    };

    return (
      descriptions[genre]?.[theme] ||
      `Analysis of ${theme.toLowerCase()} themes in ${genre.toLowerCase()} literature`
    );
  };

  return (
    <div className={styles.section}>
      <NovoText size="lg" className={styles.sectionTitle}>
        Thematic Analysis
      </NovoText>

      <div className={styles.themeList}>
        {themes.map((theme, index) => {
          const examples = findThemeExamples(theme);

          return (
            <div key={index} className={styles.themeItem}>
              <div>
                <NovoText size="md" bold className={styles.themeName}>
                  {theme}
                </NovoText>
                <NovoText className={styles.themeDescription}>
                  {getThemeDescription(theme)}
                </NovoText>
                {examples.length > 0 && (
                  <div className={styles.examples}>
                    <NovoText size="sm" bold>
                      Examples:
                    </NovoText>
                    <ul className={styles.exampleList}>
                      {examples.map((example, i) => (
                        <li key={i}>
                          <NovoText size="sm">{example}</NovoText>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
