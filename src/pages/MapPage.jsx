import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { useFilters } from '@/lib/FilterContext';
import { projects } from '@/lib/dataService';
import { getDistrict, getThematic, STATUS_OPTIONS } from '@/lib/constants';
import MapExplorer from '@/components/MapExplorer';
import Map3DSatellite from '@/components/Map3DSatellite';
import FilterBar from '@/components/FilterBar';
import { X, MapPin, Users, Home, Wallet, Crosshair, ArrowRight, Phone, Globe, Map as MapIcon } from 'lucide-react';

export default function MapPage() {
  const { user } = useAppAuth();
  const { filters } = useFilters();
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const [districtCenter, setDistrictCenter] = useState(null);
  const [view3D, setView3D] = useState(false);

  const all = useMemo(() => projects.all(user), [user]);
  const filtered = useMemo(() => projects.list(filters, user), [filters, user]);

  // Fly-to-site from Directory via ?flyto=ID
  useEffect(() => {
    const flyto = params.get('flyto');
    if (flyto) {
      const p = all.find(x => x.id === flyto);
      if (p) setSelected(p);
      params.delete('flyto'); setParams(params, { replace: true });
    }
  }, [params]);

  // District change → fly to district
  useEffect(() => {
    if (filters.district && filters.district !== 'all') {
      const d = getDistrict(filters.district);
      if (d) { setDistrictCenter(d.center); return; }
    }
    setDistrictCenter(null);
  }, [filters.district]);

  const closePanel = () => setSelected(null);

  const t = selected ? getThematic(selected.thematic_area) : null;

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 pb-2">
        <FilterBar />
      </div>
      <div className="flex-1 flex relative px-3 pb-3 min-h-0 gap-3">
        <div className="flex-1 relative rounded-xl overflow-hidden border border-border min-w-0">
          {filtered.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-50">
              <div className="text-center">
                <MapPin className="mx-auto text-stone-300 mb-2" size={36} />
                <p className="text-sm text-stone-500 font-medium">No projects match the selected filters.</p>
              </div>
            </div>
          ) : view3D ? (
            <Map3DSatellite
              items={filtered}
              selectedProject={selected}
              onSelectProject={setSelected}
            />
          ) : (
            <MapExplorer
              items={filtered}
              selectedProject={selected}
              onSelectProject={setSelected}
              districtCenter={districtCenter}
              statusFilter={filters.status}
              districtActive={filters.district && filters.district !== 'all'}
            />
          )}
          {filtered.length > 0 && (
            <div className="absolute top-3 left-3 z-[1000] bg-white rounded-lg shadow-lg border border-border p-0.5 flex">
              <button onClick={() => setView3D(false)} className={`px-2.5 py-1.5 text-xs rounded-md flex items-center gap-1 transition-colors ${!view3D ? 'bg-akrsp-deep text-white' : 'text-akrsp-deep hover:bg-muted'}`}><MapIcon size={13}/> 2D</button>
              <button onClick={() => setView3D(true)} className={`px-2.5 py-1.5 text-xs rounded-md flex items-center gap-1 transition-colors ${view3D ? 'bg-akrsp-deep text-white' : 'text-akrsp-deep hover:bg-muted'}`}><Globe size={13}/> 3D</button>
            </div>
          )}
        </div>

        {/* Right-side mini detail panel */}
        {selected && t && (
          <div className="w-80 shrink-0 bg-white rounded-xl border border-border shadow-lg overflow-y-auto fade-in">
            <div className="h-28 relative" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}cc)` }}>
              <button onClick={closePanel} className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/20 hover:bg-black/40 text-white flex items-center justify-center">
                <X size={15} />
              </button>
              <div className="absolute bottom-2 left-3 text-white">
                <div className="text-[10px] uppercase tracking-wide opacity-80">{selected.site_id}</div>
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
                <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{t.name}</span>
              </div>
              <h2 className="text-sm font-semibold text-akrsp-deep leading-snug mb-1">{selected.title}</h2>
              <p className="text-xs text-stone-500 mb-3">{selected.description_short}</p>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-akrsp-light rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground">District</div>
                  <div className="text-xs font-medium text-akrsp-deep">{selected.district}</div>
                </div>
                <div className="bg-akrsp-light rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground">Village</div>
                  <div className="text-xs font-medium text-akrsp-deep">{selected.village}</div>
                </div>
                <div className="bg-akrsp-light rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground">Status</div>
                  <div className="text-xs font-medium" style={{ color: STATUS_OPTIONS.find(s=>s.id===selected.status)?.color }}>{selected.status}</div>
                </div>
                <div className="bg-akrsp-light rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground">Year</div>
                  <div className="text-xs font-medium text-akrsp-deep">{selected.year}</div>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-stone-500"><Users size={13}/> Beneficiaries</span><span className="font-medium text-akrsp-deep">{selected.beneficiaries.toLocaleString()}</span></div>
                <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-stone-500"><Home size={13}/> Households</span><span className="font-medium text-akrsp-deep">{selected.households.toLocaleString()}</span></div>
                <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-stone-500"><Wallet size={13}/> Budget</span><span className="font-medium text-akrsp-deep">₨{selected.budget.toLocaleString()}</span></div>
                <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-stone-500"><MapPin size={13}/> Coordinates</span><span className="font-mono text-[10px] text-akrsp-deep">{selected.latitude.toFixed(4)}, {selected.longitude.toFixed(4)}</span></div>
                <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-stone-500"><Phone size={13}/> Focal</span><span className="font-medium text-akrsp-deep">{selected.focal_person}</span></div>
              </div>
              <div className="text-xs text-stone-600 bg-muted/50 rounded-lg p-2 mb-3">
                <span className="font-medium text-akrsp-deep">Coverage:</span> {selected.coverage}
              </div>

              <div className="flex gap-2">
                <a href={`/projects/${selected.id}`} className="flex-1 h-9 rounded-lg bg-akrsp-deep text-white text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-akrsp-deep/90">
                  See Details <ArrowRight size={13} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}