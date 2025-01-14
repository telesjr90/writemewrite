import * as React from 'react';
import styles from './TimelinePage.module.scss';

interface TimelineEvent {
  id: string;
  title: string;
  chapter: string;
  date: string;
  time?: string;
  description: string;
  characters: string[];
  location: string;
  type: 'plot-point' | 'character-development' | 'revelation' | 'action';
  impact: 'major' | 'minor';
}

export const TimelinePage: React.FC = () => {
  const [events] = React.useState<TimelineEvent[]>([
    {
      id: '1',
      title: 'Body Discovery',
      chapter: 'Chapter 1',
      date: '2023-10-15',
      time: '05:30',
      description:
        'Detective John Smith discovers the first victim at Riverside Park.',
      characters: ['John Smith', 'Sarah Johnson'],
      location: 'Riverside Park',
      type: 'plot-point',
      impact: 'major',
    },
    {
      id: '2',
      title: 'Initial Investigation',
      chapter: 'Chapter 1',
      date: '2023-10-15',
      time: '07:00',
      description:
        'Forensics team arrives and begins processing the crime scene.',
      characters: ['Sarah Johnson', 'Forensics Team'],
      location: 'Riverside Park',
      type: 'action',
      impact: 'minor',
    },
    {
      id: '3',
      title: 'Suspect Connection',
      chapter: 'Chapter 2',
      date: '2023-10-16',
      time: '14:30',
      description:
        'Sarah discovers a connection between the victim and Viktor Petrov.',
      characters: ['Sarah Johnson', 'Viktor Petrov'],
      location: 'Police Station',
      type: 'revelation',
      impact: 'major',
    },
  ]);

  return (
    <div className={styles.timelinePage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton}>Add Event</button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.timelineContent}>
        <div className={styles.timelineContainer}>
          {events.map(event => (
            <div
              key={event.id}
              className={`${styles.timelineEvent} ${
                styles[event.type.replace('-', '')]
              }`}
            >
              <div className={styles.eventMarker} />
              <div className={styles.eventContent}>
                <div className={styles.eventHeader}>
                  <h3>{event.title}</h3>
                  <div className={styles.eventMeta}>
                    <span className={styles.eventChapter}>{event.chapter}</span>
                    <span className={styles.eventType}>
                      {event.type.replace('-', ' ')}
                    </span>
                    <span
                      className={`${styles.eventImpact} ${
                        styles[event.impact]
                      }`}
                    >
                      {event.impact}
                    </span>
                  </div>
                </div>
                <div className={styles.eventTime}>
                  <span className={styles.eventDate}>{event.date}</span>
                  {event.time && (
                    <span className={styles.eventTime}>{event.time}</span>
                  )}
                </div>
                <p className={styles.eventDescription}>{event.description}</p>
                <div className={styles.eventDetails}>
                  <div className={styles.eventCharacters}>
                    <h4>Characters</h4>
                    <div className={styles.characterTags}>
                      {event.characters.map(character => (
                        <span key={character} className={styles.characterTag}>
                          {character}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className={styles.eventLocation}>
                    <h4>Location</h4>
                    <span>{event.location}</span>
                  </div>
                </div>
                <div className={styles.eventActions}>
                  <button className={styles.actionButton}>Edit</button>
                  <button className={styles.actionButton}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
