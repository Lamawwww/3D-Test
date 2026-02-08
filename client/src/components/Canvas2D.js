import React, { useRef, useState, useEffect, useCallback } from 'react';

const GRID_SIZE = 0.5; // meters
const SNAP_THRESHOLD = 0.25; // meters
const PIXELS_PER_METER = 50; // base scale
const COLLISION_MARGIN = 0.02; // meters – shrink collision bounds so touching/flush placement is allowed

// Collision detection helpers (SAT - Separating Axis Theorem)
// `margin` shrinks each polygon inward so edges can touch without triggering overlap
function getFurnitureCorners(item, margin = 0) {
  const rot = (item.rotation || 0) * Math.PI / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const hw = Math.max(0, item.width / 2 - margin);
  const hd = Math.max(0, item.depth / 2 - margin);
  return [
    { x: item.x + (-hw * cos - (-hd) * sin), y: item.y + (-hw * sin + (-hd) * cos) },
    { x: item.x + (hw * cos - (-hd) * sin), y: item.y + (hw * sin + (-hd) * cos) },
    { x: item.x + (hw * cos - hd * sin), y: item.y + (hw * sin + hd * cos) },
    { x: item.x + (-hw * cos - hd * sin), y: item.y + (-hw * sin + hd * cos) },
  ];
}

function getWallCorners(wall, margin = 0) {
  const thickness = Math.max(0, (wall.thickness || 0.15) / 2 - margin);
  const dx = wall.x2 - wall.x1;
  const dy = wall.y2 - wall.y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 0.01) return [];
  // Shrink wall endpoints inward by margin so furniture fits in corners
  const ux = dx / len;
  const uy = dy / len;
  const x1 = wall.x1 + ux * margin;
  const y1 = wall.y1 + uy * margin;
  const x2 = wall.x2 - ux * margin;
  const y2 = wall.y2 - uy * margin;
  const nx = -uy * thickness;
  const ny = ux * thickness;
  return [
    { x: x1 + nx, y: y1 + ny },
    { x: x2 + nx, y: y2 + ny },
    { x: x2 - nx, y: y2 - ny },
    { x: x1 - nx, y: y1 - ny },
  ];
}

function polygonsOverlap(cornersA, cornersB) {
  const polygons = [cornersA, cornersB];
  for (const polygon of polygons) {
    for (let i = 0; i < polygon.length; i++) {
      const j = (i + 1) % polygon.length;
      const edge = { x: polygon[j].x - polygon[i].x, y: polygon[j].y - polygon[i].y };
      const axis = { x: -edge.y, y: edge.x };
      let minA = Infinity, maxA = -Infinity;
      for (const p of cornersA) {
        const proj = p.x * axis.x + p.y * axis.y;
        minA = Math.min(minA, proj);
        maxA = Math.max(maxA, proj);
      }
      let minB = Infinity, maxB = -Infinity;
      for (const p of cornersB) {
        const proj = p.x * axis.x + p.y * axis.y;
        minB = Math.min(minB, proj);
        maxB = Math.max(maxB, proj);
      }
      if (maxA <= minB || maxB <= minA) return false;
    }
  }
  return true;
}

function checkFurnitureCollision(item, allFurniture, allWalls) {
  const corners = getFurnitureCorners(item, COLLISION_MARGIN);
  for (const other of allFurniture) {
    if (other.id === item.id) continue;
    const otherCorners = getFurnitureCorners(other, COLLISION_MARGIN);
    if (polygonsOverlap(corners, otherCorners)) return true;
  }
  for (const wall of allWalls) {
    const wallCorners = getWallCorners(wall, COLLISION_MARGIN);
    if (wallCorners.length > 0 && polygonsOverlap(corners, wallCorners)) return true;
  }
  return false;
}

function Canvas2D({
  walls, setWalls,
  furniture, setFurniture,
  selectedItem, setSelectedItem,
  activeTool, setActiveTool,
  addWall, addFurniture,
  updateFurniture,
  floorSettings, wallSettings,
  floorColor,
  zoom, setZoom,
  onMouseMove,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [pan, setPan] = useState({ x: 80, y: 60 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [drawStart, setDrawStart] = useState(null);
  const [drawEnd, setDrawEnd] = useState(null);
  const [dragItem, setDragItem] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [roomDrawStart, setRoomDrawStart] = useState(null);
  const [roomDrawEnd, setRoomDrawEnd] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [isColliding, setIsColliding] = useState(false);
  const [lastValidPos, setLastValidPos] = useState(null);
  const animFrameRef = useRef(null);

  const scale = PIXELS_PER_METER * zoom;

  // Convert screen coords to world coords
  const screenToWorld = useCallback((sx, sy) => {
    return {
      x: (sx - pan.x) / scale,
      y: (sy - pan.y) / scale,
    };
  }, [pan, scale]);

  // Convert world coords to screen coords
  const worldToScreen = useCallback((wx, wy) => {
    return {
      x: wx * scale + pan.x,
      y: wy * scale + pan.y,
    };
  }, [pan, scale]);

  // Snap to grid
  const snapToGrid = useCallback((val) => {
    return Math.round(val / GRID_SIZE) * GRID_SIZE;
  }, []);

  // Snap to existing wall endpoints
  const snapToWalls = useCallback((x, y) => {
    let bestX = x, bestY = y;
    let minDist = SNAP_THRESHOLD;

    for (const wall of walls) {
      for (const point of [{ x: wall.x1, y: wall.y1 }, { x: wall.x2, y: wall.y2 }]) {
        const dist = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
        if (dist < minDist) {
          minDist = dist;
          bestX = point.x;
          bestY = point.y;
        }
      }
    }

    if (minDist < SNAP_THRESHOLD) {
      return { x: bestX, y: bestY, snapped: true };
    }
    return { x: snapToGrid(x), y: snapToGrid(y), snapped: false };
  }, [walls, snapToGrid]);

  // Draw the canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#13151d';
    ctx.fillRect(0, 0, w, h);

    // Draw grid
    ctx.strokeStyle = '#1e2130';
    ctx.lineWidth = 1;

    const gridPixels = GRID_SIZE * scale;
    const startX = pan.x % gridPixels;
    const startY = pan.y % gridPixels;

    for (let x = startX; x < w; x += gridPixels) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = startY; y < h; y += gridPixels) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Draw major grid lines (every meter)
    ctx.strokeStyle = '#252840';
    ctx.lineWidth = 1;
    const majorGrid = 1.0 * scale;
    const majorStartX = pan.x % majorGrid;
    const majorStartY = pan.y % majorGrid;

    for (let x = majorStartX; x < w; x += majorGrid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = majorStartY; y < h; y += majorGrid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Draw origin axes
    const origin = worldToScreen(0, 0);
    ctx.strokeStyle = '#3b82f644';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(w, origin.y);
    ctx.stroke();

    // Draw floor area
    const floorTL = worldToScreen(0, 0);
    const floorBR = worldToScreen(floorSettings.width, floorSettings.height);
    ctx.fillStyle = floorColor + '15';
    ctx.strokeStyle = floorColor + '40';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    ctx.fillRect(floorTL.x, floorTL.y, floorBR.x - floorTL.x, floorBR.y - floorTL.y);
    ctx.strokeRect(floorTL.x, floorTL.y, floorBR.x - floorTL.x, floorBR.y - floorTL.y);
    ctx.setLineDash([]);

    // Draw walls
    walls.forEach(wall => {
      const p1 = worldToScreen(wall.x1, wall.y1);
      const p2 = worldToScreen(wall.x2, wall.y2);
      const thickness = (wall.thickness || 0.15) * scale;
      const isSelected = selectedItem && selectedItem.id === wall.id;

      // Wall body
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      const dx = Math.sin(angle) * thickness / 2;
      const dy = -Math.cos(angle) * thickness / 2;

      ctx.fillStyle = isSelected ? '#3b82f6' : (wall.color || '#e8e0d4');
      ctx.strokeStyle = isSelected ? '#60a5fa' : '#999';
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(p1.x - dx, p1.y - dy);
      ctx.lineTo(p2.x - dx, p2.y - dy);
      ctx.lineTo(p2.x + dx, p2.y + dy);
      ctx.lineTo(p1.x + dx, p1.y + dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wall endpoints
      [p1, p2].forEach(p => {
        ctx.fillStyle = isSelected ? '#60a5fa' : '#666';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Wall length label
      const length = Math.sqrt((wall.x2 - wall.x1) ** 2 + (wall.y2 - wall.y1) ** 2);
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      ctx.fillStyle = '#3b82f6';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${length.toFixed(2)}m`, midX, midY - 10);
    });

    // Draw furniture
    furniture.forEach(item => {
      const pos = worldToScreen(item.x, item.y);
      const w2 = item.width * scale;
      const d = item.depth * scale;
      const isSelected = selectedItem && selectedItem.id === item.id;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate((item.rotation || 0) * Math.PI / 180);

      // Furniture body
      const isDragColliding = isColliding && dragItem && item.id === dragItem.id;
      ctx.fillStyle = isDragColliding ? '#ff000055' : item.color + (isSelected ? 'dd' : '88');
      ctx.strokeStyle = isDragColliding ? '#ff4444' : isSelected ? '#3b82f6' : '#666';
      ctx.lineWidth = isDragColliding ? 2 : isSelected ? 2 : 1;
      ctx.fillRect(-w2 / 2, -d / 2, w2, d);
      ctx.strokeRect(-w2 / 2, -d / 2, w2, d);

      // Collision warning overlay
      if (isDragColliding) {
        ctx.strokeStyle = '#ff4444';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(-w2 / 2 - 4, -d / 2 - 4, w2 + 8, d + 8);
        ctx.setLineDash([]);
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('⚠ Collision', 0, d / 2 + 8);
      }

      // Selection handles
      if (isSelected) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(-w2 / 2 - 4, -d / 2 - 4, w2 + 8, d + 8);
        ctx.setLineDash([]);

        // Rotation handle
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(0, -d / 2 - 16, 5, 0, Math.PI * 2);
        ctx.fill();

        // Corner handles
        const handleSize = 6;
        const corners = [
          [-w2 / 2, -d / 2], [w2 / 2, -d / 2],
          [-w2 / 2, d / 2], [w2 / 2, d / 2],
        ];
        corners.forEach(([cx, cy]) => {
          ctx.fillStyle = '#fff';
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 2;
          ctx.fillRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
          ctx.strokeRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
        });
      }

      // Label
      ctx.fillStyle = isSelected ? '#fff' : '#ccc';
      ctx.font = `${Math.min(11, 11 * zoom)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Draw icon
      ctx.font = `${Math.min(20, 20 * zoom)}px sans-serif`;
      ctx.fillText(item.icon || '📦', 0, 0);

      ctx.restore();
    });

    // Draw wall preview while drawing
    if (drawStart && drawEnd && activeTool === 'wall') {
      const p1 = worldToScreen(drawStart.x, drawStart.y);
      const p2 = worldToScreen(drawEnd.x, drawEnd.y);
      const thickness = wallSettings.thickness * scale;
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      const dx = Math.sin(angle) * thickness / 2;
      const dy = -Math.cos(angle) * thickness / 2;

      ctx.fillStyle = '#3b82f644';
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1;
      ctx.setLineDash([8, 4]);

      ctx.beginPath();
      ctx.moveTo(p1.x - dx, p1.y - dy);
      ctx.lineTo(p2.x - dx, p2.y - dy);
      ctx.lineTo(p2.x + dx, p2.y + dy);
      ctx.lineTo(p1.x + dx, p1.y + dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Length preview
      const length = Math.sqrt((drawEnd.x - drawStart.x) ** 2 + (drawEnd.y - drawStart.y) ** 2);
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${length.toFixed(2)}m`, midX, midY - 14);

      // Snap indicator
      if (drawEnd.snapped) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Draw room preview
    if (roomDrawStart && roomDrawEnd && activeTool === 'room') {
      const p1 = worldToScreen(roomDrawStart.x, roomDrawStart.y);
      const p2 = worldToScreen(roomDrawEnd.x, roomDrawEnd.y);

      ctx.fillStyle = '#3b82f611';
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1;
      ctx.setLineDash([8, 4]);
      ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
      ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
      ctx.setLineDash([]);

      // Dimensions
      const w2 = Math.abs(roomDrawEnd.x - roomDrawStart.x).toFixed(2);
      const h2 = Math.abs(roomDrawEnd.y - roomDrawStart.y).toFixed(2);
      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${w2}m × ${h2}m`, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
    }

  }, [walls, furniture, selectedItem, activeTool, pan, scale, zoom,
      drawStart, drawEnd, roomDrawStart, roomDrawEnd,
      floorSettings, wallSettings, floorColor, worldToScreen,
      isColliding, dragItem]);

  // Resize canvas to container
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      draw();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [draw]);

  // Redraw on state change
  useEffect(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(draw);
  }, [draw]);

  // Hit test furniture
  const hitTestFurniture = useCallback((worldX, worldY) => {
    // Test in reverse order (top items first)
    for (let i = furniture.length - 1; i >= 0; i--) {
      const item = furniture[i];
      const rot = (item.rotation || 0) * Math.PI / 180;
      const dx = worldX - item.x;
      const dy = worldY - item.y;

      // Rotate point into item's local space
      const localX = dx * Math.cos(-rot) - dy * Math.sin(-rot);
      const localY = dx * Math.sin(-rot) + dy * Math.cos(-rot);

      if (Math.abs(localX) <= item.width / 2 && Math.abs(localY) <= item.depth / 2) {
        return item;
      }
    }
    return null;
  }, [furniture]);

  // Hit test walls
  const hitTestWall = useCallback((worldX, worldY) => {
    for (const wall of walls) {
      const thickness = (wall.thickness || 0.15) + 0.1; // extra margin
      const dx = wall.x2 - wall.x1;
      const dy = wall.y2 - wall.y1;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 0.01) continue;

      const t = Math.max(0, Math.min(1,
        ((worldX - wall.x1) * dx + (worldY - wall.y1) * dy) / (len * len)
      ));
      const projX = wall.x1 + t * dx;
      const projY = wall.y1 + t * dy;
      const dist = Math.sqrt((worldX - projX) ** 2 + (worldY - projY) ** 2);

      if (dist < thickness) return wall;
    }
    return null;
  }, [walls]);

  // Mouse handlers
  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const world = screenToWorld(sx, sy);

    setContextMenu(null);

    // Middle mouse button or space+click for panning
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (e.button === 2) {
      // Right-click context menu
      e.preventDefault();
      const hitFurn = hitTestFurniture(world.x, world.y);
      const hitWall = hitTestWall(world.x, world.y);
      if (hitFurn || hitWall) {
        setSelectedItem(hitFurn || hitWall);
        setContextMenu({ x: e.clientX, y: e.clientY, item: hitFurn || hitWall });
      }
      return;
    }

    if (activeTool === 'select') {
      const hitFurn = hitTestFurniture(world.x, world.y);
      const hitWall = hitTestWall(world.x, world.y);

      if (hitFurn) {
        setSelectedItem(hitFurn);
        setDragItem(hitFurn);
        setDragOffset({ x: world.x - hitFurn.x, y: world.y - hitFurn.y });
        setLastValidPos({ x: hitFurn.x, y: hitFurn.y });
        setIsColliding(false);
      } else if (hitWall) {
        setSelectedItem(hitWall);
      } else {
        setSelectedItem(null);
        // Start panning
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
    } else if (activeTool === 'wall') {
      const snapped = snapToWalls(world.x, world.y);
      if (!drawStart) {
        setDrawStart(snapped);
      }
    } else if (activeTool === 'room') {
      const snapped = { x: snapToGrid(world.x), y: snapToGrid(world.y) };
      if (!roomDrawStart) {
        setRoomDrawStart(snapped);
      }
    }
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const world = screenToWorld(sx, sy);

    onMouseMove({ x: world.x.toFixed(2), y: world.y.toFixed(2) });

    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
      return;
    }

    if (dragItem) {
      const snappedX = snapToGrid(world.x - dragOffset.x);
      const snappedY = snapToGrid(world.y - dragOffset.y);
      const currentItem = furniture.find(f => f.id === dragItem.id);
      const testItem = { ...(currentItem || dragItem), x: snappedX, y: snappedY };
      const collides = checkFurnitureCollision(testItem, furniture, walls);
      setIsColliding(collides);
      if (!collides) {
        setLastValidPos({ x: snappedX, y: snappedY });
      }
      updateFurniture(dragItem.id, { x: snappedX, y: snappedY });
      return;
    }

    if (activeTool === 'wall' && drawStart) {
      const snapped = snapToWalls(world.x, world.y);

      // Constrain to horizontal/vertical if shift is held
      if (e.shiftKey) {
        const dx = Math.abs(snapped.x - drawStart.x);
        const dy = Math.abs(snapped.y - drawStart.y);
        if (dx > dy) {
          snapped.y = drawStart.y;
        } else {
          snapped.x = drawStart.x;
        }
      }

      setDrawEnd(snapped);
    }

    if (activeTool === 'room' && roomDrawStart) {
      setRoomDrawEnd({ x: snapToGrid(world.x), y: snapToGrid(world.y) });
    }
  };

  const handleMouseUp = (e) => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (dragItem) {
      if (isColliding && lastValidPos) {
        updateFurniture(dragItem.id, { x: lastValidPos.x, y: lastValidPos.y });
      }
      setDragItem(null);
      setIsColliding(false);
      setLastValidPos(null);
      return;
    }

    if (activeTool === 'wall' && drawStart && drawEnd) {
      const length = Math.sqrt((drawEnd.x - drawStart.x) ** 2 + (drawEnd.y - drawStart.y) ** 2);
      if (length > 0.1) {
        addWall({
          x1: drawStart.x,
          y1: drawStart.y,
          x2: drawEnd.x,
          y2: drawEnd.y,
        });
        // Continue drawing from the end point
        setDrawStart({ x: drawEnd.x, y: drawEnd.y });
        setDrawEnd(null);
      }
      return;
    }

    if (activeTool === 'room' && roomDrawStart && roomDrawEnd) {
      const x1 = Math.min(roomDrawStart.x, roomDrawEnd.x);
      const y1 = Math.min(roomDrawStart.y, roomDrawEnd.y);
      const x2 = Math.max(roomDrawStart.x, roomDrawEnd.x);
      const y2 = Math.max(roomDrawStart.y, roomDrawEnd.y);

      if (Math.abs(x2 - x1) > 0.2 && Math.abs(y2 - y1) > 0.2) {
        // Create 4 walls forming a room
        addWall({ x1, y1, x2, y2: y1 }); // top
        addWall({ x1: x2, y1, x2, y2 }); // right
        addWall({ x1: x2, y1: y2, x2: x1, y2 }); // bottom
        addWall({ x1, y1: y2, x2: x1, y2: y1 }); // left
      }
      setRoomDrawStart(null);
      setRoomDrawEnd(null);
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.2, Math.min(5, zoom * zoomFactor));

    // Zoom towards mouse position
    const scaleFactor = newZoom / zoom;
    setPan({
      x: mouseX - (mouseX - pan.x) * scaleFactor,
      y: mouseY - (mouseY - pan.y) * scaleFactor,
    });
    setZoom(newZoom);
  };

  const handleDoubleClick = (e) => {
    if (activeTool === 'wall') {
      // End wall chain
      setDrawStart(null);
      setDrawEnd(null);
    }
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
  };

  // Drop handler for furniture drag from panel
  const handleDrop = (e) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      const rect = canvasRef.current.getBoundingClientRect();
      const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      addFurniture(data, snapToGrid(world.x), snapToGrid(world.y));
    } catch (err) {
      // ignore bad data
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <canvas
        ref={canvasRef}
        className="canvas-2d"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        style={{
          cursor: activeTool === 'wall' || activeTool === 'room' ? 'crosshair'
                : activeTool === 'select' && dragItem ? 'grabbing'
                : activeTool === 'select' ? 'default'
                : 'crosshair'
        }}
      />

      {/* Grid Info */}
      <div className="grid-info">
        Grid: {GRID_SIZE}m | Zoom: {(zoom * 100).toFixed(0)}%
        {activeTool === 'wall' && ' | Click to draw walls, double-click to stop'}
        {activeTool === 'room' && ' | Click and drag to draw a room'}
        {activeTool === 'select' && ' | Click to select, drag to move'}
      </div>

      {/* Zoom Controls */}
      <div className="zoom-controls">
        <button className="zoom-btn" onClick={() => setZoom(z => Math.min(5, z * 1.2))}>+</button>
        <button className="zoom-btn" onClick={() => setZoom(1)}>⟳</button>
        <button className="zoom-btn" onClick={() => setZoom(z => Math.max(0.2, z / 1.2))}>−</button>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div
            style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 999 }}
            onClick={() => setContextMenu(null)}
          />
          <div className="context-menu" style={{ left: contextMenu.x, top: contextMenu.y }}>
            <button className="context-menu-item" onClick={() => {
              if (selectedItem) {
                updateFurniture(selectedItem.id, { rotation: (selectedItem.rotation || 0) + 90 });
              }
              setContextMenu(null);
            }}>
              <span className="context-menu-item-icon">🔄</span>
              Rotate 90°
            </button>
            <button className="context-menu-item" onClick={() => {
              // Duplicate
              if (selectedItem && selectedItem.id.startsWith('furn-')) {
                const dup = { ...selectedItem };
                addFurniture({
                  id: dup.furnitureId,
                  name: dup.name,
                  width: dup.width,
                  height: dup.height,
                  depth: dup.depth,
                  color: dup.color,
                  icon: dup.icon,
                }, dup.x + 1, dup.y + 1);
              }
              setContextMenu(null);
            }}>
              <span className="context-menu-item-icon">📋</span>
              Duplicate
            </button>
            <div className="context-menu-separator" />
            <button className="context-menu-item" onClick={() => {
              if (selectedItem) {
                if (selectedItem.id.startsWith('wall-')) {
                  setWalls(prev => prev.filter(w => w.id !== selectedItem.id));
                } else {
                  setFurniture(prev => prev.filter(f => f.id !== selectedItem.id));
                }
                setSelectedItem(null);
              }
              setContextMenu(null);
            }}>
              <span className="context-menu-item-icon">🗑️</span>
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Canvas2D;
