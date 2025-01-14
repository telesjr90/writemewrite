import React, { useState } from 'react';
import { database } from '../../firebaseConfig';
import { StoryTimeline } from '../../types/timeline';

const TimelineBuilder: React.FC = () => {
  const [title, setTitle] = useState('');
  const [events, setEvents] = useState<{ id: string; title: string; description: string; date: Date }[]>([]);

  const handleAddEvent = () => {
    const newEvent = { id: Date.now().toString(), title: '', description: '', date: new Date() };
    setEvents([...events, newEvent]);
  };

  const handleSaveTimeline = () => {
    const timeline: StoryTimeline = { id: Date.now().toString(), title, events };
    database.ref('storyTimelines').push(timeline); // Save to Firebase
    // Reset fields
    setTitle('');
    setEvents([]);
  };

  return (
    <div>
      <h2>Timeline Builder</h2>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Timeline Title"
      />
      <button onClick={handleAddEvent}>Add Event</button>
      <button onClick={handleSaveTimeline}>Save Timeline</button>
      <ul>
        {events.map((event) => (
          <li key={event.id}>
            <input
              type="text"
              value={event.title}
              onChange={(e) => setEvents(events.map(e => e.id === event.id ? { ...e, title: e.target.value } : e))}
              placeholder="Event Title"
            />
            <textarea
              value={event.description}
              onChange={(e) => setEvents(events.map(e => e.id === event.id ? { ...e, description: e.target.value } : e))}
              placeholder="Event Description"
            />
            <input
              type="date"
              value={event.date.toISOString().split('T')[0]} // Format date for input
              onChange={(e) => setEvents(events.map(e => e.id === event.id ? { ...e, date: new Date(e.target.value) } : e))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TimelineBuilder; 