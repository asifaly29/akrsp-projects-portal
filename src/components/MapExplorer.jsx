import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_LAYERS, DISTRICT_BOUNDARIES, GB_CENTER, GB_ZOOM, getThematic, THEMATIC_AREAS, STATUS_OPTIONS } from '@/lib/constants';

function makeIcon(color, { selected, pulse } = {}) {
  const html = `<div class="akrsp-marker ${selected ? 'akrsp-marker-selected' : ''}">
    ${pulse ? `<span class="akrsp-pulse-ring" style="background:${color}"></span>` : ''}
    <span class="akrsp-marker-dot" style="background:${color}"></span>
  </div>`;
  return L.divIcon({ html, className: 'akrsp-divicon', iconSize: [26, 26], iconAnchor: [13, 13] });
}

// Child that flies to selected project / district
function MapController({ selectedProject, districtCenter, filteredItems, districtActive }) {
  const map = useMap();
  const first = useRef(true);

  useEffect(() => {
    if (selectedProject) {
      map.flyTo([selectedProject.latitude, selectedProject.longitude], Math.max(map.getZoom(), 13), { duration: 1.4 });
    }
  }, [selectedProject]);

  useEffect(() => {
    if (districtCenter) {
      map.flyTo(districtCenter, 10, { duration: 1.4 });
    }
  }, [districtCenter]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (filteredItems.length > 1 && !selectedProject && !districtActive) {
      const group = L.featureGroup(filteredItems.map(p => L.marker([p.latitude, p.longitude])));
      try { map.flyToBounds(group.getBounds().pad(0.25), { duration: 1.2, maxZoom: 11 }); } catch {}
    }
  }, [filteredItems]);

  return null;
}

function CoordinateHUD({ onMove }) {
  useMapEvents({
    mousemove(e) { onMove(e.latlng); },
    mouseout() { onMove(null); },
  });
  return null;
}

function MapReady({ onReady }) {
  const map = useMap();
  useEffect(() => { onReady(map); }, [map]);
  return null;
}

export default function MapExplorer({ items, selectedProject, onSelectProject, districtCenter, statusFilter, districtActive }) {
  const [layer, setLayer] = useState(MAP_LAYERS[0]);
  const [mapRef, setMapRef] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [coord, setCoord] = useState(null);

  const pulseStatus = statusFilter && statusFilter !== 'all' ? statusFilter : null;

  const onEachDistrict = (feature, lyr) => {
    const sel = feature.properties.id;
    lyr.setStyle({
      color: '#113023', weight: 1.5, opacity: 0.6,
      fillColor: '#E1F5E7', fillOpacity: 0.12,
      dashArray: '3',
    });
    lyr.bindTooltip(feature.properties.name, { sticky: true });
  };

  // hover card position
  const hoverPos = (() => {
    if (!hovered || !mapRef) return null;
    const p = mapRef.latLngToContainerPoint([hovered.latitude, hovered.longitude]);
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
        <TileLayer key={layer.id} url={layer.url} attribution={layer.attribution} maxZoom={layer.maxZoom} />
        <GeoJSON data={DISTRICT_BOUNDARIES} onEachFeature={onEachDistrict} />
        {items.map(p => {
          const t = getThematic(p.thematic_area);
          const isSel = selectedProject?.id === p.id;
          const pulse = pulseStatus === p.status;
          return (
            <Marker
              key={p.id}
              position={[p.latitude, p.longitude]}
              icon={makeIcon(t.color, { selected: isSel, pulse })}
              zIndexOffset={isSel ? 1000 : 0}
              eventHandlers={{
                mouseover: () => setHovered(p),
                mouseout: () => setHovered(null),
                click: () => onSelectProject(p),
              }}
            />
          );
        })}
        <MapController selectedProject={selectedProject} districtCenter={districtCenter} filteredItems={items} districtActive={districtActive} />
        <CoordinateHUD onMove={setCoord} />
      </MapContainer>

      {/* Layer switcher */}
      <div className="absolute top-2 right-2 z-[1000] bg-white rounded-lg shadow-lg border border-border p-1 flex gap-1 sm:top-3 sm:right-3">
        {MAP_LAYERS.map(l => (
          <button key={l.id} onClick={() => setLayer(l)}
            className={`px-2 py-1 text-[10px] sm:px-2.5 sm:py-1.5 sm:text-xs rounded-md transition-colors ${layer.id === l.id ? 'bg-akrsp-deep text-white' : 'text-akrsp-deep hover:bg-muted'}`}>
            {l.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-2 left-2 right-2 z-[1000] bg-white/95 backdrop-blur rounded-lg shadow-lg border border-border p-2.5 max-w-none sm:bottom-3 sm:right-3 sm:left-auto sm:max-w-[200px] sm:p-3">
        <div className="text-[10px] sm:text-[11px] font-semibold text-akrsp-deep mb-1.5">Thematic Areas</div>
        <div className="grid grid-cols-1 gap-1">
          {THEMATIC_AREAS.map(t => (
            <div key={t.id} className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-stone-600">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: t.color }} />
              <span className="truncate">{t.name}</span>
            </div>
          ))}
        </div>
        {pulseStatus && (
          <div className="mt-2 pt-2 border-t border-border flex items-center gap-1.5 text-[9px] sm:text-[10px] text-akrsp-deep">
            <span className="w-2.5 h-2.5 rounded-full akrsp-pulse-ring relative shrink-0" style={{ background: '#0D9488' }} />
            <span>{pulseStatus} projects pulsing</span>
          </div>
        )}
      </div>

      {/* Coordinate HUD */}
      {coord && (
        <div className="absolute bottom-2 left-2 z-[1000] bg-akrsp-deep text-white text-[10px] sm:text-[11px] font-mono px-2 py-1 rounded-lg shadow-lg sm:bottom-3 sm:left-3 sm:px-2.5 sm:py-1.5">
          Lat {coord.lat.toFixed(5)}, Lng {coord.lng.toFixed(5)}
        </div>
      )}

      {/* Hover mini card */}
      {hovered && hoverPos && (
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
              <span className="text-[9px] text-muted-foreground">{hovered.year}</span>
            </div>
            <div className="text-[10px] text-stone-600 mt-1.5">{hovered.beneficiaries.toLocaleString()} beneficiaries</div>
          </div>
        </div>
      )}
    </div>
  );
}