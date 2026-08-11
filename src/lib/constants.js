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
export const PROJECT_MAX_ZOOM = 14;

export const getThematic = (id) => THEMATIC_AREAS.find(t => t.id === id) || THEMATIC_AREAS[0];
export const getStatus = (id) => STATUS_OPTIONS.find(s => s.id === id) || STATUS_OPTIONS[0];
export const getStage = (id) => PIPELINE_STAGES.find(s => s.id === id) || PIPELINE_STAGES[0];
export const getDistrict = (id) => DISTRICTS.find(d => d.id === id);

export const MAP_LAYERS = [
  { id: 'emerald', name: 'Emerald Terrain', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', attribution: 'OpenTopoMap', maxZoom: 17 },
  { id: 'satellite', name: 'Satellite Hybrid', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: 'Esri', maxZoom: 18 },
  { id: 'dark', name: 'Dark GIS Topo', url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', attribution: 'CARTO', maxZoom: 19 },
];

export const ZONE_ENABLED_THEMATIC_AREAS = ['climate'];
export const isZoneDrawingEnabled = (thematicArea) => ZONE_ENABLED_THEMATIC_AREAS.includes(thematicArea);

// Map markers SVG icon generator per thematic area
export const THEMATIC_SVGS = {
  agriculture: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c0-4.4 3.6-8 8-8v-2c-5.5 0-10 4.5-10 10Z"/><path d="M14 20c0-4.4-3.6-8-8-8v-2c5.5 0 10 4.5 10 10Z"/><path d="M12 20v-8"/></svg>`,
  civil_society: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  climate: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.1 2 9 0 4.9-4 9-9 9Z"/><path d="M11 20v-5"/></svg>`,
  ecd: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
  education: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  health: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 9v6M9 12h6"/></svg>`,
  enterprise: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
};

export const BRIDGE_SVG = `<svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-4a4 4 0 0 1 4-4 4 4 0 0 1 4 4v4M11 18v-4a4 4 0 0 1 4-4 4 4 0 0 1 4 4v4M2 18h20M7 10v8M17 10v8"/></svg>`;

export function calculatePolygonAreaSqm(coords) {
  if (!coords || coords.length < 3) return 0;
  const RAD = Math.PI / 180;
  const R = 6378137; // WGS84 Earth radius in meters
  let area = 0;
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    const lat1 = coords[i][0] * RAD;
    const lng1 = coords[i][1] * RAD;
    const lat2 = coords[j][0] * RAD;
    const lng2 = coords[j][1] * RAD;
    area += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
  }
  area = Math.abs((area * R * R) / 2);
  return Math.round(area * 100) / 100;
}

export function formatArea(sqm) {
  if (!sqm || sqm <= 0) return '0 m²';
  const m2Str = Math.round(sqm).toLocaleString() + ' m²';
  if (sqm >= 10000) {
    const sqkm = (sqm / 1000000).toFixed(2);
    return `${m2Str} (${sqkm} km²)`;
  }
  return m2Str;
}