import React from 'react';
import IdeaGenerationTools from './IdeaGenerationTools';
import BrainstormingCanvas from './BrainstormingCanvas';
import InspirationalResources from './InspirationalResources';
import Auth from './Auth';
import CharacterArcEditor from './CharacterArcEditor';
import CollaborativeWorkspace from './CollaborativeWorkspace';
import StoryOutlineBuilder from './StoryOutlineBuilder';
import TimelineBuilder from './TimelineBuilder';
import CharacterRelationshipBuilder from './CharacterRelationshipBuilder';
import LayeredNarrativeBuilder from './LayeredNarrativeBuilder';
import CustomNarrativeFrameworkBuilder from './CustomNarrativeFrameworkBuilder';

const MuseWorkspace: React.FC = () => {
  return (
    <div>
      <h1>The Muse Workspace</h1>
      <Auth />
      <CharacterArcEditor />
      <CollaborativeWorkspace />
      <StoryOutlineBuilder />
      <TimelineBuilder />
      <CharacterRelationshipBuilder />
      <LayeredNarrativeBuilder />
      <CustomNarrativeFrameworkBuilder />
      <IdeaGenerationTools />
      <BrainstormingCanvas />
      <InspirationalResources />
    </div>
  );
};

export default MuseWorkspace; 