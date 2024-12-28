import React from 'react';
import { NovoList, NovoListItem, NovoIcon, NovoText } from 'novo-elements';
import { DomainPattern, DomainAntiPattern } from '../../types/domain';

interface DomainPatternListProps {
  patterns: DomainPattern[];
  antiPatterns: DomainAntiPattern[];
}

export const DomainPatternList = ({
  patterns,
  antiPatterns
}: DomainPatternListProps): JSX.Element => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Detected Patterns</h3>
        <NovoList>
          {patterns.map(pattern => (
            <NovoListItem key={pattern.id}>
              <NovoIcon name="check_circle" color="success" />
              <div>
                <NovoText bold>{pattern.name}</NovoText>
                <NovoText>{pattern.description}</NovoText>
              </div>
            </NovoListItem>
          ))}
        </NovoList>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2">Anti-Patterns</h3>
        <NovoList>
          {antiPatterns.map(pattern => (
            <NovoListItem key={pattern.id}>
              <NovoIcon name="warning" color="warning" />
              <div>
                <NovoText bold>{pattern.name}</NovoText>
                <NovoText>{pattern.description}</NovoText>
                <NovoText color="info">Remediation: {pattern.remediation}</NovoText>
              </div>
            </NovoListItem>
          ))}
        </NovoList>
      </div>
    </div>
  );
}; 