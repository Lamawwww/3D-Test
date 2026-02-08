import React from 'react';

function StatusBar({ mousePos, zoom, wallCount, furnitureCount, viewMode }) {
  return (
    <div className="status-bar">
      <div className="status-left">
        <span>Mode: {viewMode === '2d' ? '2D Editor' : '3D View'}</span>
        <span>Position: ({mousePos.x}, {mousePos.y})m</span>
        <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
      </div>
      <div className="status-right">
        <span>Walls: {wallCount}</span>
        <span>Furniture: {furnitureCount}</span>
        <span>🏠 Floor Planner v1.0</span>
      </div>
    </div>
  );
}

export default StatusBar;
