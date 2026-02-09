import React from 'react';
import './PropertiesPanel.css';

function PropertiesPanel({
  visible,
  selectedItem, updateFurniture, deleteSelected,
  walls, setWalls,
  wallSettings, setWallSettings,
  floorSettings, setFloorSettings,
  floorColor, setFloorColor,
}) {
  if (!visible) return null;

  const isWall = selectedItem && selectedItem.id && selectedItem.id.startsWith('wall-');
  const isFurniture = selectedItem && selectedItem.id && selectedItem.id.startsWith('furn-');

  const updateWall = (id, updates) => {
    setWalls(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  return (
    <div className="properties-panel-dark">
      <div className="panel-header">
        <h3>Properties</h3>
      </div>

      <div className="panel-scroll-content">
        
        {/* === SECTION: SELECTED ITEM === */}
        {selectedItem ? (
          <div className="prop-section">
            <div className="section-title">
              {isWall ? <IconWall /> : <IconCube />}
              <span>{isWall ? 'Selected Wall' : selectedItem.name || 'Selected Item'}</span>
            </div>

            {/* Furniture Properties */}
            {isFurniture && (
              <div className="prop-grid">
                <PropInput label="X Pos" value={selectedItem.x} onChange={v => updateFurniture(selectedItem.id, { x: v })} />
                <PropInput label="Y Pos" value={selectedItem.y} onChange={v => updateFurniture(selectedItem.id, { y: v })} />
                <PropInput label="Rotation" value={selectedItem.rotation} step={15} onChange={v => updateFurniture(selectedItem.id, { rotation: v })} />
                <div className="prop-divider" />
                <PropInput label="Width" value={selectedItem.width} min={0.1} onChange={v => updateFurniture(selectedItem.id, { width: v })} />
                <PropInput label="Depth" value={selectedItem.depth} min={0.1} onChange={v => updateFurniture(selectedItem.id, { depth: v })} />
                <PropInput label="Height" value={selectedItem.height} min={0.1} onChange={v => updateFurniture(selectedItem.id, { height: v })} />
                <PropColor label="Color" value={selectedItem.color} onChange={v => updateFurniture(selectedItem.id, { color: v })} />
              </div>
            )}

            {/* Wall Properties */}
            {isWall && (
              <div className="prop-grid">
                <PropDisplay label="Start X" value={selectedItem.x1} unit="m" />
                <PropDisplay label="Start Y" value={selectedItem.y1} unit="m" />
                <PropDisplay label="End X" value={selectedItem.x2} unit="m" />
                <PropDisplay label="End Y" value={selectedItem.y2} unit="m" />
                <div className="prop-divider" />
                <PropDisplay 
                  label="Length" 
                  value={Math.sqrt((selectedItem.x2 - selectedItem.x1) ** 2 + (selectedItem.y2 - selectedItem.y1) ** 2)} 
                  unit="m" 
                />
                 <PropColor label="Paint" value={selectedItem.color || '#e8e0d4'} onChange={v => updateWall(selectedItem.id, { color: v })} />
              </div>
            )}

            <button className="delete-btn" onClick={deleteSelected}>
              <IconTrash />
              <span>Delete Selection</span>
            </button>
          </div>
        ) : (
          <div className="empty-state">
            <p>Select an object to edit properties</p>
          </div>
        )}

        <div className="section-divider" />

        {/* === SECTION: GLOBAL SETTINGS === */}
        <div className="prop-section">
          <div className="section-title">
            <IconSettings />
            <span>Global Settings</span>
          </div>
          
          <h4 className="subsection-title">Wall Defaults</h4>
          <div className="prop-grid">
            <PropInput 
              label="Thickness" 
              value={wallSettings.thickness} 
              step={0.05} 
              min={0.05}
              onChange={v => setWallSettings(p => ({ ...p, thickness: v }))} 
            />
            <PropInput 
              label="Height" 
              value={wallSettings.height} 
              step={0.1} 
              onChange={v => setWallSettings(p => ({ ...p, height: v }))} 
            />
            <PropColor 
              label="Default Color" 
              value={wallSettings.color} 
              onChange={v => setWallSettings(p => ({ ...p, color: v }))} 
            />
          </div>

          <h4 className="subsection-title" style={{ marginTop: '15px' }}>Floor Plan</h4>
          <div className="prop-grid">
            <PropInput 
              label="Width (m)" 
              value={floorSettings.width} 
              step={1} 
              onChange={v => setFloorSettings(p => ({ ...p, width: v }))} 
            />
            <PropInput 
              label="Height (m)" 
              value={floorSettings.height} 
              step={1} 
              onChange={v => setFloorSettings(p => ({ ...p, height: v }))} 
            />
            <PropColor 
              label="Floor Color" 
              value={floorColor} 
              onChange={v => setFloorColor(v)} 
            />
          </div>
        </div>

        <div className="section-divider" />

        {/* === SECTION: SHORTCUTS === */}
        <div className="prop-section">
          <div className="section-title">
            <IconKeyboard />
            <span>Shortcuts</span>
          </div>
          <div className="shortcuts-list">
            <ShortcutKey keys={['V']} label="Select" />
            <ShortcutKey keys={['W']} label="Wall Tool" />
            <ShortcutKey keys={['R']} label="Rotate" />
            <ShortcutKey keys={['Del']} label="Delete" />
            <ShortcutKey keys={['Ctrl', 'Z']} label="Undo" />
            <ShortcutKey keys={['Shift']} label="Snap" />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Helper Components ---

const PropInput = ({ label, value, onChange, step = 0.1, min }) => (
  <div className="prop-row">
    <label>{label}</label>
    <input
      type="number"
      step={step}
      min={min}
      value={typeof value === 'number' ? value.toFixed(2) : value}
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
    />
  </div>
);

const PropDisplay = ({ label, value, unit }) => (
  <div className="prop-row readonly">
    <label>{label}</label>
    <span>{value?.toFixed(2)}{unit}</span>
  </div>
);

const PropColor = ({ label, value, onChange }) => (
  <div className="prop-row">
    <label>{label}</label>
    <div className="color-wrapper">
      <input
        type="color"
        value={value || '#ffffff'}
        onChange={e => onChange(e.target.value)}
      />
      <span className="color-hex">{value}</span>
    </div>
  </div>
);

const ShortcutKey = ({ keys, label }) => (
  <div className="shortcut-row">
    <div className="keys">
      {keys.map(k => <span key={k} className="key-badge">{k}</span>)}
    </div>
    <span className="key-label">{label}</span>
  </div>
);

// --- SVG Icons ---

const IconWall = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 21h18M3 7h18M3 14h18M5 7v14M19 7v14M9 7v14M15 7v14M3 3h18a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>
  </svg>
);
const IconCube = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);
const IconSettings = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
  </svg>
);
const IconKeyboard = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="4" width="20" height="16" rx="2" ry="2"/>
    <line x1="6" y1="8" x2="6" y2="8"/>
    <line x1="10" y1="8" x2="10" y2="8"/>
    <line x1="14" y1="8" x2="14" y2="8"/>
    <line x1="18" y1="8" x2="18" y2="8"/>
    <line x1="6" y1="12" x2="6" y2="12"/>
    <line x1="10" y1="12" x2="10" y2="12"/>
    <line x1="14" y1="12" x2="14" y2="12"/>
    <line x1="18" y1="12" x2="18" y2="12"/>
    <line x1="6" y1="16" x2="18" y2="16"/>
  </svg>
);

export default PropertiesPanel;