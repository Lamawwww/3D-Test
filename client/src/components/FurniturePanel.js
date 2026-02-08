import React, { useState, useEffect } from 'react';

const FURNITURE_CATALOG = [
  // Living Room
  { id: 'sofa', name: 'Sofa', category: 'Living Room', width: 2.2, height: 0.85, depth: 0.9, color: '#8B7355', icon: '🛋️' },
  { id: 'armchair', name: 'Armchair', category: 'Living Room', width: 0.9, height: 0.85, depth: 0.9, color: '#A0522D', icon: '🪑' },
  { id: 'coffee-table', name: 'Coffee Table', category: 'Living Room', width: 1.2, height: 0.45, depth: 0.6, color: '#DEB887', icon: '☕' },
  { id: 'tv-stand', name: 'TV Stand', category: 'Living Room', width: 1.8, height: 0.5, depth: 0.4, color: '#4A4A4A', icon: '📺' },
  { id: 'bookshelf', name: 'Bookshelf', category: 'Living Room', width: 0.8, height: 1.8, depth: 0.35, color: '#8B4513', icon: '📚' },
  { id: 'floor-lamp', name: 'Floor Lamp', category: 'Living Room', width: 0.3, height: 1.6, depth: 0.3, color: '#FFD700', icon: '💡' },

  // Bedroom
  { id: 'bed-single', name: 'Single Bed', category: 'Bedroom', width: 1.0, height: 0.5, depth: 2.0, color: '#F5F5DC', icon: '🛏️' },
  { id: 'bed-double', name: 'Double Bed', category: 'Bedroom', width: 1.6, height: 0.5, depth: 2.0, color: '#E8DCC8', icon: '🛏️' },
  { id: 'bed-king', name: 'King Bed', category: 'Bedroom', width: 2.0, height: 0.5, depth: 2.1, color: '#D4C4A8', icon: '🛏️' },
  { id: 'nightstand', name: 'Nightstand', category: 'Bedroom', width: 0.5, height: 0.55, depth: 0.4, color: '#DEB887', icon: '🗄️' },
  { id: 'wardrobe', name: 'Wardrobe', category: 'Bedroom', width: 1.5, height: 2.2, depth: 0.6, color: '#8B4513', icon: '🚪' },
  { id: 'dresser', name: 'Dresser', category: 'Bedroom', width: 1.2, height: 0.8, depth: 0.5, color: '#CD853F', icon: '🗄️' },

  // Kitchen
  { id: 'dining-table', name: 'Dining Table', category: 'Kitchen', width: 1.6, height: 0.75, depth: 0.9, color: '#DEB887', icon: '🍽️' },
  { id: 'dining-chair', name: 'Dining Chair', category: 'Kitchen', width: 0.45, height: 0.9, depth: 0.45, color: '#8B7355', icon: '🪑' },
  { id: 'kitchen-counter', name: 'Kitchen Counter', category: 'Kitchen', width: 2.0, height: 0.9, depth: 0.6, color: '#808080', icon: '🔪' },
  { id: 'refrigerator', name: 'Refrigerator', category: 'Kitchen', width: 0.7, height: 1.8, depth: 0.7, color: '#C0C0C0', icon: '🧊' },
  { id: 'stove', name: 'Stove', category: 'Kitchen', width: 0.6, height: 0.9, depth: 0.6, color: '#2F4F4F', icon: '🔥' },
  { id: 'sink', name: 'Kitchen Sink', category: 'Kitchen', width: 0.6, height: 0.9, depth: 0.5, color: '#B0C4DE', icon: '🚰' },

  // Bathroom
  { id: 'bathtub', name: 'Bathtub', category: 'Bathroom', width: 0.75, height: 0.6, depth: 1.7, color: '#F0F0F0', icon: '🛁' },
  { id: 'toilet', name: 'Toilet', category: 'Bathroom', width: 0.4, height: 0.45, depth: 0.65, color: '#FAFAFA', icon: '🚽' },
  { id: 'bathroom-sink', name: 'Basin', category: 'Bathroom', width: 0.5, height: 0.85, depth: 0.45, color: '#F0F0F0', icon: '🚿' },
  { id: 'shower', name: 'Shower', category: 'Bathroom', width: 0.9, height: 2.1, depth: 0.9, color: '#E0E0E0', icon: '🚿' },

  // Office
  { id: 'office-desk', name: 'Office Desk', category: 'Office', width: 1.4, height: 0.75, depth: 0.7, color: '#8B7355', icon: '🖥️' },
  { id: 'office-chair', name: 'Office Chair', category: 'Office', width: 0.6, height: 1.1, depth: 0.6, color: '#2F2F2F', icon: '💺' },
  { id: 'filing-cabinet', name: 'Filing Cabinet', category: 'Office', width: 0.4, height: 1.0, depth: 0.5, color: '#808080', icon: '🗃️' },
];

const CATEGORIES = ['All', 'Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office'];

function FurniturePanel({ visible, onAddFurniture, activeTool, setActiveTool }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [dragItem, setDragItem] = useState(null);

  const filteredFurniture = FURNITURE_CATALOG.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleDragStart = (e, item) => {
    setDragItem(item);
    e.dataTransfer.setData('application/json', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleClick = (item) => {
    // Place furniture at center of canvas
    onAddFurniture(item, 5, 5);
  };

  if (!visible) return null;

  return (
    <div className={`sidebar-left ${visible ? '' : 'collapsed'}`}>
      <div className="sidebar-header">
        <div className="sidebar-title">Furniture & Objects</div>
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search furniture..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="category-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="furniture-list">
        {filteredFurniture.map(item => (
          <div
            key={item.id}
            className="furniture-item"
            draggable
            onDragStart={e => handleDragStart(e, item)}
            onClick={() => handleClick(item)}
            title={`Click or drag to place ${item.name}`}
          >
            <div className="furniture-item-icon">{item.icon}</div>
            <div className="furniture-item-info">
              <div className="furniture-item-name">{item.name}</div>
              <div className="furniture-item-dims">
                {item.width}m × {item.depth}m × {item.height}m
              </div>
            </div>
          </div>
        ))}
        {filteredFurniture.length === 0 && (
          <div style={{ padding: '20px', textAlign: 'center', color: '#5a5d6e', fontSize: '13px' }}>
            No furniture found
          </div>
        )}
      </div>
    </div>
  );
}

export default FurniturePanel;
