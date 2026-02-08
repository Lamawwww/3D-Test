import React from 'react';

function Header({
  viewMode, setViewMode,
  activeTool, setActiveTool,
  onUndo, onDelete, onClear, onTemplate,
  showLeftPanel, setShowLeftPanel,
  showRightPanel, setShowRightPanel,
  wallCount, furnitureCount,
}) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-icon">🏠</span>
          <span>Floor Planner</span>
        </div>

        <div className="separator" />

        <button
          className={`tool-btn ${showLeftPanel ? 'active' : ''}`}
          onClick={() => setShowLeftPanel(!showLeftPanel)}
          title="Toggle Furniture Panel"
        >
          <span className="tool-btn-icon">📦</span>
        </button>

        <div className="separator" />

        {/* Drawing Tools */}
        <button
          className={`tool-btn ${activeTool === 'select' ? 'active' : ''}`}
          onClick={() => setActiveTool('select')}
          title="Select (V)"
        >
          <span className="tool-btn-icon">⬚</span>
          <span>Select</span>
        </button>

        <button
          className={`tool-btn ${activeTool === 'wall' ? 'active' : ''}`}
          onClick={() => setActiveTool('wall')}
          title="Draw Wall (W)"
        >
          <span className="tool-btn-icon">▬</span>
          <span>Wall</span>
        </button>

        <button
          className={`tool-btn ${activeTool === 'room' ? 'active' : ''}`}
          onClick={() => setActiveTool('room')}
          title="Draw Room"
        >
          <span className="tool-btn-icon">⬜</span>
          <span>Room</span>
        </button>

        <button
          className={`tool-btn ${activeTool === 'door' ? 'active' : ''}`}
          onClick={() => setActiveTool('door')}
          title="Place Door"
        >
          <span className="tool-btn-icon">🚪</span>
          <span>Door</span>
        </button>

        <button
          className={`tool-btn ${activeTool === 'window' ? 'active' : ''}`}
          onClick={() => setActiveTool('window')}
          title="Place Window"
        >
          <span className="tool-btn-icon">🪟</span>
          <span>Window</span>
        </button>

        <div className="separator" />

        <button className="tool-btn" onClick={onUndo} title="Undo (Ctrl+Z)">
          <span className="tool-btn-icon">↩</span>
        </button>
        <button className="tool-btn tool-btn-danger" onClick={onDelete} title="Delete Selected (Del)">
          <span className="tool-btn-icon">🗑️</span>
        </button>
      </div>

      <div className="header-center">
        <div className="view-toggle">
          <button
            className={`view-toggle-btn ${viewMode === '2d' ? 'active' : ''}`}
            onClick={() => setViewMode('2d')}
          >
            2D Plan
          </button>
          <button
            className={`view-toggle-btn ${viewMode === '3d' ? 'active' : ''}`}
            onClick={() => setViewMode('3d')}
          >
            3D View
          </button>
        </div>
      </div>

      <div className="header-right">
        <button className="tool-btn" onClick={onTemplate} title="Load Template">
          <span className="tool-btn-icon">📐</span>
          <span>Templates</span>
        </button>
        <button className="tool-btn tool-btn-danger" onClick={onClear} title="Clear All">
          <span className="tool-btn-icon">✕</span>
          <span>Clear</span>
        </button>
        <div className="separator" />
        <button
          className={`tool-btn ${showRightPanel ? 'active' : ''}`}
          onClick={() => setShowRightPanel(!showRightPanel)}
          title="Toggle Properties Panel"
        >
          <span className="tool-btn-icon">⚙️</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
