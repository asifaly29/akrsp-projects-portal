import React, { useState, useMemo } from 'react';
import { useAppAuth } from '@/lib/AppAuth';
import { users } from '@/lib/dataService';
import { DISTRICTS } from '@/lib/constants';
import { UserPlus, Trash2, Shield, MapPin, X, Search, Pencil, Save, Power } from 'lucide-react';

export default function Team() {
  const { user: me } = useAppAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'gm', districts: ['Gilgit'], status: 'active' });
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [tick, setTick] = useState(0);
  const list = useMemo(() => users.list(), [tick]);

  const openCreate = () => {
    setEditingId(null);
    setError('');
    setForm({ name: '', email: '', password: '', role: 'gm', districts: ['Gilgit'], status: 'active' });
    setShowForm(true);
  };

  const openEdit = (u) => {
    setEditingId(u.id);
    setError('');
    setForm({
      name: u.name || '',
      email: u.email || '',
      password: '',
      role: u.role || 'gm',
      districts: u.role === 'admin' ? DISTRICTS.map(d => d.id) : (u.districts || []),
      status: u.status || 'active',
    });
    setShowForm(true);
  };

  const submit = (e) => {
    e.preventDefault(); setError('');
    try {
      if (form.role === 'gm' && (!form.districts || form.districts.length === 0)) {
        throw new Error('GM accounts must have at least one district assigned.');
      }
      if (editingId) {
        const current = list.find(u => u.id === editingId);
        if (current && current.email !== form.email && list.find(u => u.email.toLowerCase() === form.email.toLowerCase())) {
          throw new Error('Email already registered.');
        }
        users.update(editingId, { ...form, districts: form.role === 'admin' ? DISTRICTS.map(d => d.id) : form.districts });
      } else {
        users.create({ ...form, districts: form.role === 'admin' ? DISTRICTS.map(d => d.id) : form.districts });
      }
      setForm({ name: '', email: '', password: '', role: 'gm', districts: ['Gilgit'], status: 'active' });
      setShowForm(false); setEditingId(null); setTick(t => t + 1);
    } catch (err) { setError(err.message); }
  };

  const deactivate = (u) => {
    if (u.id === me.id) return;
    if (window.confirm(`Deactivate ${u.name}? This will block that user's login.`)) {
      users.update(u.id, { status: 'inactive' });
      setTick(t => t + 1);
    }
  };

  const activate = (u) => {
    if (u.id === me.id) return;
    users.update(u.id, { status: 'active' });
    setTick(t => t + 1);
  };

  const filtered = list.filter(u => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    const districtMatch = (u.districts || []).some(d => d.toLowerCase().includes(q));
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || districtMatch;
  });

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-akrsp-deep">Team Accounts</h2>
          <p className="text-xs text-muted-foreground">Manage admin & regional manager accounts</p>
        </div>
        <button onClick={openCreate} className="h-9 px-3 rounded-lg bg-akrsp-deep text-white text-sm font-medium flex items-center gap-1.5 hover:bg-akrsp-deep/90"><UserPlus size={15}/> Create Account</button>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm p-3">
        <div className="flex items-center gap-2 max-w-md">
          <Search size={15} className="text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or district" className="w-full h-9 px-3 rounded-lg border border-border text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Assigned Districts</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created Date</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3"><div className="flex items-center gap-2">
                  {u.avatar ? <img src={u.avatar} className="w-7 h-7 rounded-full object-cover"/> :
                  <div className="w-7 h-7 rounded-full bg-akrsp-light flex items-center justify-center text-[10px] font-bold text-akrsp-deep">{u.name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div>}
                  <span className="font-medium text-akrsp-deep text-xs">{u.name}</span>
                </div></td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3"><span className="text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 w-fit" style={{background: u.role==='admin'?'#C9A24B22':'#11302322', color: u.role==='admin'?'#B8860B':'#113023'}}><Shield size={10}/> {u.role}</span></td>
                <td className="px-4 py-3 text-xs">{u.role === 'admin' ? 'All districts' : <span className="flex flex-wrap gap-1">{(u.districts || []).map(d => <span key={d} className="rounded-full bg-stone-100 px-2 py-0.5 border border-stone-200">{d}</span>)}</span>}</td>
                <td className="px-4 py-3"><span className={`text-[10px] px-2 py-0.5 rounded-full ${u.status==='active'?'bg-emerald-50 text-emerald-700':'bg-stone-100 text-stone-600'}`}>{u.status}</span></td>
                <td className="px-4 py-3 text-xs text-stone-500">{u.created_date ? new Date(u.created_date).toLocaleDateString() : '—'}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(u)} className="p-1.5 rounded hover:bg-muted text-akrsp-deep" title="Edit"><Pencil size={14}/></button>
                    {u.id !== me.id && (
                      u.status === 'active'
                        ? <button onClick={() => deactivate(u)} className="p-1.5 rounded hover:bg-amber-50 text-amber-700" title="Deactivate"><Power size={14}/></button>
                        : <button onClick={() => activate(u)} className="p-1.5 rounded hover:bg-emerald-50 text-emerald-700" title="Activate"><Power size={14}/></button>
                    )}
                    {u.id !== me.id && <button onClick={()=>users.remove(u.id)} className="text-destructive hover:bg-destructive/5 p-1.5 rounded" title="Remove"><Trash2 size={14}/></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={()=>setShowForm(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-5" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-akrsp-deep">{editingId ? 'Edit Account' : 'Create Account'}</h3>
              <button onClick={()=>setShowForm(false)}><X size={18} className="text-muted-foreground"/></button>
            </div>
            {error && <div className="mb-3 text-xs text-destructive bg-destructive/5 px-3 py-2 rounded-lg">{error}</div>}
            <form onSubmit={submit} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div><label className="text-xs text-akrsp-deep">Name</label><input required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
                <div><label className="text-xs text-akrsp-deep">Email</label><input type="email" required value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
                {!editingId && <div><label className="text-xs text-akrsp-deep">Password</label><input type="password" required value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>}
                <div><label className="text-xs text-akrsp-deep">Role</label>
                  <select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value, districts: e.target.value === 'admin' ? DISTRICTS.map(d=>d.id) : f.districts}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
                    <option value="admin">Admin</option><option value="gm">GM</option>
                  </select>
                </div>
                <div><label className="text-xs text-akrsp-deep">Status</label>
                  <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
                    <option value="active">Active</option><option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {form.role === 'gm' && (
                <div className="border border-border rounded-xl p-3 bg-stone-50">
                  <label className="text-xs font-semibold text-akrsp-deep">Assigned Districts</label>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                    {DISTRICTS.map(d => (
                      <label key={d.id} className="flex items-center gap-2 text-xs text-stone-700">
                        <input type="checkbox" checked={(form.districts || []).includes(d.id)} onChange={e => {
                          const next = e.target.checked
                            ? [...(form.districts || []), d.id]
                            : (form.districts || []).filter(x => x !== d.id);
                          setForm(f => ({ ...f, districts: next }));
                        }} className="w-4 h-4" />
                        {d.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={()=>setShowForm(false)} className="h-9 px-4 rounded-lg border border-border text-sm">Cancel</button>
                <button type="submit" className="h-9 px-4 rounded-lg bg-akrsp-deep text-white text-sm font-medium"><Save size={14} className="inline mr-1"/>{editingId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}