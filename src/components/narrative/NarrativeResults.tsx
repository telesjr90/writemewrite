import React, { useEffect } from 'react';
import { NarrativeAnalysis } from '../../types/narrative';
import { StoryDynamics } from './StoryDynamics';
import { ThemeAnalysis } from './ThemeAnalysis';
import { ConflictAnalysis } from './ConflictAnalysis';
import { CharacterAnalysis } from './CharacterAnalysis';
import { Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { monitoring } from '../../services/monitoring';

interface NarrativeResultsProps {
  analysis: NarrativeAnalysis;
}

export const NarrativeResults: React.FC<NarrativeResultsProps> = ({ analysis }) => {
  useEffect(() => {
    monitoring.logEvent('narrative-analysis-render', {
      hasAnalysis: !!analysis,
      themes: analysis?.themes?.length,
      conflicts: analysis?.conflicts?.length
    });
  }, [analysis]);

  const downloadReport = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Narrative Analysis Report', 20, 20);
    
    // Themes
    doc.setFontSize(16);
    doc.text('Thematic Elements', 20, 40);
    analysis.themes.forEach((theme, index) => {
      doc.setFontSize(12);
      doc.text(`${theme.name} - Strength: ${theme.strength}/5`, 30, 55 + (index * 10));
    });
    
    // Conflicts
    doc.setFontSize(16);
    doc.text('Conflicts', 20, 120);
    analysis.conflicts.forEach((conflict, index) => {
      doc.setFontSize(12);
      doc.text(`- ${conflict.description}`, 30, 135 + (index * 20), {
        maxWidth: 150
      });
    });
    
    // Story Elements
    doc.setFontSize(16);
    doc.text('Story Elements', 20, 200);
    analysis.elements.forEach((element, index) => {
      doc.setFontSize(12);
      doc.text(`${element.type}: ${element.name}`, 30, 215 + (index * 10));
    });
    
    doc.save('narrative-analysis.pdf');
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StoryDynamics analysis={analysis} />
        <ThemeAnalysis analysis={analysis} />
      </div>
      
      <CharacterAnalysis characters={analysis.characters} />
      
      <ConflictAnalysis analysis={analysis} />
      
      <div className="flex justify-end">
        <button
          onClick={downloadReport}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
        >
          <Download className="h-4 w-4" />
          Download Analysis Report
        </button>
      </div>
    </div>
  );
};