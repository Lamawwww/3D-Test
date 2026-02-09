import React, { useState, useMemo } from 'react';
import './FurniturePanel.css';

const FURNITURE_CATALOG = [
  // Living Room
  { id: 'sofa', name: 'Sofa', category: 'Seating Furniture', width: 2.2, height: 0.85, depth: 0.9, image: 'https://static.vecteezy.com/system/resources/previews/045/493/424/non_2x/white-couch-on-a-transparent-background-free-png.png', icon: 'Sofa' },

  { id: 'armchair', name: 'Armchair', category: 'Seating Furniture', width: 0.9, height: 0.85, depth: 0.9, image: 'https://png.pngtree.com/png-vector/20230915/ourmid/pngtree-modern-white-chair-object-png-image_10076590.png', icon: 'Armchair' },

  { id: 'table', name: 'Table', category: 'Tables', width: 1.2, height: 0.45, depth: 0.6, image: 'https://www.areeka.ae/wp-content/uploads/Hairpin-Grand-White-Coffee-Table-Black-Legs-247x240.png', icon: 'Table' },

  { id: 'floor-lamp', name: 'Floor Lamp', category: 'Miscellaneous', width: 0.3, height: 1.6, depth: 0.3, image: 'https://onceatreefurniture.com/cdn/shop/products/237-BEAUMONT-FLOOR-IRON.png?v=1749592446&width=3810', icon: 'Lamp' },  

  { id: 'chair', name: 'Chair', category: 'Seating Furniture', width: 0.45, height: 0.9, depth: 0.45, image: 'https://chairforce.com.au/wp-content/uploads/2025/06/durochair_white_angled_chairforce.webp', icon: 'Chair' },  

  { id: 'office-desk', name: 'Office Desk', category: 'Tables', width: 1.4, height: 0.75, depth: 0.7, image: 'https://png.pngtree.com/png-vector/20250219/ourmid/pngtree-a-modern-office-setup-featuring-white-desk-with-accessories-png-image_15526472.png', icon: 'Desk' },

  { id: 'office-chair', name: 'Office Chair', category: 'Seating Furniture', width: 0.6, height: 1.1, depth: 0.6, image: 'https://static.vecteezy.com/system/resources/previews/048/218/068/non_2x/office-chair-with-white-leather-upholstered-on-transparent-background-free-png.png', icon: 'Office Chair' },

  { id: 'filing-cabinet', name: 'Filing Cabinet', category: 'Storage Units', width: 0.4, height: 1.0, depth: 0.5, image: 'https://steelfurniturewarehouse.co.za/cdn/shop/files/c58fe3b8f8297c0c2ec5219429f6b2ed.png?v=1749220245&width=1946', icon: 'Filing Cabinet' },


  // { id: 'tv-stand', name: 'TV Stand', category: 'Living Room', width: 1.8, height: 0.5, depth: 0.4, image: 'http://googleusercontent.com/image_collection/image_retrieval/3790347213923644460_0' },

  // { id: 'bookshelf', name: 'Bookshelf', category: 'Living Room', width: 0.8, height: 1.8, depth: 0.35, image: 'http://googleusercontent.com/image_collection/image_retrieval/12047751149294021741_0' },
  

  // // Bedroom
  // { id: 'bed-single', name: 'Single Bed', category: 'Bedroom', width: 1.0, height: 0.5, depth: 2.0, image: 'http://googleusercontent.com/image_collection/image_retrieval/7194880460394532306_0' },
  // { id: 'bed-double', name: 'Double Bed', category: 'Bedroom', width: 1.6, height: 0.5, depth: 2.0, image: 'http://googleusercontent.com/image_collection/image_retrieval/14486454648022181460_0' },
  // { id: 'bed-king', name: 'King Bed', category: 'Bedroom', width: 2.0, height: 0.5, depth: 2.1, image: 'http://googleusercontent.com/image_collection/image_retrieval/13208865499396959330_0' },
  // { id: 'nightstand', name: 'Nightstand', category: 'Bedroom', width: 0.5, height: 0.55, depth: 0.4, image: 'http://googleusercontent.com/image_collection/image_retrieval/8752539201508296930_0' },
  // { id: 'wardrobe', name: 'Wardrobe', category: 'Bedroom', width: 1.5, height: 2.2, depth: 0.6, image: 'http://googleusercontent.com/image_collection/image_retrieval/5690220757667166629_0' },
  // { id: 'dresser', name: 'Dresser', category: 'Bedroom', width: 1.2, height: 0.8, depth: 0.5, image: 'http://googleusercontent.com/image_collection/image_retrieval/16754764375552022711_0' },

  // Kitchen
  // { id: 'dining-table', name: 'Dining Table', category: 'Kitchen', width: 1.6, height: 0.75, depth: 0.9, image: 'http://googleusercontent.com/image_collection/image_retrieval/14088802392541362708_0' },
  

  // { id: 'kitchen-counter', name: 'Kitchen Counter', category: 'Kitchen', width: 2.0, height: 0.9, depth: 0.6, image: 'http://googleusercontent.com/image_collection/image_retrieval/2587672808540111404_0' },
  // { id: 'refrigerator', name: 'Refrigerator', category: 'Kitchen', width: 0.7, height: 1.8, depth: 0.7, image: 'http://googleusercontent.com/image_collection/image_retrieval/16475280827209200344_0' },
  // { id: 'stove', name: 'Stove', category: 'Kitchen', width: 0.6, height: 0.9, depth: 0.6, image: 'http://googleusercontent.com/image_collection/image_retrieval/17035788001552701491_0' },
  // { id: 'sink', name: 'Kitchen Sink', category: 'Kitchen', width: 0.6, height: 0.9, depth: 0.5, image: 'http://googleusercontent.com/image_collection/image_retrieval/3790347213923644598_0' },

  // // Bathroom
  // { id: 'bathtub', name: 'Bathtub', category: 'Bathroom', width: 0.75, height: 0.6, depth: 1.7, image: 'http://googleusercontent.com/image_collection/image_retrieval/12047751149294021349_0' },
  // { id: 'toilet', name: 'Toilet', category: 'Bathroom', width: 0.4, height: 0.45, depth: 0.65, image: 'http://googleusercontent.com/image_collection/image_retrieval/12273730525728739718_0' },
  // { id: 'bathroom-sink', name: 'Basin', category: 'Bathroom', width: 0.5, height: 0.85, depth: 0.45, image: 'http://googleusercontent.com/image_collection/image_retrieval/16226406396679899669_0' },
  // { id: 'shower', name: 'Shower', category: 'Bathroom', width: 0.9, height: 2.1, depth: 0.9, image: 'http://googleusercontent.com/image_collection/image_retrieval/17876679900609012913_0' },

  // Office

  
  // Structure (No images found, using fallback icons in render logic if needed)
  { id: 'wall-std', name: 'Wall', category: 'Structure', width: 1.0, height: 2.5, depth: 0.1, icon: '🧱' },
  // { id: 'window-std', name: 'Window', category: 'Structure', width: 1.0, height: 1.2, depth: 0.1, icon: '🪟' },
];

function FurniturePanel({ visible, onAddFurniture }) {
  const [activeNav, setActiveNav] = useState('Build'); // 'Build' | 'Decorate' | 'Objects'

  const groupedFurniture = useMemo(() => {
    const groups = {};
    FURNITURE_CATALOG.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, []);

  const handleDragStart = (e, item) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  if (!visible) return null;

  return (
    <div className="ui-container">
      {/* Far Left Navigation Rail */}
      <div className="nav-rail">
        <div 
          className={`nav-item ${activeNav === 'Build' ? 'active' : ''}`}
          onClick={() => setActiveNav('Build')}
        >
          <div className="nav-icon-box orange"></div>
          <span>Build</span>
        </div>
        
        <div 
          className={`nav-item ${activeNav === 'Decorate' ? 'active' : ''}`}
          onClick={() => setActiveNav('Decorate')}
        >
          <div className="nav-icon-box"></div>
          <span>Decorate</span>
        </div>

        <div 
          className={`nav-item ${activeNav === 'Objects' ? 'active' : ''}`}
          onClick={() => setActiveNav('Objects')}
        >
          <div className="nav-icon-box"></div>
          <span>Objects</span>
        </div>
      </div>

      {/* Main Content Panel */}
      <div className="panel-content">
        <div className="panel-header">
        </div>

        <div className="scrollable-list">
          {Object.keys(groupedFurniture).map(category => (
            <div key={category} className="category-section">
              <h3 className="category-title">{category}</h3>
              <div className="items-grid">
                {groupedFurniture[category].map(item => (
                  <div
                    key={item.id}
                    className="grid-card"
                    draggable
                    onDragStart={e => handleDragStart(e, item)}
                    onClick={() => onAddFurniture(item, 5, 5)}
                    title={`Add ${item.name}`}
                  >
                    <div className="card-preview">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="furniture-img" />
                      ) : (
                        <span className="emoji-preview">{item.icon}</span>
                      )}
                    </div>
                    <div className="card-label">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FurniturePanel;