import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { projects } from '@/lib/dataService';
import { THEMATIC_AREAS, STATUS_OPTIONS, DISTRICTS, getThematic } from '@/lib/constants';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid, Legend } from 'recharts';
import { FolderKanban, Activity, CheckCircle2, CalendarClock, Map, Users, Home, Wallet } from 'lucide-react';

function KPI({ icon: Icon, label, value, accent }) {
  return (
    <div className="bg-white rounded-xl border border-border p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: accent + '18', color: accent }}>
          <Icon size={18} />
        </div>
      </div>
      <div className="text-2xl font-semibold text-akrsp-deep">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

export default function Overview() {
  const { user } = useAppAuth();
  const navigate = useNavigate();
  const all = useMemo(() => projects.all(user), [user]);

  const stats = useMemo(() => {
    const ongoing = all.filter(p => p.status === 'Ongoing').length;
    const completed = all.filter(p => p.status === 'Completed').length;
    const planned = all.filter(p => p.status === 'Planned').length;
    const districts = new Set(all.map(p => p.district)).size;
    const ben = all.reduce((s,p) => s + p.beneficiaries, 0);
    const hh = all.reduce((s,p) => s + p.households, 0);
    const budget = all.reduce((s,p) => s + p.budget, 0);
    return { total: all.length, ongoing, completed, planned, districts, ben, hh, budget };
  }, [all]);

  const thematicData = THEMATIC_AREAS.map(t => ({ name: t.name.split(' ')[0], full: t.name, value: all.filter(p => p.thematic_area === t.id).length, color: t.color }));
  const statusData = STATUS_OPTIONS.map(s => ({ name: s.label, value: all.filter(p => p.status === s.id).length, color: s.color }));
  const districtData = DISTRICTS.filter(d => all.some(p => p.district === d.id)).map(d => ({ name: d.id, value: all.filter(p => p.district === d.id).length }));
  const yearData = useMemo(() => {
    const yrs = [...new Set(all.map(p => p.year))].sort();
    return yrs.map(y => ({ year: String(y), Ongoing: all.filter(p=>p.year===y&&p.status==='Ongoing').length, Completed: all.filter(p=>p.year===y&&p.status==='Completed').length, Planned: all.filter(p=>p.year===y&&p.status==='Planned').length }));
  }, [all]);
  const budgetData = THEMATIC_AREAS.map(t => ({ name: t.name.split(' ')[0], value: Math.round(all.filter(p=>p.thematic_area===t.id).reduce((s,p)=>s+p.budget,0)/100000)/10, color: t.color }));

  const fmt = (n) => n >= 1000000 ? (n/1000000).toFixed(1)+'M' : n >= 1000 ? (n/1000).toFixed(0)+'K' : String(n);

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI icon={FolderKanban} label="Total Projects" value={stats.total} accent="#113023" />
        <KPI icon={Activity} label="Ongoing" value={stats.ongoing} accent="#0D9488" />
        <KPI icon={CheckCircle2} label="Completed" value={stats.completed} accent="#2D5016" />
        <KPI icon={CalendarClock} label="Planned" value={stats.planned} accent="#475569" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI icon={Map} label="Districts Covered" value={stats.districts} accent="#C9A24B" />
        <KPI icon={Users} label="Total Beneficiaries" value={fmt(stats.ben)} accent="#BE123C" />
        <KPI icon={Home} label="Households" value={fmt(stats.hh)} accent="#E07856" />
        <KPI icon={Wallet} label="Total Budget (PKR)" value={'₨'+fmt(stats.budget)} accent="#B8860B" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-akrsp-deep mb-3">Projects by Thematic Area</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={thematicData} dataKey="value" nameKey="full" innerRadius={45} outerRadius={80} paddingAngle={2}>
                {thematicData.map((e,i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-1 gap-1 mt-2">
            {thematicData.map(t => (
              <div key={t.full} className="flex items-center gap-2 text-[10px] text-stone-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.color }} />
                <span className="flex-1 truncate">{t.full}</span>
                <span className="font-medium text-akrsp-deep">{t.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-border p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-akrsp-deep mb-3">Projects per District</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={districtData} margin={{ left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="value" fill="#113023" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-border p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-akrsp-deep mb-3">Programme Status</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={70}>
                {statusData.map((e,i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {statusData.map(s => (
              <div key={s.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                <span className="flex-1 text-stone-600">{s.name}</span>
                <span className="font-semibold text-akrsp-deep">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-border p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-akrsp-deep mb-3">Year-over-Year Activity</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={yearData} margin={{ left: -18 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0D9488" stopOpacity={0.6}/><stop offset="100%" stopColor="#0D9488" stopOpacity={0}/></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#113023" stopOpacity={0.6}/><stop offset="100%" stopColor="#113023" stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="year" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Area type="monotone" dataKey="Ongoing" stackId="1" stroke="#0D9488" fill="url(#g1)" />
              <Area type="monotone" dataKey="Completed" stackId="1" stroke="#113023" fill="url(#g2)" />
              <Area type="monotone" dataKey="Planned" stackId="1" stroke="#475569" fill="#47556922" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-border p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-akrsp-deep mb-3">Budget by Thematic Area (PKR Millions)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={budgetData} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={70} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="value" radius={[0,4,4,0]}>
                {budgetData.map((e,i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-akrsp-deep text-white rounded-xl p-5 flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-akrsp-gold mb-1">Explore the geospatial map</div>
          <div className="text-xs text-white/70">Fly to project sites, filter by status & thematic area, inspect impact.</div>
        </div>
        <button onClick={() => navigate('/map')} className="px-4 py-2 rounded-lg bg-akrsp-gold text-akrsp-deep text-sm font-medium hover:opacity-90 transition-opacity">Open Map →</button>
      </div>
    </div>
  );
}