import React, { useState } from 'react';
import { FiChevronDown, FiChevronRight, FiHash, FiLink } from 'react-icons/fi';
import { Theme, ThemeOccurrence } from '../../../types';

interface ThemeListProps {
  themes: Theme[];
  onThemeSelect?: (theme: Theme) => void;
}

export const ThemeList: React.FC<ThemeListProps> = ({
  themes,
  onThemeSelect
}) => {
  const [expandedThemes, setExpandedThemes] = useState<Set<string>>(new Set());

  const toggleTheme = (themeName: string) => {
    const newExpanded = new Set(expandedThemes);
    if (newExpanded.has(themeName)) {
      newExpanded.delete(themeName);
    } else {
      newExpanded.add(themeName);
    }
    setExpandedThemes(newExpanded);
  };

  const renderOccurrence = (occurrence: ThemeOccurrence) => (
    <div key={occurrence.position} className="theme-occurrence">
      <div className="occurrence-header">
        <FiHash className="occurrence-icon" />
        <span className="keyword">{occurrence.keyword}</span>
        <span className="position">Line {occurrence.position + 1}</span>
      </div>
      <blockquote className="excerpt">{occurrence.excerpt}</blockquote>
    </div>
  );

  return (
    <div className="theme-list">
      {themes.map(theme => {
        const isExpanded = expandedThemes.has(theme.name);

        return (
          <div
            key={theme.name}
            className="theme-card"
            onClick={() => onThemeSelect?.(theme)}
          >
            <div className="theme-header" onClick={() => toggleTheme(theme.name)}>
              {isExpanded ? (
                <FiChevronDown className="expand-icon" />
              ) : (
                <FiChevronRight className="expand-icon" />
              )}
              <h3>{theme.name}</h3>
              <div className="theme-strength">
                <div className="strength-bar">
                  <div
                    className="strength-fill"
                    style={{ width: `${theme.strength * 100}%` }}
                  />
                </div>
                <span>{(theme.strength * 100).toFixed(0)}%</span>
              </div>
            </div>

            {theme.relatedThemes.length > 0 && (
              <div className="related-themes">
                <FiLink className="related-icon" />
                {theme.relatedThemes.map(related => (
                  <span key={related} className="related-theme">
                    {related}
                  </span>
                ))}
              </div>
            )}

            {isExpanded && (
              <div className="theme-details">
                <h4>Occurrences ({theme.occurrences.length})</h4>
                <div className="occurrences-list">
                  {theme.occurrences.map(occurrence => renderOccurrence(occurrence))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
