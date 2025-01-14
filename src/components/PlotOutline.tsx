import React, { useState } from 'react';
import { StoryStructure } from '../types/dramatica';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { Input } from './common/Input';
import styles from './PlotOutline.module.scss';

interface PlotOutlineProps {
  initialStructure?: StoryStructure;
  onSave?: (structure: StoryStructure) => void;
  className?: string;
}

export const PlotOutline: React.FC<PlotOutlineProps> = ({
  initialStructure,
  onSave,
  className
}) => {
  const [structure, setStructure] = useState<StoryStructure>(initialStructure || {
    acts: [],
    throughlines: [],
    plotPoints: [],
    dramaticElements: [],
    analysis: {
      pacing: 0,
      tension: 0,
      coherence: 0,
      thematicStrength: 0,
    },
  });

  const [selectedAct, setSelectedAct] = useState<number | null>(null);
  const [selectedScene, setSelectedScene] = useState<{act: number, scene: number} | null>(null);

  const handleAddAct = () => {
    const newAct = {
      name: `Act ${structure.acts.length + 1}`,
      scenes: [],
      themes: [],
      plotPoints: [],
      throughlines: [],
    };
    setStructure({
      ...structure,
      acts: [...structure.acts, newAct],
    });
  };

  const handleAddScene = (actIndex: number) => {
    const updatedActs = [...structure.acts];
    updatedActs[actIndex].scenes.push({
      summary: '',
      characters: [],
      location: '',
      timeframe: '',
      significance: 0,
      themes: [],
    });
    setStructure({
      ...structure,
      acts: updatedActs,
    });
  };

  return (
    <div
      className={`${styles.plotOutline} ${className || ''}`}
      role="region"
      aria-label="Plot Outline Editor"
    >
      <div className={styles.toolbar}>
        <h2>Plot Outline</h2>
        <Button
          variant="primary"
          onClick={handleAddAct}
          aria-label="Add new act"
        >
          Add Act
        </Button>
      </div>

      <div className={styles.content}>
        <div className={styles.acts} role="list">
          {structure.acts.map((act, actIndex) => (
            <Card
              key={actIndex}
              className={styles.act}
              variant="outlined"
            >
              <div className={styles.actHeader}>
                <Input
                  value={act.name}
                  onChange={(e) => {
                    const updatedActs = [...structure.acts];
                    updatedActs[actIndex].name = e.target.value;
                    setStructure({ ...structure, acts: updatedActs });
                  }}
                  aria-label={`Act ${actIndex + 1} name`}
                />
                <Button
                  variant="secondary"
                  onClick={() => handleAddScene(actIndex)}
                  aria-label={`Add scene to ${act.name}`}
                >
                  Add Scene
                </Button>
              </div>

              <div className={styles.scenes} role="list">
                {act.scenes.map((scene, sceneIndex) => (
                  <Card
                    key={sceneIndex}
                    className={styles.scene}
                    variant="elevation"
                    {...(selectedScene?.act === actIndex && selectedScene?.scene === sceneIndex && {
                      elevation: 4
                    })}
                    onClick={() => setSelectedScene({ act: actIndex, scene: sceneIndex })}
                  >
                    <Input
                      value={scene.summary}
                      onChange={(e) => {
                        const updatedActs = [...structure.acts];
                        updatedActs[actIndex].scenes[sceneIndex].summary = e.target.value;
                        setStructure({ ...structure, acts: updatedActs });
                      }}
                      aria-label={`Scene ${sceneIndex + 1} summary`}
                    />
                  </Card>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlotOutline;
