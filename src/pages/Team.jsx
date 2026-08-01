import React, { useState, useMemo } from 'react';
import { useAppAuth } from '@/lib/AppAuth';
import { users } from '@/lib/dataService';
import { REGIONS } from '@/lib/constants';
import { UserPlus, Trash2, Shield, MapPin, X } from 'lucide-react';

export default function Team() {
  const { user: me } = useAppAuth();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'gm', region:'gilgit' });
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const list = useMemo(() => users.list(), [tick]);

  const submit = (e) => {
    e.preventDefault(); setError('');
    try {
      users.create(form);
      setForm({ name:'', email:'', password:'', role:'gm', region:'gilgit' });
      setShowForm(false); setTick(t=>t+1);
    } catch (err) { setError(err.message); }
  };

  const remove = (id) => { if (id !== me.id) { users.remove(id); setTick(t=>t+1); } };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-akrsp-deep">Team Accounts</h2>
          <p className="text-xs text-muted-foreground">Manage admin & regional manager accounts</p>
        </div>
        <button onClick={()=>setShowForm(true)} className="h-9 px-3 rounded-lg bg-akrsp-deep text-white text-sm font-medium flex items-center gap-1.5 hover:bg-akrsp-deep/90"><UserPlus size={15}/> Create Account</button>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Region</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3"><div className="flex items-center gap-2">
                  {u.avatar ? <img src={u.avatar} className="w-7 h-7 rounded-full object-cover"/> :
                  <div className="w-7 h-7 rounded-full bg-akrsp-light flex items-center justify-center text-[10px] font-bold text-akrsp-deep">{u.name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div>}
                  <span className="font-medium text-akrsp-deep text-xs">{u.name}</span>
                </div></td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3"><span className="text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 w-fit" style={{background: u.role==='admin'?'#C9A24B22':'#11302322', color: u.role==='admin'?'#B8860B':'#113023'}}><Shield size={10}/> {u.role}</span></td>
                <td className="px-4 py-3 text-xs">{u.region ? <span className="flex items-center gap-1"><MapPin size={11}/> {REGIONS[u.region]?.name||u.region}</span> : '—'}</td>
                <td className="px-4 py-3"><span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">{u.status}</span></td>
                <td className="px-4 py-3 text-right">
                  {u.id !== me.id && <button onClick={()=>remove(u.id)} className="text-destructive hover:bg-destructive/5 p-1.5 rounded"><Trash2 size={14}/></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={()=>setShowForm(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-5" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-akrsp-deep">Create Account</h3>
              <button onClick={()=>setShowForm(false)}><X size={18} className="text-muted-foreground"/></button>
            </div>
            {error && <div className="mb-3 text-xs text-destructive bg-destructive/5 px-3 py-2 rounded-lg">{error}</div>}
            <form onSubmit={submit} className="space-y-3">
              <div><label className="text-xs text-akrsp-deep">Name</label><input required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
              <div><label className="text-xs text-akrsp-deep">Email</label><input type="email" required value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
              <div><label className="text-xs text-akrsp-deep">Password</label><input type="password" required value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-akrsp-deep">Role</label>
                  <select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
                    <option value="admin">Admin</option><option value="gm">Regional Manager</option>
                  </select>
                </div>
                {form.role==='gm' && <div><label className="text-xs text-akrsp-deep">Region</label>
                  <select value={form.region} onChange={e=>setForm(f=>({...f,region:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
                    <option value="gilgit">Gilgit</option><option value="skardu">Skardu</option>
                  </select>
                </div>}
              </div>
              <button type="submit" className="w-full h-10 rounded-lg bg-akrsp-deep text-white text-sm font-medium hover:bg-akrsp-deep/90">Create Account</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}