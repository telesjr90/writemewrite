import { NovoCard, NovoIcon, NovoText } from 'novo-elements';
import React from 'react';
import styles from './LiteraryDevicesAnalysis.module.scss';

interface Symbolism {
  element: string;
  meaning: string;
}

interface Irony {
  description: string;
  type: string;
}

interface LiteraryDevices {
  symbolism: Symbolism[];
  irony: Irony[];
}

interface LiteraryDevicesAnalysisProps {
  devices: LiteraryDevices;
  content: string;
}

export const LiteraryDevicesAnalysis: React.FC<
  LiteraryDevicesAnalysisProps
> = ({ devices, content }) => {
  // Helper function to find context for symbolism
  const findSymbolContext = (element: string): string | null => {
    const sentences = content.split(/[.!?]+/);
    const relevantSentence = sentences.find(sentence =>
      sentence.toLowerCase().includes(element.toLowerCase())
    );
    return relevantSentence?.trim() || null;
  };

  return (
    <div className={styles.section}>
      <NovoText size="lg" className={styles.sectionTitle}>
        Literary Devices Analysis
      </NovoText>

      <div className={styles.devices}>
        <div className={styles.symbolism}>
          <NovoText size="md" bold>
            Symbolism
          </NovoText>
          <div className={styles.deviceList}>
            {devices.symbolism.map((symbol, index) => (
              <NovoCard key={index} className={styles.deviceItem}>
                <div className={styles.deviceHeader}>
                  <NovoIcon name="format_quote" size="sm" />
                  <NovoText size="sm" bold>
                    {symbol.element}
                  </NovoText>
                </div>
                <NovoText size="sm" className={styles.meaning}>
                  {symbol.meaning}
                </NovoText>
                {findSymbolContext(symbol.element) && (
                  <div className={styles.context}>
                    <NovoText size="sm" color="info">
                      Context: "{findSymbolContext(symbol.element)}"
                    </NovoText>
                  </div>
                )}
              </NovoCard>
            ))}
          </div>
        </div>

        <div className={styles.irony}>
          <NovoText size="md" bold>
            Irony
          </NovoText>
          <div className={styles.deviceList}>
            {devices.irony.map((irony, index) => (
              <NovoCard key={index} className={styles.deviceItem}>
                <div className={styles.deviceHeader}>
                  <NovoIcon name="psychology" size="sm" />
                  <NovoText size="sm" bold>
                    {irony.type} Irony
                  </NovoText>
                </div>
                <NovoText size="sm" className={styles.description}>
                  {irony.description}
                </NovoText>
              </NovoCard>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
