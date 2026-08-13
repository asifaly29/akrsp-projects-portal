import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Polygon, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MAP_LAYERS,
  DISTRICT_BOUNDARIES,
  GB_CENTER,
  GB_ZOOM,
  PROJECT_MAX_ZOOM,
  getThematic,
  THEMATIC_AREAS,
  STATUS_OPTIONS,
  THEMATIC_SVGS,
  BRIDGE_SVG,
  formatArea,
} from '@/lib/constants';

function makeIcon(thematicKey, color, { selected, pulse } = {}) {
  const iconSvg = THEMATIC_SVGS[thematicKey] || THEMATIC_SVGS.agriculture;
  const html = `<div class="akrsp-marker ${selected ? 'akrsp-marker-selected' : ''}">
    ${pulse ? `<span class="akrsp-pulse-ring" style="background:${color}"></span>` : ''}
    <div class="akrsp-marker-icon" style="background:${color}">
      ${iconSvg}
    </div>
  </div>`;
  return L.divIcon({ html, className: 'akrsp-divicon', iconSize: [28, 28], iconAnchor: [14, 14] });
}

function makeBridgeIcon(color = '#475569') {
  const html = `<div class="akrsp-marker akrsp-marker-bridge">
    <div class="akrsp-marker-icon" style="background:${color}; border: 2px solid #fff;">
      ${BRIDGE_SVG}
    </div>
  </div>`;
  return L.divIcon({ html, className: 'akrsp-divicon', iconSize: [30, 30], iconAnchor: [15, 15] });
}

function makeLsoIcon({ selected, pulse } = {}) {
  const html = `<div class="akrsp-marker akrsp-marker-lso ${selected ? 'akrsp-marker-selected' : ''}">
    ${pulse ? '<span class="akrsp-pulse-ring" style="background:#14532d"></span>' : ''}
    <div class="akrsp-marker-icon" style="background:#14532d; border: 2px solid #fff; display:flex;align-items:center;justify:center;">
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V10"/><path d="M19 21V10"/><path d="M5 10l7-7 7 7"/><path d="M7 10h10"/><path d="M7 13h10"/><path d="M7 16h10"/></svg>
    </div>
  </div>`;
  return L.divIcon({ html, className: 'akrsp-divicon', iconSize: [30, 30], iconAnchor: [15, 15] });
}

function CustomZoomControl({ map, maxZoom }) {
  const [zoom, setZoom] = useState(map ? map.getZoom() : GB_ZOOM);

  useEffect(() => {
    if (!map) return;
    const updateZoom = () => setZoom(map.getZoom());
    updateZoom();
    map.on('zoomend', updateZoom);
    map.on('zoom', updateZoom);
    return () => {
      map.off('zoomend', updateZoom);
      map.off('zoom', updateZoom);
    };
  }, [map, maxZoom]);

  const canZoomIn = zoom < maxZoom;
  const canZoomOut = zoom > 3;

  return (
    <div className="absolute top-2 left-2 z-[1000] flex flex-col bg-white rounded-lg shadow-lg border border-border p-1 gap-1 sm:top-3 sm:left-3">
      <button
        onClick={() => map && canZoomIn && map.zoomIn()}
        disabled={!canZoomIn}
        title={canZoomIn ? "Zoom in" : `Zoom in locked at maximum allowed (${maxZoom})`}
        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-md font-bold text-sm transition-colors ${
          canZoomIn
            ? 'bg-white text-akrsp-deep hover:bg-muted active:bg-stone-200'
            : 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed opacity-50'
        }`}
      >
        +
      </button>
      <button
        onClick={() => map && canZoomOut && map.zoomOut()}
        disabled={!canZoomOut}
        title="Zoom out"
        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-md font-bold text-sm transition-colors ${
          canZoomOut
            ? 'bg-white text-akrsp-deep hover:bg-muted active:bg-stone-200'
            : 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed opacity-50'
        }`}
      >
        −
      </button>
    </div>
  );
}

// Child that flies to selected project / district and preserves the user’s manual zoom freedom
function MapController({ selectedProject, selectedLso, districtCenter, filteredItems, districtActive, maxAllowedZoom, resetSignal, placeCenter }) {
  const map = useMap();
  const first = useRef(true);

  useEffect(() => {
    if (selectedProject) {
      map.flyTo([selectedProject.latitude, selectedProject.longitude], PROJECT_MAX_ZOOM, { duration: 1.4 });
    } else if (selectedLso) {
      map.flyTo([selectedLso.latitude, selectedLso.longitude], PROJECT_MAX_ZOOM, { duration: 1.4 });
    } else if (placeCenter) {
      map.flyTo([placeCenter.latitude, placeCenter.longitude], 11, { duration: 1.2 });
    }
  }, [selectedProject, selectedLso, maxAllowedZoom, map, placeCenter]);

  useEffect(() => {
    if (districtCenter && !selectedProject && !selectedLso && !placeCenter) {
      map.flyTo(districtCenter, 10, { duration: 1.4 });
    }
  }, [districtCenter, selectedProject, selectedLso, placeCenter, map]);

  useEffect(() => {
    if (resetSignal) {
      map.flyTo(GB_CENTER, GB_ZOOM, { duration: 1.4 });
    }
  }, [resetSignal, maxAllowedZoom, map]);

  // Prevent automatic viewport resets on generic filter changes (status / thematic / year).
  // District selection retains its dedicated fly-to behavior via the districtCenter effect above.
  return null;
}

function CoordinateHUD({ onMove }) {
  useMapEvents({
    mousemove(e) { onMove(e.latlng); },
    mouseout() { onMove(null); },
  });
  return null;
}

function MapInteractionListener({ onInteract }) {
  useMapEvents({
    movestart() { onInteract(); },
    zoomstart() { onInteract(); },
    dragstart() { onInteract(); },
  });
  return null;
}

function MapReady({ onReady }) {
  const map = useMap();
  useEffect(() => { onReady(map); }, [map]);
  return null;
}

export default function MapExplorer({ items, selectedProject, onSelectProject, selectedLso, onSelectLso, districtCenter, statusFilter, districtActive, resetSignal, placeCenter = null, lsoItems = [] }) {
  const [layer, setLayer] = useState(MAP_LAYERS[0]);
  const [mapRef, setMapRef] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [hoveredZone, setHoveredZone] = useState(null);
  const [coord, setCoord] = useState(null);

  const pulseStatus = statusFilter && statusFilter !== 'all' ? statusFilter : null;
  const effectiveMaxZoom = layer.maxZoom;

  // Clear hover state on items or selection change (Bug 5 fix)
  useEffect(() => {
    setHovered(null);
    setHoveredZone(null);
  }, [items, selectedProject]);

  const onEachDistrict = (feature, lyr) => {
    lyr.setStyle({
      color: '#113023', weight: 1.5, opacity: 0.6,
      fillColor: '#E1F5E7', fillOpacity: 0.12,
      dashArray: '3',
    });
    lyr.bindTooltip(feature.properties.name, { sticky: true });
  };

  // hover card position for project marker
  const hoverPos = (() => {
    if (!hovered || !mapRef) return null;
    const p = mapRef.latLngToContainerPoint([hovered.latitude, hovered.longitude]);
    return { left: p.x, top: p.y };
  })();

  // hover card position for zone polygon
  const zoneHoverPos = (() => {
    if (!hoveredZone || !mapRef || !hoveredZone.zone.coordinates?.length) return null;
    const coords = hoveredZone.zone.coordinates;
    const centerLat = coords.reduce((a, c) => a + c[0], 0) / coords.length;
    const centerLng = coords.reduce((a, c) => a + c[1], 0) / coords.length;
    const p = mapRef.latLngToContainerPoint([centerLat, centerLng]);
    return { left: p.x, top: p.y };
  })();

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={GB_CENTER} zoom={GB_ZOOM} zoomControl={false}
        className="w-full h-full rounded-xl overflow-hidden"
        style={{ background: layer.id === 'dark' ? '#0b0f12' : '#e8efe9' }}
      >
        <MapReady onReady={setMapRef} />
        <TileLayer url={layer.url} attribution={layer.attribution} maxZoom={effectiveMaxZoom} />
        <GeoJSON data={DISTRICT_BOUNDARIES} onEachFeature={onEachDistrict} />

        {/* Render polygon zones first (below markers) */}
        {items.map(p => {
          if (!p.zones || !p.zones.length) return null;
          const t = getThematic(p.thematic_area);
          return p.zones.map((z, idx) => {
            if (!z.coordinates || z.coordinates.length < 3) return null;
            return (
              <Polygon
                key={`${p.id}_zone_${z.id || idx}`}
                positions={z.coordinates}
                pathOptions={{
                  color: t.color,
                  fillColor: t.color,
                  fillOpacity: 0.22,
                  weight: 2.2,
                  dashArray: '4',
                }}
                eventHandlers={{
                  mouseover: () => setHoveredZone({ zone: z, project: p }),
                  mouseout: () => setHoveredZone(null),
                }}
              />
            );
          });
        })}

        {/* Render project point markers */}
        {items.map(p => {
          const t = getThematic(p.thematic_area);
          const isSel = selectedProject?.id === p.id;
          const pulse = pulseStatus === p.status || isSel;
          return (
            <Marker
              key={p.id}
              position={[p.latitude, p.longitude]}
              icon={makeIcon(p.thematic_area, t.color, { selected: isSel, pulse })}
              zIndexOffset={isSel ? 1000 : 0}
              eventHandlers={{
                mouseover: () => setHovered(p),
                mouseout: () => setHovered(null),
                click: () => onSelectProject(p),
              }}
            />
          );
        })}

        {/* Independent bridge markers for bridge projects */}
        {items.map(p => {
          if (!p.is_bridge_project) return null;
          const bridgeLat = Number(p.bridge_lat ?? p.latitude);
          const bridgeLng = Number(p.bridge_lng ?? p.longitude);
          if (!Number.isFinite(bridgeLat) || !Number.isFinite(bridgeLng)) return null;
          return (
            <Marker
              key={`${p.id}-bridge`}
              position={[bridgeLat, bridgeLng]}
              icon={makeBridgeIcon(getThematic(p.thematic_area).color)}
              zIndexOffset={900}
              eventHandlers={{
                mouseover: () => setHovered({ ...p, bridge_location: true }),
                mouseout: () => setHovered(null),
                click: () => onSelectProject(p),
              }}
            />
          );
        })}

        {/* LSO office markers */}
        {lsoItems.map(lso => {
          const isSel = selectedLso?.id === lso.id;
          return (
            <Marker
              key={lso.id}
              position={[lso.latitude, lso.longitude]}
              icon={makeLsoIcon({ selected: isSel, pulse: isSel })}
              zIndexOffset={isSel ? 900 : 700}
              eventHandlers={{
                mouseover: () => setHovered({ ...lso, is_lso: true }),
                mouseout: () => setHovered(null),
                click: () => {
                  onSelectProject?.(null);
                  onSelectLso?.(lso);
                  setHovered({ ...lso, is_lso: true });
                },
              }}
            />
          );
        })}
        <MapController
          selectedProject={selectedProject}
          selectedLso={selectedLso}
          districtCenter={districtCenter}
          filteredItems={items}
          districtActive={districtActive}
          maxAllowedZoom={layer.maxZoom}
          resetSignal={resetSignal}
          placeCenter={placeCenter}
        />
        <CoordinateHUD onMove={setCoord} />
        <MapInteractionListener onInteract={() => { setHovered(null); setHoveredZone(null); }} />
      </MapContainer>

      {/* Top-Left Layer Switcher */}
      <div className="absolute top-2 left-2 z-[1000] sm:top-3 sm:left-3">
        <div className="bg-white rounded-lg shadow-lg border border-border p-1 flex gap-1 flex-wrap">
          {MAP_LAYERS.map(l => (
            <button key={l.id} onClick={() => setLayer(l)}
              className={`px-2 py-1 text-[10px] sm:px-2.5 sm:py-1.5 sm:text-xs rounded-md transition-colors ${layer.id === l.id ? 'bg-akrsp-deep text-white' : 'text-akrsp-deep hover:bg-muted'}`}>
              {l.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Top-Right Zoom Control */}
      <div className="absolute top-2 right-2 z-[1000] sm:top-3 sm:right-3">
        <CustomZoomControl map={mapRef} maxZoom={effectiveMaxZoom} />
      </div>

      {/* Legend */}
      <div className="absolute bottom-2 left-2 right-2 z-[1000] bg-white/95 backdrop-blur rounded-lg shadow-lg border border-border p-2.5 max-w-none sm:bottom-3 sm:right-3 sm:left-auto sm:max-w-[210px] sm:p-3">
        <div className="text-[10px] sm:text-[11px] font-semibold text-akrsp-deep mb-1.5">Thematic Areas</div>
        <div className="grid grid-cols-1 gap-1">
          {THEMATIC_AREAS.map(t => (
            <div key={t.id} className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-stone-600">
              <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-white shadow-sm" style={{ background: t.color }}>
                <span dangerouslySetInnerHTML={{ __html: THEMATIC_SVGS[t.id] || '' }} />
              </span>
              <span className="truncate">{t.name}</span>
            </div>
          ))}
        </div>

        <div className="mt-2 pt-2 border-t border-border space-y-1">
          <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-stone-600">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-white flex items-center justify-center shrink-0">
              <span dangerouslySetInnerHTML={{ __html: BRIDGE_SVG }} />
            </span>
            <span>🌉 Bridge project</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-stone-600">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-900 border border-white flex items-center justify-center shrink-0 text-white text-[8px] leading-none font-bold">▣</span>
            <span>LSO Office</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-stone-600">
            <span>{pulseStatus} projects pulsing</span>
          </div>
        </div>
      </div>

      {/* Coordinate HUD */}
      {coord && (
        <div className="absolute bottom-2 left-2 z-[1000] bg-akrsp-deep text-white text-[10px] sm:text-[11px] font-mono px-2 py-1 rounded-lg shadow-lg sm:bottom-3 sm:left-3 sm:px-2.5 sm:py-1.5">
          Lat {coord.lat.toFixed(5)}, Lng {coord.lng.toFixed(5)}
        </div>
      )}

      {/* Hover mini card for LSO office marker */}
      {hovered && hoverPos && hovered.is_lso && (
        <div className="pointer-events-none absolute z-[1100] fade-in" style={{ left: hoverPos.left + 14, top: hoverPos.top - 10 }}>
          <div className="bg-white rounded-lg shadow-xl border border-border p-2.5 w-48">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-900" />
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">LSO Office</span>
            </div>
            <div className="text-xs font-semibold text-akrsp-deep leading-tight mb-1">{hovered.name}</div>
            <div className="text-[10px] text-stone-500">{hovered.district} · {hovered.village}</div>
            {hovered.contact_person && (
              <div className="text-[10px] text-stone-600 mt-1.5">Contact: {hovered.contact_person}</div>
            )}
            {hovered.contact_number && (
              <div className="text-[10px] text-stone-600">{hovered.contact_number}</div>
            )}
          </div>
        </div>
      )}

      {/* Hover mini card for project point marker */}
      {hovered && hoverPos && !hovered.is_lso && (
        <div className="pointer-events-none absolute z-[1100] fade-in" style={{ left: hoverPos.left + 14, top: hoverPos.top - 10 }}>
          <div className="bg-white rounded-lg shadow-xl border border-border p-2.5 w-48">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full" style={{ background: getThematic(hovered.thematic_area).color }} />
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{getThematic(hovered.thematic_area).name}</span>
            </div>
            <div className="text-xs font-semibold text-akrsp-deep leading-tight mb-1">{hovered.title}</div>
            <div className="text-[10px] text-stone-500">{hovered.district} · {hovered.village}</div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: (STATUS_OPTIONS.find(s=>s.id===hovered.status)?.color||'#666') + '22', color: STATUS_OPTIONS.find(s=>s.id===hovered.status)?.color }}>{hovered.status}</span>
              {hovered.is_bridge_project && <span className="text-[9px] bg-slate-900 text-white px-1.5 py-0.5 rounded font-medium">Bridge</span>}
              <span className="text-[9px] text-muted-foreground">{hovered.year}</span>
            </div>
            <div className="text-[10px] text-stone-600 mt-1.5">{Number.isFinite(Number(hovered.beneficiaries)) ? Number(hovered.beneficiaries).toLocaleString() : '—'} beneficiaries</div>
          </div>
        </div>
      )}

      {/* Hover mini card for polygon zone */}
      {hoveredZone && zoneHoverPos && (
        <div className="pointer-events-none absolute z-[1100] fade-in" style={{ left: zoneHoverPos.left + 14, top: zoneHoverPos.top - 10 }}>
          <div className="bg-white rounded-lg shadow-xl border border-border p-2.5 w-52">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full" style={{ background: getThematic(hoveredZone.project.thematic_area).color }} />
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{getThematic(hoveredZone.project.thematic_area).name}</span>
            </div>
            <div className="text-xs font-semibold text-akrsp-deep leading-tight mb-0.5">{hoveredZone.zone.label || 'Project Zone'}</div>
            <div className="text-[10px] text-stone-500 mb-1">{hoveredZone.project.title}</div>
            <div className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 inline-block font-semibold">
              Area: {formatArea(hoveredZone.zone.area_sqm)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
