import React from 'react';
import { useFilters } from '@/lib/FilterContext';
import { THEMATIC_AREAS, STATUS_OPTIONS, DISTRICTS } from '@/lib/constants';
import { useAppAuth } from '@/lib/AppAuth';
import { years } from '@/lib/dataService';
import { Search, X } from 'lucide-react';

export default function FilterBar({ showSearch = true }) {
  const { filters, set, reset } = useFilters();
  const { user } = useAppAuth();
  const districtOptions = user?.role === 'gm'
    ? DISTRICTS.filter(d => d.region === user.region)
    : DISTRICTS;
  const yrs = years(user);

  const select = 'h-9 rounded-lg border border-border bg-white px-2.5 text-sm text-akrsp-deep focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20';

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