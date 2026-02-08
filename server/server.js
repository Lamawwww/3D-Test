const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// In-memory storage for projects
const projects = new Map();

// Default furniture catalog
const furnitureCatalog = [
  // Living Room
  { id: 'sofa', name: 'Sofa', category: 'Living Room', width: 2.2, height: 0.85, depth: 0.9, color: '#8B7355', icon: '🛋️' },
  { id: 'armchair', name: 'Armchair', category: 'Living Room', width: 0.9, height: 0.85, depth: 0.9, color: '#A0522D', icon: '🪑' },
  { id: 'coffee-table', name: 'Coffee Table', category: 'Living Room', width: 1.2, height: 0.45, depth: 0.6, color: '#DEB887', icon: '☕' },
  { id: 'tv-stand', name: 'TV Stand', category: 'Living Room', width: 1.8, height: 0.5, depth: 0.4, color: '#4A4A4A', icon: '📺' },
  { id: 'bookshelf', name: 'Bookshelf', category: 'Living Room', width: 0.8, height: 1.8, depth: 0.35, color: '#8B4513', icon: '📚' },
  { id: 'floor-lamp', name: 'Floor Lamp', category: 'Living Room', width: 0.3, height: 1.6, depth: 0.3, color: '#FFD700', icon: '💡' },

  // Bedroom
  { id: 'bed-single', name: 'Single Bed', category: 'Bedroom', width: 1.0, height: 0.5, depth: 2.0, color: '#F5F5DC', icon: '🛏️' },
  { id: 'bed-double', name: 'Double Bed', category: 'Bedroom', width: 1.6, height: 0.5, depth: 2.0, color: '#F5F5DC', icon: '🛏️' },
  { id: 'bed-king', name: 'King Bed', category: 'Bedroom', width: 2.0, height: 0.5, depth: 2.1, color: '#F5F5DC', icon: '🛏️' },
  { id: 'nightstand', name: 'Nightstand', category: 'Bedroom', width: 0.5, height: 0.55, depth: 0.4, color: '#DEB887', icon: '🗄️' },
  { id: 'wardrobe', name: 'Wardrobe', category: 'Bedroom', width: 1.5, height: 2.2, depth: 0.6, color: '#8B4513', icon: '🚪' },
  { id: 'dresser', name: 'Dresser', category: 'Bedroom', width: 1.2, height: 0.8, depth: 0.5, color: '#CD853F', icon: '🗄️' },

  // Kitchen
  { id: 'dining-table', name: 'Dining Table', category: 'Kitchen', width: 1.6, height: 0.75, depth: 0.9, color: '#DEB887', icon: '🍽️' },
  { id: 'dining-chair', name: 'Dining Chair', category: 'Kitchen', width: 0.45, height: 0.9, depth: 0.45, color: '#8B7355', icon: '🪑' },
  { id: 'kitchen-counter', name: 'Kitchen Counter', category: 'Kitchen', width: 2.0, height: 0.9, depth: 0.6, color: '#808080', icon: '🔪' },
  { id: 'refrigerator', name: 'Refrigerator', category: 'Kitchen', width: 0.7, height: 1.8, depth: 0.7, color: '#C0C0C0', icon: '🧊' },
  { id: 'stove', name: 'Stove', category: 'Kitchen', width: 0.6, height: 0.9, depth: 0.6, color: '#2F4F4F', icon: '🔥' },
  { id: 'sink', name: 'Sink', category: 'Kitchen', width: 0.6, height: 0.9, depth: 0.5, color: '#B0C4DE', icon: '🚰' },

  // Bathroom
  { id: 'bathtub', name: 'Bathtub', category: 'Bathroom', width: 0.75, height: 0.6, depth: 1.7, color: '#F0F0F0', icon: '🛁' },
  { id: 'toilet', name: 'Toilet', category: 'Bathroom', width: 0.4, height: 0.45, depth: 0.65, color: '#FAFAFA', icon: '🚽' },
  { id: 'bathroom-sink', name: 'Bathroom Sink', category: 'Bathroom', width: 0.5, height: 0.85, depth: 0.45, color: '#F0F0F0', icon: '🚿' },
  { id: 'shower', name: 'Shower', category: 'Bathroom', width: 0.9, height: 2.1, depth: 0.9, color: '#E0E0E0', icon: '🚿' },

  // Office
  { id: 'office-desk', name: 'Office Desk', category: 'Office', width: 1.4, height: 0.75, depth: 0.7, color: '#8B7355', icon: '🖥️' },
  { id: 'office-chair', name: 'Office Chair', category: 'Office', width: 0.6, height: 1.1, depth: 0.6, color: '#2F2F2F', icon: '💺' },
  { id: 'filing-cabinet', name: 'Filing Cabinet', category: 'Office', width: 0.4, height: 1.0, depth: 0.5, color: '#808080', icon: '🗃️' },
];

// Get furniture catalog
app.get('/api/furniture', (req, res) => {
  const { category } = req.query;
  if (category) {
    res.json(furnitureCatalog.filter(f => f.category === category));
  } else {
    res.json(furnitureCatalog);
  }
});

// Get furniture categories
app.get('/api/furniture/categories', (req, res) => {
  const categories = [...new Set(furnitureCatalog.map(f => f.category))];
  res.json(categories);
});

// Save project
app.post('/api/projects', (req, res) => {
  const id = uuidv4();
  const project = {
    id,
    name: req.body.name || 'Untitled Project',
    walls: req.body.walls || [],
    rooms: req.body.rooms || [],
    furniture: req.body.furniture || [],
    floorSettings: req.body.floorSettings || { width: 20, height: 20 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  projects.set(id, project);
  res.status(201).json(project);
});

// Get all projects
app.get('/api/projects', (req, res) => {
  res.json([...projects.values()]);
});

// Get project by ID
app.get('/api/projects/:id', (req, res) => {
  const project = projects.get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

// Update project
app.put('/api/projects/:id', (req, res) => {
  const project = projects.get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const updated = {
    ...project,
    ...req.body,
    id: project.id,
    updatedAt: new Date().toISOString(),
  };
  projects.set(project.id, updated);
  res.json(updated);
});

// Delete project
app.delete('/api/projects/:id', (req, res) => {
  if (!projects.has(req.params.id)) return res.status(404).json({ error: 'Project not found' });
  projects.delete(req.params.id);
  res.status(204).end();
});

// Room templates
app.get('/api/templates', (req, res) => {
  const templates = [
    {
      id: 'studio',
      name: 'Studio Apartment',
      walls: [
        { x1: 0, y1: 0, x2: 8, y2: 0 },
        { x1: 8, y1: 0, x2: 8, y2: 6 },
        { x1: 8, y1: 6, x2: 0, y2: 6 },
        { x1: 0, y1: 6, x2: 0, y2: 0 },
      ],
    },
    {
      id: 'one-bedroom',
      name: '1 Bedroom Apartment',
      walls: [
        { x1: 0, y1: 0, x2: 10, y2: 0 },
        { x1: 10, y1: 0, x2: 10, y2: 8 },
        { x1: 10, y1: 8, x2: 0, y2: 8 },
        { x1: 0, y1: 8, x2: 0, y2: 0 },
        { x1: 5, y1: 0, x2: 5, y2: 5 },
        { x1: 5, y1: 5, x2: 10, y2: 5 },
      ],
    },
    {
      id: 'two-bedroom',
      name: '2 Bedroom Apartment',
      walls: [
        { x1: 0, y1: 0, x2: 14, y2: 0 },
        { x1: 14, y1: 0, x2: 14, y2: 10 },
        { x1: 14, y1: 10, x2: 0, y2: 10 },
        { x1: 0, y1: 10, x2: 0, y2: 0 },
        { x1: 5, y1: 0, x2: 5, y2: 6 },
        { x1: 5, y1: 6, x2: 10, y2: 6 },
        { x1: 10, y1: 0, x2: 10, y2: 6 },
      ],
    },
    {
      id: 'l-shaped',
      name: 'L-Shaped Room',
      walls: [
        { x1: 0, y1: 0, x2: 10, y2: 0 },
        { x1: 10, y1: 0, x2: 10, y2: 5 },
        { x1: 10, y1: 5, x2: 6, y2: 5 },
        { x1: 6, y1: 5, x2: 6, y2: 8 },
        { x1: 6, y1: 8, x2: 0, y2: 8 },
        { x1: 0, y1: 8, x2: 0, y2: 0 },
      ],
    },
  ];
  res.json(templates);
});

app.listen(PORT, () => {
  console.log(`🏠 Floor Planner API running on http://localhost:${PORT}`);
});
