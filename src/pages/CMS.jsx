import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { projects } from '@/lib/dataService';
import { THEMATIC_AREAS, STATUS_OPTIONS, DISTRICTS, PIPELINE_STAGES } from '@/lib/constants';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Save, MapPin, X, Plus, CheckCircle2 } from 'lucide-react';

const pickIcon = L.divIcon({ html: '<div class="akrsp-marker"><span class="akrsp-marker-dot" style="background:#C9A24B"></span></div>', className:'akrsp-divicon', iconSize:[26,26], iconAnchor:[13,13] });

function ClickLayer({ onPick }) {
  useMapEvents({ click(e){ onPick(e.latlng); } });
  return null;
}

export default function CMS() {
  const { user } = useAppAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = id ? projects.get(id) : null;

  const districtOpts = user.role === 'gm' ? DISTRICTS.filter(d => d.region === user.region) : DISTRICTS;

  const [form, setForm] = useState(() => editing ? { ...editing } : {
    title:'', description_short:'', description_long:'', thematic_area: THEMATIC_AREAS[0].id,
    district: districtOpts[0]?.id || '', village:'', status:'Ongoing', year: new Date().getFullYear(),
    budget:0, beneficiaries:0, households:0, coverage:'', focal_person:'', latitude: 35.9, longitude:74.3,
    pipeline_stage:'identification', images:[],
  });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));

  const handleImages = (files) => {
    const imgs = [...files].slice(0,5).map(f => URL.createObjectURL(f));
    set('images', [...(form.images||[]), ...imgs]);
  };

  const submit = (e) => {
    e.preventDefault();
    setError(''); setSaved(false);
    try {
      if (user.role === 'gm' && !districtOpts.find(d => d.id === form.district)) {
        throw new Error('You can only create projects in your assigned region.');
      }
      if (editing) {
        projects.update(editing.id, form, user);
      } else {
        projects.create(form, user);
      }
      setSaved(true);
      setTimeout(() => navigate('/projects'), 900);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-akrsp-deep">{editing ? 'Edit Project' : 'Add New Project'}</h2>
        <p className="text-xs text-muted-foreground">{editing ? editing.site_id : 'CMS · Create a new project record'}</p>
      </div>

      {saved && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
          <CheckCircle2 size={16}/> Project saved successfully.
        </div>
      )}
      {error && <div className="mb-4 bg-destructive/5 border border-destructive/20 text-destructive rounded-lg px-4 py-3 text-sm">{error}</div>}

      <form onSubmit={submit} className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Project Title *</label>
            <input required value={form.title} onChange={e=>set('title',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Short Description</label>
            <input value={form.description_short} onChange={e=>set('description_short',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Long Description</label>
            <textarea rows={3} value={form.description_long} onChange={e=>set('description_long',e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Thematic Area</label>
            <select value={form.thematic_area} onChange={e=>set('thematic_area',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {THEMATIC_AREAS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">District {user.role==='gm' && <span className="text-muted-foreground">(your region only)</span>}</label>
            <select value={form.district} onChange={e=>set('district',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {districtOpts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Village</label>
            <input value={form.village} onChange={e=>set('village',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Status</label>
            <select value={form.status} onChange={e=>set('status',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {STATUS_OPTIONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Year</label>
            <input type="number" value={form.year} onChange={e=>set('year',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Pipeline Stage</label>
            <select value={form.pipeline_stage} onChange={e=>set('pipeline_stage',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm">
              {PIPELINE_STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Budget (PKR)</label>
            <input type="number" value={form.budget} onChange={e=>set('budget',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Beneficiaries</label>
            <input type="number" value={form.beneficiaries} onChange={e=>set('beneficiaries',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Households</label>
            <input type="number" value={form.households} onChange={e=>set('households',Number(e.target.value))} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Focal Person</label>
            <input value={form.focal_person} onChange={e=>set('focal_person',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-akrsp-deep">Coverage</label>
            <input value={form.coverage} onChange={e=>set('coverage',e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm" />
          </div>
        </div>

        {/* Coordinate picker */}
        <div>
          <label className="text-xs font-medium text-akrsp-deep">Project Coordinates — click map or enter manually</label>
          <div className="mt-1 flex flex-col md:flex-row gap-3">
            <div className="flex-1 h-56 rounded-lg overflow-hidden border border-border">
              <MapContainer center={[form.latitude, form.longitude]} zoom={9} className="w-full h-full" style={{background:'#e8efe9'}}>
                <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution="OpenTopoMap" />
                <Marker position={[form.latitude, form.longitude]} icon={pickIcon} />
                <ClickLayer onPick={(ll)=>{ set('latitude',Number(ll.lat.toFixed(5))); set('longitude',Number(ll.lng.toFixed(5))); }} />
              </MapContainer>
            </div>
            <div className="flex gap-2 md:flex-col md:w-32">
              <div className="flex-1">
                <label className="text-[10px] text-muted-foreground">Latitude</label>
                <input type="number" step="0.0001" value={form.latitude} onChange={e=>set('latitude',Number(e.target.value))} className="w-full h-9 px-2 rounded-lg border border-border text-xs" />
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-muted-foreground">Longitude</label>
                <input type="number" step="0.0001" value={form.longitude} onChange={e=>set('longitude',Number(e.target.value))} className="w-full h-9 px-2 rounded-lg border border-border text-xs" />
              </div>
            </div>
          </div>
        </div>

        {/* Image upload (simulated — pre-marked for CloudinaryJS later) */}
        <div>
          <label className="text-xs font-medium text-akrsp-deep">Project Images <span className="text-muted-foreground">(simulated upload)</span></label>
          <div className="mt-1 grid grid-cols-5 gap-2">
            {(form.images||[]).map((src,i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border">
                <img src={src} className="w-full h-full object-cover" alt="" />
                <button type="button" onClick={()=>set('images',form.images.filter((_,j)=>j!==i))} className="absolute top-1 right-1 w-5 h-5 rounded bg-black/50 text-white flex items-center justify-center"><X size={11}/></button>
              </div>
            ))}
            <label className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-akrsp-gold hover:bg-akrsp-light text-muted-foreground">
              <Plus size={20} />
              <input type="file" accept="image/*" multiple className="hidden" onChange={e=>e.target.files&&handleImages(e.target.files)} />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <button type="button" onClick={()=>navigate('/projects')} className="h-10 px-4 rounded-lg border border-border text-sm text-akrsp-deep hover:bg-muted">Cancel</button>
          <button type="submit" className="h-10 px-5 rounded-lg bg-akrsp-deep text-white text-sm font-medium hover:bg-akrsp-deep/90 flex items-center gap-2"><Save size={15}/> {editing?'Update Project':'Save Project'}</button>
        </div>
      </form>
    </div>
  );
}