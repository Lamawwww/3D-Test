import React from 'react';
import './Header.css';

function Header({
  viewMode, setViewMode,
  activeTool, setActiveTool,
  onUndo, onDelete, onClear, onTemplate,
  showLeftPanel, setShowLeftPanel,
  showRightPanel, setShowRightPanel,
  wallCount, furnitureCount,
}) {
  return (
    <header className="header-dark">
      {/* --- LEFT: Logo & Project Info --- */}
      <div className="header-left">
        <div className="logo-section">
          <span className="logo-text">SPACE ENCOUNTERS</span>
        </div>
        
        <div className="vertical-divider" />
        
        {/* Toggle Furniture Panel (Original Button) */}
        <HeaderBtn 
          icon={<IconFurniture />} 
          label="Catalog" 
          active={showLeftPanel} 
          onClick={() => setShowLeftPanel(!showLeftPanel)} 
        />
      </div>

      {/* --- CENTER: Main Drawing Tools (Original Buttons) --- */}
      <div className="header-center">
        <HeaderBtn 
          icon={<IconSelect />} 
          label="Select" 
          active={activeTool === 'select'} 
          onClick={() => setActiveTool('select')} 
        />
        
        <HeaderBtn 
          icon={<IconWall />} 
          label="Wall" 
          active={activeTool === 'wall'} 
          onClick={() => setActiveTool('wall')} 
        />
        
        <HeaderBtn 
          icon={<IconRoom />} 
          label="Room" 
          active={activeTool === 'room'} 
          onClick={() => setActiveTool('room')} 
        />
        
        <HeaderBtn 
          icon={<IconDoor />} 
          label="Door" 
          active={activeTool === 'door'} 
          onClick={() => setActiveTool('door')} 
        />
        
        <HeaderBtn 
          icon={<IconWindow />} 
          label="Window" 
          active={activeTool === 'window'} 
          onClick={() => setActiveTool('window')} 
        />

        <div className="vertical-divider" />

        <HeaderBtn 
          icon={<IconUndo />} 
          label="Undo" 
          onClick={onUndo} 
        />
        
        <HeaderBtn 
          icon={<IconDelete />} 
          label="Delete" 
          onClick={onDelete} 
          danger={true}
        />
      </div>

      {/* --- RIGHT: View, Templates, & Properties (Original Buttons) --- */}
      <div className="header-right">
        {/* View Toggle */}
        <div className="view-toggle-container">
           <button 
             className={`view-btn ${viewMode === '2d' ? 'active' : ''}`}
             onClick={() => setViewMode('2d')}
           >
             Floor Plan
           </button>
           <button 
             className={`view-btn ${viewMode === '3d' ? 'active' : ''}`}
             onClick={() => setViewMode('3d')}
           >
             3D
           </button>
        </div>

        <div className="vertical-divider" />

        <HeaderBtn 
          icon={<IconTemplate />} 
          label="Templates" 
          onClick={onTemplate} 
        />

        <HeaderBtn 
          icon={<IconClear />} 
          label="Clear" 
          onClick={onClear}
        />

        <HeaderBtn 
          icon={<IconProperties />} 
          label="Props" 
          active={showRightPanel} 
          onClick={() => setShowRightPanel(!showRightPanel)} 
        />
      </div>
    </header>
  );
}

// --- Helper Component for Buttons ---
function HeaderBtn({ icon, label, onClick, active, danger }) {
  return (
    <button 
      className={`header-tool-btn ${active ? 'active' : ''} ${danger ? 'danger' : ''}`} 
      onClick={onClick}
      title={label}
    >
      <div className="tool-icon">{icon}</div>
      <span className="tool-label">{label}</span>
    </button>
  );
}

// --- SVG Icons (Replacing Emojis) ---

const IconLogo = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const IconFurniture = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="21 8 21 21 3 21 3 8"></polyline>
    <line x1="1" y1="3" x2="23" y2="3"></line>
    <line x1="12" y1="8" x2="12" y2="21"></line>
  </svg>
);

const IconSelect = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"></path>
    <path d="M13 13l6 6"></path>
  </svg>
);

const IconWall = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M2 22h20"></path>
    <path d="M2 2h20"></path>
    <line x1="5" y1="2" x2="5" y2="22"></line>
    <line x1="19" y1="2" x2="19" y2="22"></line>
  </svg>
);

const IconRoom = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
  </svg>
);

const IconDoor = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2v20"></path>
    <path d="M6 22h12"></path>
    <path d="M14 2a8 8 0 0 1 8 8v12"></path>
  </svg>
);

const IconWindow = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <line x1="12" y1="3" x2="12" y2="21"></line>
  </svg>
);

const IconUndo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 14L4 9l5-5"></path>
    <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path>
  </svg>
);

const IconDelete = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

const IconTemplate = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const IconClear = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="15" y1="9" x2="9" y2="15"></line>
    <line x1="9" y1="9" x2="15" y2="15"></line>
  </svg>
);

const IconProperties = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

export default Header;