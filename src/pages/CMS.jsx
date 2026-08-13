import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { projects, lso_offices } from '@/lib/dataService';
import {
  THEMATIC_AREAS,
  STATUS_OPTIONS,
  DISTRICTS,
  PIPELINE_STAGES,
  MAP_LAYERS,
  isZoneDrawingEnabled,
  calculatePolygonAreaSqm,
  formatArea,
  getThematic,
  THEMATIC_SVGS,
} from '@/lib/constants';
import { MapContainer, TileLayer, Marker, Polygon, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Save, MapPin, X, Plus, CheckCircle2, RotateCcw, Edit2, Trash2 } from 'lucide-react';

const makeThematicPickIcon = (thematicId) => {
  const theme = getThematic(thematicId);
  const iconSvg = THEMATIC_SVGS[theme.id] || THEMATIC_SVGS.agriculture;
  const html = `<div class="akrsp-marker akrsp-marker-selected">
    <span class="akrsp-pulse-ring" style="background:${theme.color}"></span>
    <div class="akrsp-marker-icon" style="background:${theme.color}">${iconSvg}</div>
  </div>`;
  return L.divIcon({ html, className: 'akrsp-divicon', iconSize: [28, 28], iconAnchor: [14, 14] });
};

const makeLsoPickIcon = () => {
  const html = `<div class="akrsp-marker akrsp-marker-selected">
    <span class="akrsp-pulse-ring" style="background:#14532d"></span>
    <div class="akrsp-marker-icon" style="background:#14532d; display:flex; align-items:center; justify-content:center;">
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V10"/><path d="M19 21V10"/><path d="M5 10l7-7 7 7"/><path d="M7 10h10"/><path d="M7 13h10"/><path d="M7 16h10"/></svg>
    </div>
  </div>`;
  return L.divIcon({ html, className: 'akrsp-divicon', iconSize: [28, 28], iconAnchor: [14, 14] });
};

const vertexIcon = L.divIcon({
  html: '<div class="w-4 h-4 bg-emerald-600 border-2 border-white rounded-full shadow-md cursor-grab active:cursor-grabbing hover:scale-125 transition-transform"></div>',
  className: 'akrsp-divicon',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function ClickLayer({ onPick, onDoublePick }) {
  useMapEvents({
    click(e) {
      if (e && e.latlng) onPick(e.latlng);
    },
    dblclick(e) {
      if (e && e.latlng && onDoublePick) onDoublePick(e.latlng);
    },
  });
  return null;
}

function MapCenterController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && !isNaN(center[0]) && !isNaN(center[1]) && center[0] !== 0 && center[1] !== 0) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

function ZoneMapClickListener({ onMapClick, isDrawing }) {
  useMapEvents({
    click(e) {
      if (isDrawing) {
        onMapClick([Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5))]);
      }
    },
  });
  return null;
}

export default function CMS() {
  const { user } = useAppAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = id ? projects.get(id) : null;

  const districtOpts = user.role === 'gm' ? DISTRICTS.filter(d => (user.districts || []).includes(d.id)) : DISTRICTS;

  const [form, setForm] = useState(() => editing ? {
    ...editing,
    is_bridge_project: editing.is_bridge_project || false,
    bridge_lat: editing.bridge_lat ?? editing.latitude ?? 35.9,
    bridge_lng: editing.bridge_lng ?? editing.longitude ?? 74.3,
    zones: editing.zones || [],
  } : {
    title:'', description_short:'', description_long:'', thematic_area: THEMATIC_AREAS[0].id,
    district: districtOpts[0]?.id || '', village:'', status:'Ongoing', year: new Date().getFullYear(),
    budget:0, beneficiaries:0, households:0, coverage:'', focal_person:'', latitude: 35.9, longitude:74.3,
    bridge_lat: 35.9, bridge_lng: 74.3,
    pipeline_stage:'identification', images:[], is_bridge_project: false, zones: [],
  });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [pickerLayer, setPickerLayer] = useState(MAP_LAYERS[0]);
  const [bridgePickerLayer, setBridgePickerLayer] = useState(MAP_LAYERS[0]);
  const [lsoRows, setLsoRows] = useState(() => lso_offices.list({}, user));
  const [lsoForm, setLsoForm] = useState({ id: null, name:'', district: districtOpts[0]?.id || '', village:'', latitude:35.9, longitude:74.3, contact_person:'', contact_number:'' });
  const [lsoError, setLsoError] = useState('');
  const [lsoSaved, setLsoSaved] = useState(false);
  const [lsoEditor, setLsoEditor] = useState(false);

  // Zone drawer state
  const [isDrawingZone, setIsDrawingZone] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState(null);
  const [activeVertices, setActiveVertices] = useState([]);
  const [zoneLabel, setZoneLabel] = useState('');

  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));
  const setLso = (k,v) => setLsoForm(f => ({ ...f, [k]: v }));

  const handleLocationPick = (latlng) => {
    if (!latlng) return;
    set('latitude', Number(latlng.lat.toFixed(5)));
    set('longitude', Number(latlng.lng.toFixed(5)));
  };

  const handleLsoLocationPick = (latlng) => {
    if (!latlng) return;
    setLso('latitude', Number(latlng.lat.toFixed(5)));
    setLso('longitude', Number(latlng.lng.toFixed(5)));
  };

  const selectedLocationIcon = useMemo(() => makeThematicPickIcon(form.thematic_area), [form.thematic_area]);
  const selectedLsoLocationIcon = useMemo(() => makeLsoPickIcon(), []);

  const handleImages = (files) => {
    const imgs = [...files].slice(0,5).map(f => URL.createObjectURL(f));
    set('images', [...(form.images||[]), ...imgs]);
  };

  const startNewZone = () => {
    setIsDrawingZone(true);
    setEditingZoneId(null);
    setActiveVertices([]);
    setZoneLabel(`Zone ${(form.zones?.length || 0) + 1}`);
  };

  const editZone = (zone) => {
    setIsDrawingZone(true);
    setEditingZoneId(zone.id);
    setActiveVertices([...(zone.coordinates || [])]);
    setZoneLabel(zone.label || '');
  };

  const deleteZone = (zoneId) => {
    if (window.confirm('Are you sure you want to delete this zone?')) {
      set('zones', (form.zones || []).filter((z, i) => z.id ? z.id !== zoneId : i !== zoneId));
      if (editingZoneId === zoneId) {
        cancelZoneDrawing();
      }
    }
  };

  const addVertex = (coord) => {
    setActiveVertices(prev => [...prev, coord]);
  };

  const updateVertex = (index, coord) => {
    setActiveVertices(prev => {
      const next = [...prev];
      next[index] = coord;
      return next;
    });
  };

  const undoLastVertex = () => {
    setActiveVertices(prev => prev.slice(0, -1));
  };

  const cancelZoneDrawing = () => {
    setIsDrawingZone(false);
    setEditingZoneId(null);
    setActiveVertices([]);
    setZoneLabel('');
  };

  const finalizeZone = () => {
    if (activeVertices.length < 3) return;
    const areaSqm = calculatePolygonAreaSqm(activeVertices);
    const newZone = {
      id: editingZoneId || ('z_' + Math.random().toString(36).slice(2, 9)),
      label: zoneLabel.trim() || `Zone ${(form.zones?.length || 0) + 1}`,
      coordinates: activeVertices,
      area_sqm: areaSqm,
    };

    const existingZones = form.zones || [];
    let updatedZones = [];
    if (editingZoneId) {
      updatedZones = existingZones.map(z => z.id === editingZoneId ? newZone : z);
    } else {
      updatedZones = [...existingZones, newZone];
    }

    set('zones', updatedZones);
    cancelZoneDrawing();
  };

  const submit = (e) => {
    e.preventDefault();
    setError(''); setSaved(false);
    try {
      if (user.role === 'gm' && !districtOpts.find(d => d.id === form.district)) {
        throw new Error('You can only create projects in your assigned region.');
      }
      if (editing) {
        projects.update(editing.id, form, user);
      } else {
        projects.create(form, user);
      }
      setSaved(true);
      setTimeout(() => navigate('/projects'), 900);
    } catch (err) {
      setError(err.message);
    }
  };

  const saveLso = (e) => {
    e.preventDefault();
    setLsoError(''); setLsoSaved(false);
    try {
      if (!lsoForm.name.trim()) throw new Error('LSO office name is required');
      if (!lsoForm.district) throw new Error('District is required');
      if (user.role === 'gm' && !DISTRICTS.find(d => d.id === lsoForm.district)) throw new Error('District outside scope');
      if (lsoEditor) {
        lso_offices.update(lsoForm.id, lsoForm, user);
      } else {
        lso_offices.create(lsoForm, user);
      }
      const nextRows = lso_offices.list({}, user);
      setLsoRows(nextRows);
      setLsoForm({ id: null, name:'', district: districtOpts[0]?.id || '', village:'', latitude:35.9, longitude:74.3, contact_person:'', contact_number:'' });
      setLsoEditor(false);
      setLsoSaved(true);
    } catch (err) {
      setLsoError(err.message);
    }
  };

  const editLso = (row) => {
    setLsoError('');
    setLsoEditor(true);
    setLsoSaved(false);
    setLsoForm({ ...row });
  };

  const removeLso = (id) => {
    if (window.confirm('Delete this LSO office?')) {
      lso_offices.remove(id);
      setLsoRows(lso_offices.list({}, user));
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-akrsp-deep">{editing ? 'Edit Project' : 'Add New Project'}</h2>
        <p className="text-xs text-muted-foreground">{editing ? editing.site_id : 'CMS · Create a new project record'}</p>
      </div>

      {saved && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
          <CheckCircle2 size={16}/> Project saved successfully.
        </div>
      )}
      {error && <div className="mb-4 bg-destructive/5 border border-destructive/20 text-destructive rounded-lg px-4 py-3 text-sm">{error}</div>}

      <form onSubmit={submit} className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Project Title *</label>
            <input required value={form.title} onChange={e=>set('title',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Short Description</label>
            <input value={form.description_short} onChange={e=>set('description_short',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Long Description</label>
            <textarea rows={3} value={form.description_long} onChange={e=>set('description_long',e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Thematic Area</label>
            <select value={form.thematic_area} onChange={e=>set('thematic_area',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {THEMATIC_AREAS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">District {user.role==='gm' && <span className="text-muted-foreground">(your region only)</span>}</label>
            <select value={form.district} onChange={e=>set('district',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {districtOpts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Village</label>
            <input value={form.village} onChange={e=>set('village',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Status</label>
            <select value={form.status} onChange={e=>set('status',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {STATUS_OPTIONS.map(s => <option key={s.id} value={s.label}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Year</label>
            <input type="number" value={form.year} onChange={e=>set('year',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Pipeline Stage</label>
            <select value={form.pipeline_stage} onChange={e=>set('pipeline_stage',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {PIPELINE_STAGES.map(s => <option key={s.id} value={s.label}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Budget (PKR)</label>
            <input type="number" value={form.budget} onChange={e=>set('budget',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Beneficiaries</label>
            <input type="number" value={form.beneficiaries} onChange={e=>set('beneficiaries',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Households</label>
            <input type="number" value={form.households} onChange={e=>set('households',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Focal Person</label>
            <input value={form.focal_person} onChange={e=>set('focal_person',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Coverage</label>
            <input value={form.coverage} onChange={e=>set('coverage',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>

          {/* Bridge project toggle */}
          <div className="md:col-span-2 pt-1">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-akrsp-deep cursor-pointer select-none bg-stone-50 border border-stone-200 p-3 rounded-lg hover:bg-stone-100 transition-colors">
              <input
                type="checkbox"
                checked={form.is_bridge_project || false}
                onChange={e => set('is_bridge_project', e.target.checked)}
                className="w-4 h-4 rounded border-border text-akrsp-deep focus:ring-akrsp-deep/20 cursor-pointer"
              />
              <span className="flex items-center gap-1.5">
                <span>🌉</span> Mark as Bridge Project
                <span className="text-[10px] text-stone-500 font-normal">(attaches a secondary bridge icon badge overlay on map markers)</span>
              </span>
            </label>
          </div>
        </div>

        {/* Coordinate picker with Layer Switching (Bug 1) and Click-to-Pin/Auto-Pan (Bug 2) */}
        <div>
          <label className="text-xs font-medium text-akrsp-deep">Project Coordinates — click map or enter manually</label>
          <div className="mt-1 flex flex-col md:flex-row gap-3">
            <div className="flex-1 h-56 rounded-lg overflow-hidden border border-border relative">
              <MapContainer center={[form.latitude || 35.9, form.longitude || 74.3]} zoom={9} className="w-full h-full" style={{background:'#e8efe9'}}>
                <TileLayer url={pickerLayer.url} attribution={pickerLayer.attribution} maxZoom={pickerLayer.maxZoom} />
                <ClickLayer onPick={handleLocationPick} onDoublePick={handleLocationPick} />
                <MapCenterController center={[form.latitude, form.longitude]} />
                {Number.isFinite(form.latitude) && Number.isFinite(form.longitude) && (
                  <Marker
                    key={`${form.latitude}-${form.longitude}`}
                    position={[form.latitude, form.longitude]}
                    icon={selectedLocationIcon}
                  />
                )}
              </MapContainer>

              {/* Layer switcher control (Bug 1 fix) */}
              <div className="absolute top-2 right-2 z-[1000] bg-white rounded-lg shadow-lg border border-border p-1 flex gap-1">
                {MAP_LAYERS.map(l => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setPickerLayer(l)}
                    className={`px-2 py-1 text-[10px] sm:px-2.5 sm:py-1 sm:text-xs rounded-md transition-colors ${
                      pickerLayer.id === l.id ? 'bg-akrsp-deep text-white' : 'text-akrsp-deep hover:bg-muted'
                    }`}
                  >
                    {l.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 md:flex-col md:w-32">
              <div className="flex-1">
                <label className="text-[10px] text-muted-foreground">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.latitude}
                  onChange={e => set('latitude', e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full h-9 px-2 rounded-lg border border-border text-xs"
                />
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-muted-foreground">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.longitude}
                  onChange={e => set('longitude', e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full h-9 px-2 rounded-lg border border-border text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Zone Drawing Tool (Climate Resilience) */}
        {isZoneDrawingEnabled(form.thematic_area) && (
          <div className="border-t border-border pt-4 mt-2">
            <div className="flex items-center justify-between mb-2">
              <div>
                <label className="text-xs font-semibold text-akrsp-deep flex items-center gap-1.5">
                  <span>🌿 Project Geographic Zones / Plantation Polygons</span>
                  <span className="text-[10px] font-normal px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-medium">
                    Climate Resilience Feature
                  </span>
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Trace irregular plantation or conservation boundaries on the map. Vertices have no limit.
                </p>
              </div>

              {!isDrawingZone && (
                <button
                  type="button"
                  onClick={startNewZone}
                  className="h-8 px-3 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 flex items-center gap-1.5 shadow-sm"
                >
                  <Plus size={14} /> Draw New Zone
                </button>
              )}
            </div>

            {/* Saved Zones list */}
            {form.zones && form.zones.length > 0 && !isDrawingZone && (
              <div className="space-y-2 mb-3">
                {form.zones.map((zone, idx) => (
                  <div key={zone.id || idx} className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs">
                    <div>
                      <div className="font-semibold text-akrsp-deep">{zone.label || `Zone ${idx + 1}`}</div>
                      <div className="text-[10px] text-stone-500 font-mono">
                        {zone.coordinates?.length || 0} vertices · {formatArea(zone.area_sqm)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => editZone(zone)}
                        className="h-7 px-2.5 rounded border border-stone-300 bg-white text-stone-700 text-[11px] font-medium hover:bg-stone-100 flex items-center gap-1"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteZone(zone.id || idx)}
                        className="h-7 px-2.5 rounded border border-red-200 bg-white text-red-600 text-[11px] font-medium hover:bg-red-50 flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Active Drawing Map Controls & Map */}
            {isDrawingZone && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-emerald-200 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-900">
                      {editingZoneId ? 'Editing Zone' : 'Drawing New Zone'}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium font-mono">
                      {activeVertices.length} vertices
                    </span>
                    <span className="text-[11px] font-mono text-emerald-900 font-bold">
                      Area: {formatArea(calculatePolygonAreaSqm(activeVertices))}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={undoLastVertex}
                      disabled={activeVertices.length === 0}
                      className="h-8 px-2.5 rounded border border-stone-300 bg-white text-stone-700 text-xs font-medium hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      <RotateCcw size={13} /> Undo
                    </button>
                    <button
                      type="button"
                      onClick={finalizeZone}
                      disabled={activeVertices.length < 3}
                      className="h-8 px-3 rounded bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-sm"
                    >
                      <CheckCircle2 size={14} /> Finalize Zone
                    </button>
                    <button
                      type="button"
                      onClick={cancelZoneDrawing}
                      className="h-8 px-2.5 rounded border border-stone-300 text-stone-600 text-xs hover:bg-stone-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 items-center">
                  <label className="text-xs font-medium text-stone-700 shrink-0">Zone Label:</label>
                  <input
                    type="text"
                    placeholder="e.g. Plantation Block A"
                    value={zoneLabel}
                    onChange={e => setZoneLabel(e.target.value)}
                    className="flex-1 h-8 px-2.5 rounded-lg border border-border text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div className="h-64 rounded-lg overflow-hidden border border-emerald-300 relative shadow-inner">
                  <MapContainer center={[form.latitude, form.longitude]} zoom={11} className="w-full h-full" style={{ background: '#e8efe9' }}>
                    <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution="OpenTopoMap" />

                    {/* Click listener for placing vertices */}
                    <ZoneMapClickListener isDrawing={isDrawingZone} onMapClick={addVertex} />

                    {/* Existing non-edited zones */}
                    {(form.zones || []).filter(z => z.id !== editingZoneId).map((z, i) => (
                      <Polygon key={z.id || i} positions={z.coordinates} pathOptions={{ color: '#059669', fillColor: '#10B981', fillOpacity: 0.15, weight: 1.5, dashArray: '3' }} />
                    ))}

                    {/* Active polyline/polygon outline */}
                    {activeVertices.length > 0 && (
                      <>
                        {activeVertices.length >= 3 ? (
                          <Polygon positions={activeVertices} pathOptions={{ color: '#047857', fillColor: '#10B981', fillOpacity: 0.3, weight: 2.5 }} />
                        ) : (
                          <Polyline positions={activeVertices} pathOptions={{ color: '#047857', weight: 2.5, dashArray: '4' }} />
                        )}
                        {/* Vertex draggable handles */}
                        {activeVertices.map((v, i) => (
                          <Marker
                            key={i}
                            position={v}
                            draggable={true}
                            icon={vertexIcon}
                            eventHandlers={{
                              dragend: (e) => {
                                const ll = e.target.getLatLng();
                                updateVertex(i, [Number(ll.lat.toFixed(5)), Number(ll.lng.toFixed(5))]);
                              }
                            }}
                          />
                        ))}
                      </>
                    )}
                  </MapContainer>
                  <div className="absolute bottom-2 left-2 z-[1000] bg-white/90 backdrop-blur text-stone-700 text-[10px] px-2 py-1 rounded border border-stone-200 shadow-sm pointer-events-none">
                    Click map to add vertex · Drag green dots to adjust vertex
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Image upload (simulated — pre-marked for CloudinaryJS later) */}
        <div>
          <label className="text-xs font-medium text-akrsp-deep">Project Images <span className="text-muted-foreground">(simulated upload)</span></label>
          <div className="mt-1 grid grid-cols-5 gap-2">
            {(form.images||[]).map((src,i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border">
                <img src={src} className="w-full h-full object-cover" alt="" />
                <button type="button" onClick={()=>set('images',form.images.filter((_,j)=>j!==i))} className="absolute top-1 right-1 w-5 h-5 rounded bg-black/50 text-white flex items-center justify-center"><X size={11}/></button>
              </div>
            ))}
            <label className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-akrsp-gold hover:bg-akrsp-light text-muted-foreground">
              <Plus size={20} />
              <input type="file" accept="image/*" multiple className="hidden" onChange={e=>e.target.files&&handleImages(e.target.files)} />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <button type="button" onClick={()=>navigate('/projects')} className="h-10 px-4 rounded-lg border border-border text-sm text-akrsp-deep hover:bg-muted">Cancel</button>
          <button type="submit" className="h-10 px-5 rounded-lg bg-akrsp-deep text-white text-sm font-medium hover:bg-akrsp-deep/90 flex items-center gap-2"><Save size={15}/> {editing?'Update Project':'Save Project'}</button>
        </div>
      </form>

      <div className="mt-8 bg-white rounded-xl border border-border shadow-sm p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-akrsp-deep">LSO Office Locations</h3>
            <p className="text-xs text-muted-foreground">Manage office pins separately from project markers. This section is independent from project creation.</p>
          </div>
          <span className="text-[10px] font-medium px-2 py-1 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">Separate LSO section</span>
        </div>

        <form onSubmit={saveLso} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-akrsp-deep">LSO Office Name *</label>
              <input required value={lsoForm.name} onChange={e=>setLso('name',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-akrsp-deep">District *</label>
              <select value={lsoForm.district} onChange={e=>setLso('district',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
                {districtOpts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-akrsp-deep">Village</label>
              <input value={lsoForm.village} onChange={e=>setLso('village',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-akrsp-deep">Contact Person</label>
              <input value={lsoForm.contact_person} onChange={e=>setLso('contact_person',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-akrsp-deep">Contact Number</label>
              <input value={lsoForm.contact_number} onChange={e=>setLso('contact_number',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <label className="text-xs font-semibold text-akrsp-deep">LSO Office Map Pin</label>
                <p className="text-[11px] text-muted-foreground">Click or double-click the map to place the office icon. The pin is separate from project thematic markers.</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 h-56 rounded-lg overflow-hidden border border-border relative">
                <MapContainer center={[lsoForm.latitude || 35.9, lsoForm.longitude || 74.3]} zoom={9} className="w-full h-full" style={{ background: '#e8efe9' }}>
                  <TileLayer url={MAP_LAYERS[0].url} attribution={MAP_LAYERS[0].attribution} maxZoom={MAP_LAYERS[0].maxZoom} />
                  <ClickLayer onPick={handleLsoLocationPick} onDoublePick={handleLsoLocationPick} />
                  <MapCenterController center={[lsoForm.latitude, lsoForm.longitude]} />
                  {Number.isFinite(lsoForm.latitude) && Number.isFinite(lsoForm.longitude) && (
                    <Marker
                      key={`lso-${lsoForm.latitude}-${lsoForm.longitude}`}
                      position={[lsoForm.latitude, lsoForm.longitude]}
                      icon={selectedLsoLocationIcon}
                    />
                  )}
                </MapContainer>
              </div>
              <div className="flex gap-2 md:flex-col md:w-32">
                <div className="flex-1">
                  <label className="text-[10px] text-muted-foreground">Latitude</label>
                  <input type="number" step="0.0001" value={lsoForm.latitude} onChange={e => setLso('latitude', e.target.value === '' ? '' : Number(e.target.value))} className="w-full h-9 px-2 rounded-lg border border-border text-xs" />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-muted-foreground">Longitude</label>
                  <input type="number" step="0.0001" value={lsoForm.longitude} onChange={e => setLso('longitude', e.target.value === '' ? '' : Number(e.target.value))} className="w-full h-9 px-2 rounded-lg border border-border text-xs" />
                </div>
              </div>
            </div>
          </div>

          {lsoError && <div className="bg-destructive/5 border border-destructive/20 text-destructive rounded-lg px-4 py-3 text-sm">{lsoError}</div>}
          {lsoSaved && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-3 text-sm">LSO office saved successfully.</div>}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
            <button type="button" onClick={() => { setLsoForm({ id: null, name:'', district: districtOpts[0]?.id || '', village:'', latitude:35.9, longitude:74.3, contact_person:'', contact_number:'' }); setLsoError(''); setLsoSaved(false); }} className="h-10 px-4 rounded-lg border border-border text-sm text-akrsp-deep hover:bg-muted">Reset</button>
            <button type="submit" className="h-10 px-5 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 flex items-center gap-2"><Save size={15}/> {lsoEditor ? 'Update LSO Office' : 'Save LSO Office'}</button>
          </div>
        </form>

        {lsoRows.length > 0 && (
          <div className="mt-6 border border-border rounded-xl overflow-hidden">
            <div className="bg-stone-50 border-b border-border px-4 py-3 text-xs font-semibold text-akrsp-deep">Saved LSO Offices</div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-stone-50 text-left text-[11px] uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">District</th>
                    <th className="px-4 py-3 font-medium">Village</th>
                    <th className="px-4 py-3 font-medium">Coordinates</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {lsoRows.map(row => (
                    <tr key={row.id} className="border-t border-border align-top">
                      <td className="px-4 py-3 font-medium text-akrsp-deep">{row.name}</td>
                      <td className="px-4 py-3 text-stone-600">{row.district}</td>
                      <td className="px-4 py-3 text-stone-600">{row.village || '-'}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-stone-600">{Number(row.latitude).toFixed(4)}, {Number(row.longitude).toFixed(4)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => editLso(row)} className="h-8 px-2.5 rounded border border-stone-300 bg-white text-stone-700 text-[11px] font-medium hover:bg-stone-100">Edit</button>
                          <button type="button" onClick={() => removeLso(row.id)} className="h-8 px-2.5 rounded border border-red-200 bg-white text-red-600 text-[11px] font-medium hover:bg-red-50">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}