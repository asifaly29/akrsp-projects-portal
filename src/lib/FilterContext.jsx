import React, { createContext, useContext, useState, useMemo } from 'react';

const FilterContext = createContext(null);
const EMPTY = { search: '', thematic: 'all', district: 'all', status: 'all', year: 'all' };

export function FilterProvider({ children }) {
  const [filters, setFilters] = useState(EMPTY);
  const set = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));
  const reset = () => setFilters(EMPTY);
  const value = useMemo(() => ({ filters, setFilters, set, reset }), [filters]);
  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}