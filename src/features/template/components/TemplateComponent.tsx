import React from 'react';
import { useTemplate } from '../hooks/useTemplate';
import { TemplateProps } from '../types';

/**
 * Template component that serves as a base for feature components
 * @param props - Component props
 * @returns React component
 */
const TemplateComponent: React.FC<TemplateProps> = ({
  id,
  title,
  description,
  onAction,
  children,
}) => {
  const { data, loading, error } = useTemplate(id);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="template-component">
      <header className="template-header">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>

      <main className="template-content">
        {data && (
          <div className="template-data">
            {/* Example of data rendering */}
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </div>
        )}

        {children && <div className="template-children">{children}</div>}
      </main>

      <footer className="template-footer">
        <button onClick={() => onAction?.(id)} className="template-action">
          Perform Action
        </button>
      </footer>
    </div>
  );
};

export default TemplateComponent;
