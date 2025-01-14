export interface StoryTemplate {
  id: string; // Unique identifier for the template
  title: string; // Title of the template
  acts: {
    title: string; // Title of the act
    scenes: {
      title: string; // Title of the scene
      description: string; // Description of the scene
    }[];
  }[];
}

export const storyTemplates: StoryTemplate[] = [
  {
    id: '1',
    title: 'Hero\'s Journey',
    acts: [
      {
        title: 'Act 1: Departure',
        scenes: [
          { title: 'The Ordinary World', description: 'Introduce the hero in their normal life.' },
          { title: 'The Call to Adventure', description: 'The hero receives a call to action.' },
          { title: 'Refusal of the Call', description: 'The hero hesitates to embark on the journey.' },
        ],
      },
      {
        title: 'Act 2: Initiation',
        scenes: [
          { title: 'Meeting the Mentor', description: 'The hero meets a mentor who guides them.' },
          { title: 'Crossing the Threshold', description: 'The hero commits to the adventure.' },
          { title: 'Tests, Allies, Enemies', description: 'The hero faces challenges and meets allies.' },
        ],
      },
      {
        title: 'Act 3: Return',
        scenes: [
          { title: 'The Return Home', description: 'The hero returns to their ordinary world.' },
          { title: 'Master of Two Worlds', description: 'The hero has grown and changed.' },
        ],
      },
    ],
  },
  // Additional templates can be added here
]; 