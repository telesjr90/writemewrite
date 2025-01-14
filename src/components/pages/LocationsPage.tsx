import * as React from 'react';
import styles from './LocationsPage.module.scss';

interface Location {
  id: string;
  name: string;
  type: string;
  description: string;
  significance: string;
  scenes: Array<{
    title: string;
    chapter: string;
  }>;
  details: {
    atmosphere: string;
    timeOfDay: string;
    weather?: string;
    season?: string;
  };
}

export const LocationsPage: React.FC = () => {
  const [locations] = React.useState<Location[]>([
    {
      id: '1',
      name: 'Old City Police Station',
      type: 'Building',
      description:
        'A weathered brick building from the 1940s, serving as the main police headquarters.',
      significance: 'Central hub for the investigation',
      scenes: [
        { title: 'Initial Briefing', chapter: 'Chapter 1' },
        { title: 'Evidence Review', chapter: 'Chapter 3' },
      ],
      details: {
        atmosphere: 'Tense, bureaucratic',
        timeOfDay: 'Various',
        weather: 'Indoor setting',
      },
    },
    {
      id: '2',
      name: 'Riverside Park',
      type: 'Outdoor',
      description:
        'A sprawling public park along the river, featuring walking trails and dense vegetation.',
      significance: 'Crime scene location',
      scenes: [
        { title: 'Body Discovery', chapter: 'Chapter 1' },
        { title: 'Follow-up Investigation', chapter: 'Chapter 4' },
      ],
      details: {
        atmosphere: 'Eerie, isolated',
        timeOfDay: 'Dawn',
        weather: 'Foggy',
        season: 'Autumn',
      },
    },
  ]);

  return (
    <div className={styles.locationsPage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton}>Add Location</button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.locationsContent}>
        <div className={styles.locationsGrid}>
          {locations.map(location => (
            <div key={location.id} className={styles.locationCard}>
              <div className={styles.locationHeader}>
                <h3>{location.name}</h3>
                <span className={styles.locationType}>{location.type}</span>
              </div>
              <p className={styles.locationDescription}>
                {location.description}
              </p>
              <div className={styles.locationSection}>
                <h4>Significance</h4>
                <p className={styles.locationSignificance}>
                  {location.significance}
                </p>
              </div>
              <div className={styles.locationSection}>
                <h4>Scenes</h4>
                <div className={styles.locationScenes}>
                  {location.scenes.map(scene => (
                    <div key={scene.title} className={styles.sceneItem}>
                      <span className={styles.sceneTitle}>{scene.title}</span>
                      <span className={styles.sceneChapter}>
                        {scene.chapter}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={styles.locationSection}>
                <h4>Details</h4>
                <div className={styles.locationDetails}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Atmosphere:</span>
                    <span className={styles.detailValue}>
                      {location.details.atmosphere}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Time of Day:</span>
                    <span className={styles.detailValue}>
                      {location.details.timeOfDay}
                    </span>
                  </div>
                  {location.details.weather && (
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Weather:</span>
                      <span className={styles.detailValue}>
                        {location.details.weather}
                      </span>
                    </div>
                  )}
                  {location.details.season && (
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Season:</span>
                      <span className={styles.detailValue}>
                        {location.details.season}
                      </span>
                    </div>
                  )}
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
