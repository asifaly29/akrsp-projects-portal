import React, { useEffect, useMemo, useState } from 'react';
import { useFilters } from '@/lib/FilterContext';
import { THEMATIC_AREAS, STATUS_OPTIONS, DISTRICTS } from '@/lib/constants';
import { useAppAuth } from '@/lib/AppAuth';
import { years, projects, places, lso_offices } from '@/lib/dataService';
import { Search, X, MapPin, Landmark } from 'lucide-react';

export default function FilterBar({ showSearch = true, onSuggestionSelect }) {
  const { filters, set, reset } = useFilters();
  const { user } = useAppAuth();
  const districtOptions = user?.role === 'gm'
    ? DISTRICTS.filter(d => (user.districts || []).includes(d.id))
    : DISTRICTS;
  const yrs = years(user);
  const [suggestions, setSuggestions] = useState([]);

  const select = 'h-9 rounded-lg border border-border bg-white px-2.5 text-sm text-akrsp-deep focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20';

  const draftQuery = filters.search || '';

  useEffect(() => {
    const q = draftQuery.trim().toLowerCase();
    if (!q) { setSuggestions([]); return; }

    const projectMatches = projects.list({}, user).filter(p => {
      return p.title.toLowerCase().includes(q) || p.village.toLowerCase().includes(q);
    }).slice(0, 6).map(p => ({ type: 'project', label: p.title, meta: p.village, data: p }));

    const includeGlobalMatches = !!onSuggestionSelect;
    const placeMatches = includeGlobalMatches ? places.search(q).slice(0, 6).map(p => ({ type: 'place', label: p.name, meta: 'Settlement', data: p })) : [];
    const lsoMatches = includeGlobalMatches ? lso_offices.list({ search: q }, user).slice(0, 6).map(o => ({ type: 'lso', label: o.name, meta: o.district, data: o })) : [];

    const combined = includeGlobalMatches ? [...projectMatches, ...placeMatches, ...lsoMatches] : projectMatches;
    setSuggestions(combined);
  }, [draftQuery, user, onSuggestionSelect]);

  return (
    <div className="flex flex-wrap items-center gap-2 bg-white rounded-xl border border-border p-2.5 shadow-sm">
      {showSearch && (
        <div className="relative flex-1 min-w-[180px]">
          <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={filters.search}
            onChange={e => set('search', e.target.value)}
            placeholder="Search projects or villages…"
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20"
          />
          {suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-[1200] bg-white border border-border rounded-xl shadow-2xl overflow-hidden">
              {suggestions.map((s, index) => (
                <button key={`${s.type}-${s.label}-${index}`} type="button" className="w-full text-left px-3 py-2 hover:bg-stone-50 flex items-center justify-between border-b border-stone-100 last:border-none" onClick={() => {
                  set('search', '');
                  setSuggestions([]);

                  if (s.type === 'project') {
                    if (onSuggestionSelect) onSuggestionSelect(s.data, 'project');
                  } else if (s.type === 'place') {
                    if (onSuggestionSelect) onSuggestionSelect(s.data, 'place');
                  } else if (s.type === 'lso') {
                    if (onSuggestionSelect) onSuggestionSelect(s.data, 'lso');
                  }
                }}>
                  <span className="flex items-center gap-2">
                    <span className="rounded-full bg-akrsp-light px-1.5 py-0.5 text-[9px] font-bold text-akrsp-deep border border-akrsp-gold">
                      {s.type === 'project' ? 'Project' : s.type === 'place' ? 'Place' : 'LSO'}
                    </span>
                    <span className="text-xs font-medium text-akrsp-deep">{s.label}</span>
                  </span>
                  <span className="text-[10px] text-stone-500">
                    {s.type === 'project' ? <span className="flex items-center gap-1"><MapPin size={11}/> {s.data.district}</span> : s.type === 'lso' ? <span className="flex items-center gap-1"><Landmark size={11}/> {s.meta}</span> : <span className="flex items-center gap-1"><Landmark size={11}/> {s.meta}</span>}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <select className={select} value={filters.thematic} onChange={e => set('thematic', e.target.value)}>
        <option value="all">All Thematic Areas</option>
        {THEMATIC_AREAS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <select className={select} value={filters.district} onChange={e => set('district', e.target.value)}>
        <option value="all">All Districts</option>
        {districtOptions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <select className={select} value={filters.status} onChange={e => set('status', e.target.value)}>
        <option value="all">All Statuses</option>
        {STATUS_OPTIONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
      <select className={select} value={filters.year} onChange={e => set('year', e.target.value)}>
        <option value="all">All Years</option>
        {yrs.map(y => <option key={y} value={y}>{y}</option>)}
      </select>
      <button onClick={reset} className="h-9 px-3 text-sm flex items-center gap-1 text-muted-foreground hover:text-akrsp-deep hover:bg-muted rounded-lg transition-colors">
        <X size={14} /> Clear
      </button>
    </div>
  );
}