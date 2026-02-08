import React, { useState, useEffect } from 'react';

const TEMPLATES = [
  {
    id: 'studio',
    name: 'Studio Apartment',
    icon: '🏠',
    description: '8m × 6m open floor plan',
    walls: [
      { x1: 2, y1: 2, x2: 10, y2: 2 },
      { x1: 10, y1: 2, x2: 10, y2: 8 },
      { x1: 10, y1: 8, x2: 2, y2: 8 },
      { x1: 2, y1: 8, x2: 2, y2: 2 },
    ],
  },
  {
    id: 'one-bedroom',
    name: '1 Bedroom Apt',
    icon: '🏢',
    description: '10m × 8m with separate bedroom',
    walls: [
      { x1: 2, y1: 2, x2: 12, y2: 2 },
      { x1: 12, y1: 2, x2: 12, y2: 10 },
      { x1: 12, y1: 10, x2: 2, y2: 10 },
      { x1: 2, y1: 10, x2: 2, y2: 2 },
      // Divider wall
      { x1: 7, y1: 2, x2: 7, y2: 7 },
      { x1: 7, y1: 7, x2: 12, y2: 7 },
    ],
  },
  {
    id: 'two-bedroom',
    name: '2 Bedroom Apt',
    icon: '🏗️',
    description: '14m × 10m with 2 bedrooms',
    walls: [
      { x1: 1, y1: 1, x2: 15, y2: 1 },
      { x1: 15, y1: 1, x2: 15, y2: 11 },
      { x1: 15, y1: 11, x2: 1, y2: 11 },
      { x1: 1, y1: 11, x2: 1, y2: 1 },
      // Bedroom dividers
      { x1: 6, y1: 1, x2: 6, y2: 7 },
      { x1: 6, y1: 7, x2: 11, y2: 7 },
      { x1: 11, y1: 1, x2: 11, y2: 7 },
    ],
  },
  {
    id: 'l-shaped',
    name: 'L-Shaped Room',
    icon: '📐',
    description: 'L-shaped open space',
    walls: [
      { x1: 2, y1: 2, x2: 12, y2: 2 },
      { x1: 12, y1: 2, x2: 12, y2: 7 },
      { x1: 12, y1: 7, x2: 8, y2: 7 },
      { x1: 8, y1: 7, x2: 8, y2: 10 },
      { x1: 8, y1: 10, x2: 2, y2: 10 },
      { x1: 2, y1: 10, x2: 2, y2: 2 },
    ],
  },
  {
    id: 'open-plan',
    name: 'Open Plan House',
    icon: '🏡',
    description: '16m × 12m open concept',
    walls: [
      { x1: 1, y1: 1, x2: 17, y2: 1 },
      { x1: 17, y1: 1, x2: 17, y2: 13 },
      { x1: 17, y1: 13, x2: 1, y2: 13 },
      { x1: 1, y1: 13, x2: 1, y2: 1 },
      // Kitchen divider
      { x1: 11, y1: 1, x2: 11, y2: 5 },
      // Bathroom
      { x1: 14, y1: 9, x2: 17, y2: 9 },
      { x1: 14, y1: 9, x2: 14, y2: 13 },
    ],
  },
  {
    id: 'empty',
    name: 'Empty Canvas',
    icon: '📄',
    description: 'Start from scratch',
    walls: [],
  },
];

function TemplateModal({ onClose, onSelect }) {
  const [selected, setSelected] = useState(null);

  const handleApply = () => {
    if (selected) {
      const template = TEMPLATES.find(t => t.id === selected);
      if (template) onSelect(template);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal slide-up" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Choose a Template</div>
        <div className="modal-body">
          <p style={{ color: '#5a5d6e', fontSize: '13px', marginBottom: '16px' }}>
            Select a floor plan template to get started quickly.
          </p>
          <div className="template-grid">
            {TEMPLATES.map(template => (
              <div
                key={template.id}
                className={`template-card ${selected === template.id ? 'selected' : ''}`}
                onClick={() => setSelected(template.id)}
              >
                <div className="template-card-icon">{template.icon}</div>
                <div className="template-card-name">{template.name}</div>
                <div style={{ fontSize: '11px', color: '#5a5d6e', marginTop: '4px' }}>
                  {template.description}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button className="tool-btn" onClick={onClose}>Cancel</button>
          <button
            className="tool-btn tool-btn-primary"
            onClick={handleApply}
            disabled={!selected}
            style={{ opacity: selected ? 1 : 0.5 }}
          >
            Apply Template
          </button>
        </div>
      </div>
    </div>
  );
}

export default TemplateModal;
