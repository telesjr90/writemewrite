import classNames from 'classnames';
import React from 'react';
import type { AnalysisResult } from '../../types/analysis';
import styles from './TextAnalysisResults.module.scss';

interface TextAnalysisResultsProps {
  analysis: AnalysisResult | null;
}

export const TextAnalysisResults: React.FC<TextAnalysisResultsProps> = ({
  analysis,
}) => {
  if (!analysis) {
    return (
      <div className={styles.noResults}>
        <p>No analysis results available</p>
      </div>
    );
  }

  const {
    styleMetrics,
    readabilityScore,
    toneAnalysis,
    pacingAnalysis,
    genreClassification,
    writingStyle,
    analysis: insights,
  } = analysis;

  return (
    <div className={styles.container}>
      {/* Style Metrics */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Style Metrics</h2>
        <div className={classNames(styles.grid, styles.threeColumns)}>
          <div className={styles.subsection}>
            <h3>Word Statistics</h3>
            <ul className={styles.list}>
              <li>Words: {styleMetrics.wordCount}</li>
              <li>Sentences: {styleMetrics.sentenceCount}</li>
              <li>Paragraphs: {styleMetrics.paragraphCount}</li>
            </ul>
          </div>
          <div className={styles.subsection}>
            <h3>Average Lengths</h3>
            <ul className={styles.list}>
              <li>Word: {styleMetrics.averageWordLength.toFixed(1)} chars</li>
              <li>
                Sentence: {styleMetrics.averageSentenceLength.toFixed(1)} words
              </li>
              <li>
                Paragraph: {styleMetrics.averageParagraphLength.toFixed(1)}{' '}
                sentences
              </li>
            </ul>
          </div>
          <div className={styles.subsection}>
            <h3>Linguistic Features</h3>
            <ul className={styles.list}>
              <li>
                Passive Voice:{' '}
                {(styleMetrics.linguisticFeatures.passiveVoice * 100).toFixed(
                  1
                )}
                %
              </li>
              <li>
                Adverb Usage:{' '}
                {(styleMetrics.linguisticFeatures.adverbUsage * 100).toFixed(1)}
                %
              </li>
              <li>
                Complex Words:{' '}
                {(styleMetrics.linguisticFeatures.complexWords * 100).toFixed(
                  1
                )}
                %
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Readability */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Readability</h2>
        <div className={classNames(styles.grid, styles.twoColumns)}>
          <div className={styles.subsection}>
            <h3>Scores</h3>
            <ul className={styles.list}>
              <li className={styles.flexBetween}>
                <span>Flesch-Kincaid:</span>
                <span>{readabilityScore.fleschKincaid.grade}</span>
              </li>
              <li className={styles.flexBetween}>
                <span>Gunning Fog:</span>
                <span>{readabilityScore.gunningFog.grade}</span>
              </li>
              <li className={styles.flexBetween}>
                <span>SMOG:</span>
                <span>{readabilityScore.smog.grade}</span>
              </li>
            </ul>
          </div>
          <div className={styles.subsection}>
            <h3>Overall</h3>
            <div className={styles.score}>{readabilityScore.overallScore}</div>
            <p className={styles.targetAudience}>
              Target Audience: {readabilityScore.targetAudience}
            </p>
          </div>
        </div>
      </section>

      {/* Tone Analysis */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Tone Analysis</h2>
        <div className={styles.toneContainer}>
          <div className={styles.subsection}>
            <h3>Overall Tone</h3>
            <div className={styles.toneHeader}>
              <span className={styles.primary}>
                {toneAnalysis.overall.primary}
              </span>
              <div className={styles.secondary}>
                {toneAnalysis.overall.secondary.join(', ')}
              </div>
            </div>
          </div>
          <div className={styles.subsection}>
            <h3>Emotional Arcs</h3>
            <div className={styles.list}>
              {toneAnalysis.emotionalArcs.map((arc, index) => (
                <div key={index} className={styles.flexBetween}>
                  <span>{arc.type}</span>
                  <span>{(arc.confidence * 100).toFixed(1)}% confidence</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pacing Analysis */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Pacing Analysis</h2>
        <div className={classNames(styles.grid, styles.twoColumns)}>
          <div className={styles.subsection}>
            <h3>Overall Pacing</h3>
            <div className={styles.list}>
              <div className={styles.flexBetween}>
                <span>Rating:</span>
                <span>{pacingAnalysis.overall.rating}</span>
              </div>
              <div className={styles.flexBetween}>
                <span>Consistency:</span>
                <span>
                  {(pacingAnalysis.overall.consistency * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
          <div className={styles.subsection}>
            <h3>Rhythm</h3>
            <div className={styles.list}>
              <div className={styles.flexBetween}>
                <span>Pattern:</span>
                <span>{pacingAnalysis.rhythm.pattern}</span>
              </div>
              <div className={styles.flexBetween}>
                <span>Effectiveness:</span>
                <span>
                  {(pacingAnalysis.rhythm.effectiveness * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Genre Classification */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Genre Analysis</h2>
        <div className={styles.toneContainer}>
          <div className={styles.subsection}>
            <h3>Primary Genre</h3>
            <div className={styles.flexBetween}>
              <span className={styles.primary}>
                {genreClassification.primary.genre}
              </span>
              <span className={styles.secondary}>
                {(genreClassification.primary.confidence * 100).toFixed(1)}%
                confidence
              </span>
            </div>
          </div>
          <div className={styles.subsection}>
            <h3>Secondary Genres</h3>
            <div className={styles.list}>
              {genreClassification.secondary.map((genre, index) => (
                <div key={index} className={styles.flexBetween}>
                  <span>{genre.genre}</span>
                  <span className={styles.secondary}>
                    {(genre.confidence * 100).toFixed(1)}% confidence
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Writing Style */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Writing Style</h2>
        <div className={classNames(styles.grid, styles.twoColumns)}>
          <div className={styles.subsection}>
            <h3>Style Fingerprint</h3>
            <div className={styles.list}>
              <div className={styles.flexBetween}>
                <span>Uniqueness:</span>
                <span>
                  {(writingStyle.fingerprint.uniqueness * 100).toFixed(1)}%
                </span>
              </div>
              <div className={styles.flexBetween}>
                <span>Consistency:</span>
                <span>
                  {(writingStyle.fingerprint.consistency * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
          <div className={styles.subsection}>
            <h3>Distinctiveness</h3>
            <div className={styles.list}>
              <div className={styles.flexBetween}>
                <span>Score:</span>
                <span>
                  {(writingStyle.distinctiveness.score * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analysis Insights */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Analysis Insights</h2>
        <div className={classNames(styles.grid, styles.threeColumns)}>
          <div className={styles.subsection}>
            <h3>Strengths</h3>
            <ul className={styles.strengthsList}>
              {insights.strengths.map((strength, index) => (
                <li key={index}>• {strength}</li>
              ))}
            </ul>
          </div>
          <div className={styles.subsection}>
            <h3>Weaknesses</h3>
            <ul className={styles.weaknessesList}>
              {insights.weaknesses.map((weakness, index) => (
                <li key={index}>• {weakness}</li>
              ))}
            </ul>
          </div>
          <div className={styles.subsection}>
            <h3>Opportunities</h3>
            <ul className={styles.opportunitiesList}>
              {insights.opportunities.map((opportunity, index) => (
                <li key={index}>• {opportunity}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
