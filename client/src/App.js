import React, { useState, useCallback, useRef } from 'react';
import Header from './components/Header';
import FurniturePanel from './components/FurniturePanel';
import Canvas2D from './components/Canvas2D';
import Canvas3D from './components/Canvas3D';
import PropertiesPanel from './components/PropertiesPanel';
import StatusBar from './components/StatusBar';
import TemplateModal from './components/TemplateModal';

const DEFAULT_FLOOR = { width: 20, height: 15 };

function App() {
  // View mode: '2d' or '3d'
  const [viewMode, setViewMode] = useState('2d');

  // Drawing tool: 'select', 'wall', 'room', 'door', 'window', 'eraser'
  const [activeTool, setActiveTool] = useState('select');

  // Walls: array of { id, x1, y1, x2, y2, thickness, color, height }
  const [walls, setWalls] = useState([]);

  // Placed furniture: array of { id, furnitureId, name, x, y, z, rotation, width, height, depth, color }
  const [furniture, setFurniture] = useState([]);

  // Selected item
  const [selectedItem, setSelectedItem] = useState(null);

  // Floor settings
  const [floorSettings, setFloorSettings] = useState(DEFAULT_FLOOR);

  // Wall settings
  const [wallSettings, setWallSettings] = useState({
    thickness: 0.15,
    height: 2.8,
    color: '#e8e0d4',
  });

  // Floor color/texture
  const [floorColor, setFloorColor] = useState('#c8b89a');

  // Sidebar visibility
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  // Template modal
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Mouse position (for status bar)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Zoom level
  const [zoom, setZoom] = useState(1);

  // Canvas ref for coordinate tracking
  const canvasRef = useRef(null);

  // Add wall
  const addWall = useCallback((wall) => {
    setWalls(prev => [...prev, {
      ...wall,
      id: `wall-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      thickness: wallSettings.thickness,
      height: wallSettings.height,
      color: wallSettings.color,
    }]);
  }, [wallSettings]);

  // Add furniture to floor plan
  const addFurniture = useCallback((item, x, y) => {
    // Default to center of floor if no coordinates provided
    const defaultX = x !== undefined ? x : floorSettings.width / 2;
    const defaultY = y !== undefined ? y : floorSettings.height / 2;
    
    const newItem = {
      id: `furn-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      furnitureId: item.id,
      name: item.name,
      x: defaultX,
      y: defaultY,
      z: 0,
      rotation: 0,
      width: item.width,
      height: item.height,
      depth: item.depth,
      color: item.color || '#8B7355',
      icon: item.icon,
    };
    setFurniture(prev => [...prev, newItem]);
    setSelectedItem(newItem);
    setActiveTool('select');
  }, [floorSettings.width, floorSettings.height]);

  // Update furniture item
  const updateFurniture = useCallback((id, updates) => {
    setFurniture(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    setSelectedItem(prev => prev && prev.id === id ? { ...prev, ...updates } : prev);
  }, []);

  // Delete selected item
  const deleteSelected = useCallback(() => {
    if (!selectedItem) return;
    if (selectedItem.id.startsWith('wall-')) {
      setWalls(prev => prev.filter(w => w.id !== selectedItem.id));
    } else if (selectedItem.id.startsWith('furn-')) {
      setFurniture(prev => prev.filter(f => f.id !== selectedItem.id));
    }
    setSelectedItem(null);
  }, [selectedItem]);

  // Clear all
  const clearAll = useCallback(() => {
    setWalls([]);
    setFurniture([]);
    setSelectedItem(null);
  }, []);

  // Load template
  const loadTemplate = useCallback((template) => {
    const templateWalls = template.walls.map((w, i) => ({
      ...w,
      id: `wall-template-${i}`,
      thickness: wallSettings.thickness,
      height: wallSettings.height,
      color: wallSettings.color,
    }));
    setWalls(templateWalls);
    setFurniture([]);
    setSelectedItem(null);
    setShowTemplateModal(false);
  }, [wallSettings]);

  // Undo (simple version - remove last wall or furniture)
  const undo = useCallback(() => {
    if (furniture.length > 0) {
      setFurniture(prev => prev.slice(0, -1));
    } else if (walls.length > 0) {
      setWalls(prev => prev.slice(0, -1));
    }
  }, [furniture.length, walls.length]);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case 'Delete':
        case 'Backspace':
          deleteSelected();
          break;
        case 'Escape':
          setActiveTool('select');
          setSelectedItem(null);
          break;
        case 'w':
          setActiveTool('wall');
          break;
        case 'v':
        case 's':
          setActiveTool('select');
          break;
        case '2':
          setViewMode('2d');
          break;
        case '3':
          setViewMode('3d');
          break;
        case 'z':
          if (e.ctrlKey || e.metaKey) undo();
          break;
        case 'r':
          if (selectedItem && !e.ctrlKey) {
            updateFurniture(selectedItem.id, { rotation: (selectedItem.rotation || 0) + 45 });
          }
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteSelected, undo, selectedItem, updateFurniture]);

  return (
    <div className="app-container">
      <Header
        viewMode={viewMode}
        setViewMode={setViewMode}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        onUndo={undo}
        onDelete={deleteSelected}
        onClear={clearAll}
        onTemplate={() => setShowTemplateModal(true)}
        showLeftPanel={showLeftPanel}
        setShowLeftPanel={setShowLeftPanel}
        showRightPanel={showRightPanel}
        setShowRightPanel={setShowRightPanel}
        wallCount={walls.length}
        furnitureCount={furniture.length}
      />

      <div className="main-layout">
        <FurniturePanel
          visible={showLeftPanel}
          onAddFurniture={addFurniture}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
        />

        <div className="canvas-area" ref={canvasRef}>
          {viewMode === '2d' ? (
            <Canvas2D
              walls={walls}
              setWalls={setWalls}
              furniture={furniture}
              setFurniture={setFurniture}
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              addWall={addWall}
              addFurniture={addFurniture}
              updateFurniture={updateFurniture}
              floorSettings={floorSettings}
              wallSettings={wallSettings}
              floorColor={floorColor}
              zoom={zoom}
              setZoom={setZoom}
              onMouseMove={setMousePos}
            />
          ) : (
            <Canvas3D
              walls={walls}
              furniture={furniture}
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              floorSettings={floorSettings}
              wallSettings={wallSettings}
              floorColor={floorColor}
              updateFurniture={updateFurniture}
              addFurniture={addFurniture}
            />
          )}
        </div>

        <PropertiesPanel
          visible={showRightPanel}
          selectedItem={selectedItem}
          updateFurniture={updateFurniture}
          deleteSelected={deleteSelected}
          walls={walls}
          setWalls={setWalls}
          wallSettings={wallSettings}
          setWallSettings={setWallSettings}
          floorSettings={floorSettings}
          setFloorSettings={setFloorSettings}
          floorColor={floorColor}
          setFloorColor={setFloorColor}
        />
      </div>

      <StatusBar
        mousePos={mousePos}
        zoom={zoom}
        wallCount={walls.length}
        furnitureCount={furniture.length}
        viewMode={viewMode}
      />

      {showTemplateModal && (
        <TemplateModal
          onClose={() => setShowTemplateModal(false)}
          onSelect={loadTemplate}
        />
      )}
    </div>
  );
}

export default App;
