import React from 'react';
import { diffLines, Change } from 'diff';

interface DiffViewProps {
  original: any;
  modified: any;
}

export const DiffView: React.FC<DiffViewProps> = ({ original, modified }) => {
  const changes = diffLines(
    JSON.stringify(original, null, 2),
    JSON.stringify(modified, null, 2)
  );

  return (
    <div className="font-mono text-sm">
      {changes.map((change: Change, index: number) => (
        <div
          key={index}
          className={`${
            change.added ? 'bg-green-50 text-green-800' :
            change.removed ? 'bg-red-50 text-red-800' :
            'text-gray-600'
          } whitespace-pre-wrap`}
        >
          {change.value.split('\n').map((line, lineIndex) => (
            <div key={lineIndex} className="py-1">
              <span className="select-none w-6 inline-block opacity-50">
                {change.added ? '+' : change.removed ? '-' : ' '}
              </span>
              {line}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}; 