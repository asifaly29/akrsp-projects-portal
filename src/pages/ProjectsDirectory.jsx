import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { useFilters } from '@/lib/FilterContext';
import { projects } from '@/lib/dataService';
import { getThematic, STATUS_OPTIONS } from '@/lib/constants';
import FilterBar from '@/components/FilterBar';
import { LayoutGrid, List, MapPin, Download, ArrowRight, FolderOpen } from 'lucide-react';

export default function ProjectsDirectory() {
  const { user } = useAppAuth();
  const { filters } = useFilters();
  const navigate = useNavigate();
  const [view, setView] = useState('card'); // card | table
  const items = useMemo(() => projects.list(filters, user), [filters, user]);

  const exportCsv = () => {
    const headers = ['Site ID','Title','Thematic Area','District','Village','Status','Year','Budget','Beneficiaries','Households','Focal Person'];
    const rows = items.map(p => [p.site_id, p.title, getThematic(p.thematic_area).name, p.district, p.village, p.status, p.year, p.budget, p.beneficiaries, p.households, p.focal_person]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'akrsp_projects.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-[240px]"><FilterBar /></div>
        <div className="flex items-center gap-2">
          <div className="bg-white rounded-lg border border-border p-0.5 flex">
            <button onClick={()=>setView('card')} className={`px-2.5 py-1.5 rounded-md text-xs flex items-center gap-1 ${view==='card'?'bg-akrsp-deep text-white':'text-akrsp-deep'}`}><LayoutGrid size={14}/> Cards</button>
            <button onClick={()=>setView('table')} className={`px-2.5 py-1.5 rounded-md text-xs flex items-center gap-1 ${view==='table'?'bg-akrsp-deep text-white':'text-akrsp-deep'}`}><List size={14}/> Table</button>
          </div>
          <button onClick={exportCsv} className="h-9 px-3 rounded-lg bg-akrsp-gold text-akrsp-deep text-xs font-medium flex items-center gap-1.5 hover:opacity-90"><Download size={14}/> Export Excel</button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">{items.length} project{items.length!==1?'s':''} found</div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <FolderOpen className="mx-auto text-stone-300 mb-2" size={36} />
          <p className="text-sm text-stone-500">No projects match the selected filters.</p>
        </div>
      ) : view === 'card' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {items.map(p => {
            const t = getThematic(p.thematic_area);
            return (
              <div key={p.id} className="bg-white rounded-xl border border-border shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                <div className="h-1.5" style={{ background: t.color }} />
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.title} className="h-34 w-full object-cover" />
                ) : (
                  <div className="h-34 w-full" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}44)` }} />
                )}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground truncate">{t.name}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-akrsp-deep leading-snug mb-1 line-clamp-2">{p.title}</h3>
                  <p className="text-xs text-stone-500 line-clamp-2 mb-3 flex-1">{p.description_short}</p>
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-akrsp-light text-akrsp-deep font-medium">{p.district}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: STATUS_OPTIONS.find(s=>s.id===p.status)?.color+'18', color: STATUS_OPTIONS.find(s=>s.id===p.status)?.color }}>{p.status}</span>
                    <span className="text-[10px] text-muted-foreground">{p.year}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={()=>navigate(`/projects/${p.slug || p.id}`)} className="flex-1 h-8 rounded-lg border border-border text-xs font-medium text-akrsp-deep hover:bg-muted flex items-center justify-center gap-1">See Details <ArrowRight size={12}/></button>
                    <button onClick={()=>navigate(`/map?flyto=${p.id}`)} className="h-8 px-2.5 rounded-lg bg-akrsp-deep text-white text-xs font-medium hover:bg-akrsp-deep/90 flex items-center gap-1"><MapPin size={12}/> Fly</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
                <th className="px-3 py-2.5 font-medium">Project</th>
                <th className="px-3 py-2.5 font-medium">Thematic</th>
                <th className="px-3 py-2.5 font-medium">District</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium">Year</th>
                <th className="px-3 py-2.5 font-medium">Beneficiaries</th>
                <th className="px-3 py-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(p => {
                const t = getThematic(p.thematic_area);
                return (
                  <tr key={p.id} className="border-t border-border hover:bg-muted/30">
                    <td className="px-3 py-2.5"><div className="font-medium text-akrsp-deep text-xs">{p.title}</div><div className="text-[10px] text-muted-foreground">{p.site_id}</div></td>
                    <td className="px-3 py-2.5"><span className="text-[11px] flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{background:t.color}}/>{t.name.split(' ')[0]}</span></td>
                    <td className="px-3 py-2.5 text-xs">{p.district}</td>
                    <td className="px-3 py-2.5"><span className="text-[10px] px-2 py-0.5 rounded-full" style={{background:STATUS_OPTIONS.find(s=>s.id===p.status)?.color+'18',color:STATUS_OPTIONS.find(s=>s.id===p.status)?.color}}>{p.status}</span></td>
                    <td className="px-3 py-2.5 text-xs">{p.year}</td>
                    <td className="px-3 py-2.5 text-xs">{p.beneficiaries.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={()=>navigate(`/projects/${p.slug || p.id}`)} className="text-[11px] px-2 py-1 rounded border border-border hover:bg-muted text-akrsp-deep">Details</button>
                        <button onClick={()=>navigate(`/map?flyto=${p.id}`)} className="text-[11px] px-2 py-1 rounded bg-akrsp-deep text-white">Fly</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}