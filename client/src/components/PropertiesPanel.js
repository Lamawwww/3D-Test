import React from 'react';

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
    <div className={`sidebar-right ${visible ? '' : 'collapsed'}`}>
      {/* Selected Item Properties */}
      {selectedItem && (
        <div className="properties-section">
          <div className="properties-title">
            {isWall ? '🧱 Wall Properties' : `📦 ${selectedItem.name || 'Item'}`}
          </div>

          {isFurniture && (
            <>
              <div className="property-row">
                <span className="property-label">X Position</span>
                <input
                  className="property-input"
                  type="number"
                  step="0.1"
                  value={selectedItem.x?.toFixed(2) || 0}
                  onChange={e => updateFurniture(selectedItem.id, { x: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="property-row">
                <span className="property-label">Y Position</span>
                <input
                  className="property-input"
                  type="number"
                  step="0.1"
                  value={selectedItem.y?.toFixed(2) || 0}
                  onChange={e => updateFurniture(selectedItem.id, { y: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="property-row">
                <span className="property-label">Rotation</span>
                <input
                  className="property-input"
                  type="number"
                  step="15"
                  value={selectedItem.rotation || 0}
                  onChange={e => updateFurniture(selectedItem.id, { rotation: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="property-row">
                <span className="property-label">Width (m)</span>
                <input
                  className="property-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={selectedItem.width}
                  onChange={e => updateFurniture(selectedItem.id, { width: parseFloat(e.target.value) || 0.1 })}
                />
              </div>
              <div className="property-row">
                <span className="property-label">Depth (m)</span>
                <input
                  className="property-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={selectedItem.depth}
                  onChange={e => updateFurniture(selectedItem.id, { depth: parseFloat(e.target.value) || 0.1 })}
                />
              </div>
              <div className="property-row">
                <span className="property-label">Height (m)</span>
                <input
                  className="property-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={selectedItem.height}
                  onChange={e => updateFurniture(selectedItem.id, { height: parseFloat(e.target.value) || 0.1 })}
                />
              </div>
              <div className="property-row">
                <span className="property-label">Color</span>
                <div className="color-picker-row">
                  <input
                    type="color"
                    className="color-input"
                    value={selectedItem.color || '#888888'}
                    onChange={e => updateFurniture(selectedItem.id, { color: e.target.value })}
                  />
                  <span style={{ fontSize: '12px', color: '#5a5d6e' }}>{selectedItem.color}</span>
                </div>
              </div>
            </>
          )}

          {isWall && (
            <>
              <div className="property-row">
                <span className="property-label">Start X</span>
                <span className="property-label" style={{ color: '#e0e0e0' }}>{selectedItem.x1?.toFixed(2)}m</span>
              </div>
              <div className="property-row">
                <span className="property-label">Start Y</span>
                <span className="property-label" style={{ color: '#e0e0e0' }}>{selectedItem.y1?.toFixed(2)}m</span>
              </div>
              <div className="property-row">
                <span className="property-label">End X</span>
                <span className="property-label" style={{ color: '#e0e0e0' }}>{selectedItem.x2?.toFixed(2)}m</span>
              </div>
              <div className="property-row">
                <span className="property-label">End Y</span>
                <span className="property-label" style={{ color: '#e0e0e0' }}>{selectedItem.y2?.toFixed(2)}m</span>
              </div>
              <div className="property-row">
                <span className="property-label">Length</span>
                <span className="property-label" style={{ color: '#e0e0e0' }}>
                  {Math.sqrt((selectedItem.x2 - selectedItem.x1) ** 2 + (selectedItem.y2 - selectedItem.y1) ** 2).toFixed(2)}m
                </span>
              </div>
              <div className="property-row">
                <span className="property-label">Color</span>
                <div className="color-picker-row">
                  <input
                    type="color"
                    className="color-input"
                    value={selectedItem.color || '#e8e0d4'}
                    onChange={e => updateWall(selectedItem.id, { color: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          <div style={{ marginTop: '12px' }}>
            <button
              className="tool-btn tool-btn-danger"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={deleteSelected}
            >
              🗑️ Delete {isWall ? 'Wall' : 'Item'}
            </button>
          </div>
        </div>
      )}

      {/* Wall Drawing Settings */}
      <div className="properties-section">
        <div className="properties-title">🧱 Wall Settings</div>
        <div className="property-row">
          <span className="property-label">Thickness</span>
          <input
            className="property-input"
            type="number"
            step="0.05"
            min="0.05"
            max="1"
            value={wallSettings.thickness}
            onChange={e => setWallSettings(prev => ({ ...prev, thickness: parseFloat(e.target.value) || 0.15 }))}
          />
        </div>
        <div className="property-row">
          <span className="property-label">Height</span>
          <input
            className="property-input"
            type="number"
            step="0.1"
            min="1"
            max="6"
            value={wallSettings.height}
            onChange={e => setWallSettings(prev => ({ ...prev, height: parseFloat(e.target.value) || 2.8 }))}
          />
        </div>
        <div className="property-row">
          <span className="property-label">Color</span>
          <div className="color-picker-row">
            <input
              type="color"
              className="color-input"
              value={wallSettings.color}
              onChange={e => setWallSettings(prev => ({ ...prev, color: e.target.value }))}
            />
            <span style={{ fontSize: '12px', color: '#5a5d6e' }}>{wallSettings.color}</span>
          </div>
        </div>
      </div>

      {/* Floor Settings */}
      <div className="properties-section">
        <div className="properties-title">📐 Floor Settings</div>
        <div className="property-row">
          <span className="property-label">Width (m)</span>
          <input
            className="property-input"
            type="number"
            step="1"
            min="5"
            max="100"
            value={floorSettings.width}
            onChange={e => setFloorSettings(prev => ({ ...prev, width: parseInt(e.target.value) || 20 }))}
          />
        </div>
        <div className="property-row">
          <span className="property-label">Height (m)</span>
          <input
            className="property-input"
            type="number"
            step="1"
            min="5"
            max="100"
            value={floorSettings.height}
            onChange={e => setFloorSettings(prev => ({ ...prev, height: parseInt(e.target.value) || 15 }))}
          />
        </div>
        <div className="property-row">
          <span className="property-label">Floor Color</span>
          <div className="color-picker-row">
            <input
              type="color"
              className="color-input"
              value={floorColor}
              onChange={e => setFloorColor(e.target.value)}
            />
            <span style={{ fontSize: '12px', color: '#5a5d6e' }}>{floorColor}</span>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts */}
      <div className="properties-section">
        <div className="properties-title">⌨️ Shortcuts</div>
        <div style={{ fontSize: '12px', lineHeight: '1.8', color: '#5a5d6e' }}>
          <div><strong style={{ color: '#a0a3b1' }}>V/S</strong> — Select tool</div>
          <div><strong style={{ color: '#a0a3b1' }}>W</strong> — Wall tool</div>
          <div><strong style={{ color: '#a0a3b1' }}>R</strong> — Rotate selected</div>
          <div><strong style={{ color: '#a0a3b1' }}>Del</strong> — Delete selected</div>
          <div><strong style={{ color: '#a0a3b1' }}>2</strong> — 2D view</div>
          <div><strong style={{ color: '#a0a3b1' }}>3</strong> — 3D view</div>
          <div><strong style={{ color: '#a0a3b1' }}>Ctrl+Z</strong> — Undo</div>
          <div><strong style={{ color: '#a0a3b1' }}>Shift</strong> — Constrain wall</div>
          <div><strong style={{ color: '#a0a3b1' }}>Dbl-click</strong> — End wall chain</div>
          <div><strong style={{ color: '#a0a3b1' }}>Scroll</strong> — Zoom</div>
          <div><strong style={{ color: '#a0a3b1' }}>Alt+Drag</strong> — Pan</div>
        </div>
      </div>
    </div>
  );
}

export default PropertiesPanel;
