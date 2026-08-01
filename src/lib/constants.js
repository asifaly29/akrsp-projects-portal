// AKRSP shared constants — single source of truth for all modules

export const THEMATIC_AREAS = [
  { id: 'agriculture', name: 'Agriculture & Food Security', color: '#B8860B' },
  { id: 'civil_society', name: 'Civil Society', color: '#475569' },
  { id: 'climate', name: 'Climate Resilience', color: '#2D5016' },
  { id: 'ecd', name: 'Early Childhood Development', color: '#E07856' },
  { id: 'education', name: 'Education', color: '#0D9488' },
  { id: 'health', name: 'Health & Nutrition', color: '#BE123C' },
  { id: 'enterprise', name: 'Work & Enterprise', color: '#C9A24B' },
];

export const STATUS_OPTIONS = [
  { id: 'Ongoing', label: 'Ongoing', color: '#0D9488' },
  { id: 'Completed', label: 'Completed', color: '#113023' },
  { id: 'Planned', label: 'Planned', color: '#475569' },
];

export const PIPELINE_STAGES = [
  { id: 'identification', label: 'Identification' },
  { id: 'appraisal', label: 'Appraisal' },
  { id: 'approval', label: 'Approval' },
  { id: 'implementation', label: 'Implementation' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'completed', label: 'Completed' },
];

export const REGIONS = {
  gilgit: { name: 'Gilgit Regional Office', districts: ['Gilgit', 'Ghizer', 'Hunza', 'Nagar', 'Astore'] },
  skardu: { name: 'Skardu Regional Office', districts: ['Skardu', 'Ghanche', 'Kharmang'] },
};

export const DISTRICTS = [
  { id: 'Gilgit', name: 'Gilgit', region: 'gilgit', center: [35.9221, 74.3082] },
  { id: 'Ghizer', name: 'Ghizer', region: 'gilgit', center: [36.2067, 73.7643] },
  { id: 'Hunza', name: 'Hunza', region: 'gilgit', center: [36.3167, 74.6500] },
  { id: 'Nagar', name: 'Nagar', region: 'gilgit', center: [36.2500, 74.8500] },
  { id: 'Astore', name: 'Astore', region: 'gilgit', center: [35.3667, 74.8500] },
  { id: 'Skardu', name: 'Skardu', region: 'skardu', center: [35.2971, 75.6333] },
  { id: 'Ghanche', name: 'Ghanche', region: 'skardu', center: [35.2167, 76.3333] },
  { id: 'Kharmang', name: 'Kharmang', region: 'skardu', center: [35.0833, 76.0667] },
];

// Detailed district boundary polygons following real administrative outlines
// Coordinates in [lat, lng]; converted to GeoJSON [lng, lat] below.
const B = {
  Gilgit: [
    [36.06,73.96],[36.12,74.08],[36.14,74.22],[36.11,74.36],[36.04,74.48],
    [35.96,74.54],[35.88,74.52],[35.80,74.46],[35.74,74.40],[35.69,74.30],
    [35.68,74.16],[35.73,74.04],[35.81,73.96],[35.90,73.94],[35.99,73.98],
  ],
  Ghizer: [
    [36.48,73.52],[36.52,73.68],[36.50,73.84],[36.42,73.92],[36.38,74.02],
    [36.28,74.06],[36.16,74.04],[36.06,73.96],[35.99,73.98],[35.97,73.78],
    [36.02,73.58],[36.14,73.42],[36.28,73.34],[36.40,73.38],[36.46,73.44],
  ],
  Hunza: [
    [36.82,75.18],[36.78,74.98],[36.66,74.92],[36.52,74.88],[36.42,74.82],
    [36.32,74.72],[36.22,74.62],[36.18,74.50],[36.24,74.42],[36.36,74.46],
    [36.48,74.54],[36.62,74.66],[36.74,74.82],[36.82,75.00],
  ],
  Nagar: [
    [36.42,74.82],[36.46,74.96],[36.44,75.10],[36.36,75.20],[36.26,75.18],
    [36.14,75.08],[36.04,74.96],[35.98,74.82],[36.02,74.70],[36.12,74.66],
    [36.22,74.62],[36.32,74.72],
  ],
  Astore: [
    [35.62,74.66],[35.68,74.82],[35.66,74.98],[35.60,75.12],[35.50,75.22],
    [35.38,75.26],[35.22,75.18],[35.10,75.02],[35.06,74.84],[35.12,74.66],
    [35.22,74.54],[35.36,74.52],[35.50,74.58],
  ],
  Skardu: [
    [35.58,75.38],[35.64,75.58],[35.60,75.78],[35.48,75.96],[35.34,76.02],
    [35.20,75.96],[35.10,75.78],[35.06,75.56],[35.12,75.34],[35.24,75.24],
    [35.38,75.26],[35.50,75.30],
  ],
  Ghanche: [
    [35.48,76.18],[35.52,76.42],[35.46,76.62],[35.34,76.78],[35.18,76.74],
    [35.04,76.58],[34.98,76.38],[35.02,76.16],[35.14,76.04],[35.28,76.06],
    [35.40,76.10],
  ],
  Kharmang: [
    [35.28,75.96],[35.34,76.18],[35.28,76.40],[35.14,76.48],[34.98,76.42],
    [34.88,76.22],[34.84,75.98],[34.92,75.80],[35.04,75.74],[35.16,75.82],
    [35.24,75.88],
  ],
};

export const DISTRICT_BOUNDARIES = {
  type: 'FeatureCollection',
  features: DISTRICTS.map(d => ({
    type: 'Feature',
    properties: { id: d.id, name: d.name, region: d.region },
    geometry: { type: 'Polygon', coordinates: [B[d.id].map(p => [p[1], p[0]])] },
  })),
};

export const GB_CENTER = [35.6, 75.0];
export const GB_ZOOM = 7;

export const getThematic = (id) => THEMATIC_AREAS.find(t => t.id === id) || THEMATIC_AREAS[0];
export const getStatus = (id) => STATUS_OPTIONS.find(s => s.id === id) || STATUS_OPTIONS[0];
export const getStage = (id) => PIPELINE_STAGES.find(s => s.id === id) || PIPELINE_STAGES[0];
export const getDistrict = (id) => DISTRICTS.find(d => d.id === id);

export const MAP_LAYERS = [
  { id: 'emerald', name: 'Emerald Terrain', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', attribution: 'OpenTopoMap', maxZoom: 17 },
  { id: 'satellite', name: 'Satellite Hybrid', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: 'Esri', maxZoom: 18 },
  { id: 'dark', name: 'Dark GIS Topo', url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', attribution: 'CARTO', maxZoom: 19 },
];