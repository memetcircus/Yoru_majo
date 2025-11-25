import React from 'react';
import './PersonaSnapshot.css';

export interface PersonaSnapshotProps {
  title: string;
  text: string;
}

/**
 * PersonaSnapshot component for displaying persona snapshot card.
 * Shows title and paragraph text with card-style visual treatment.
 * 
 * Requirements: 4.4
 */
export const PersonaSnapshot: React.FC<PersonaSnapshotProps> = ({
  title,
  text,
}) => {
  return (
    <div className="persona-snapshot" role="article" aria-label="Persona snapshot">
      <div className="persona-snapshot__card">
        <div className="persona-snapshot__header">
          <h3 className="persona-snapshot__title">{title}</h3>
        </div>
        <div className="persona-snapshot__body">
          <p className="persona-snapshot__text">{text}</p>
        </div>
        <div className="persona-snapshot__footer">
          <span className="persona-snapshot__attribution">— The Mirror</span>
        </div>
      </div>
    </div>
  );
};
