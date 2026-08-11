import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projects } from '@/lib/dataService';
import { getThematic, STATUS_OPTIONS, getStage } from '@/lib/constants';
import { MapContainer, TileLayer, Marker, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, MapPin, Users, Home, Wallet, Phone, Calendar, Map as MapIcon, ChevronRight, ChevronLeft } from 'lucide-react';

const pinIcon = (color) => L.divIcon({ html: `<div class="akrsp-marker akrsp-marker-selected"><span class="akrsp-marker-dot" style="background:${color}"></span></div>`, className:'akrsp-divicon', iconSize:[26,26], iconAnchor:[13,13] });

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [imgIdx, setImgIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const project = useMemo(() => projects.get(id), [id]);

  useEffect(() => {
    setImgIdx(0);
    setImgError(false);
  }, [project?.id]);

  if (!project) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-stone-500">Project not found.</p>
        <Link to="/projects" className="text-akrsp-deep text-sm underline mt-2 inline-block">← Back to Directory</Link>
      </div>
    );
  }

  const t = getThematic(project.thematic_area);
  const status = STATUS_OPTIONS.find(s => s.id === project.status);
  const stage = getStage(project.pipeline_stage);
  const imgs = Array.isArray(project.images) && project.images.length ? project.images : [];
  const activeImage = imgs[imgIdx] || null;

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <button onClick={()=>navigate(-1)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-akrsp-deep mb-4"><ArrowLeft size={15}/> Back</button>

      {/* Hero gallery */}
      <div className="rounded-xl overflow-hidden border border-border mb-5 bg-stone-100">
        {activeImage && !imgError ? (
          <div className="relative">
            <img src={activeImage} className="w-full h-64 md:h-80 object-cover" alt={project.title} onError={() => setImgError(true)} />
            {imgs.length > 1 && <>
              <button onClick={()=>setImgIdx(i=>(i-1+imgs.length)%imgs.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"><ChevronLeft size={18}/></button>
              <button onClick={()=>setImgIdx(i=>(i+1)%imgs.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"><ChevronRight size={18}/></button>
            </>}
          </div>
        ) : (
          <div className="h-48 md:h-64 flex items-center justify-center" style={{background:`linear-gradient(135deg, ${t.color}, ${t.color}aa)`}}>
            <MapPin className="text-white/80" size={48}/>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-[11px] px-2.5 py-1 rounded-full text-white" style={{background:t.color}}>{t.name}</span>
              <span className="text-[11px] px-2.5 py-1 rounded-full" style={{background:status.color+'18', color:status.color}}>{project.status}</span>
              {project.is_bridge_project && (
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 text-white font-medium flex items-center gap-1">
                  🌉 Bridge Project
                </span>
              )}
              <span className="text-[11px] text-muted-foreground">{project.site_id}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-semibold text-akrsp-deep leading-tight">{project.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{project.description_short}</p>
          </div>

          <div className="bg-white rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold text-akrsp-deep mb-2">Overview</h3>
            <p className="text-sm text-stone-600 leading-relaxed">{project.description_long}</p>
          </div>

          <div className="bg-white rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold text-akrsp-deep mb-2">Coverage</h3>
            <p className="text-sm text-stone-600">{project.coverage}</p>
            <div className="mt-3 flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Pipeline stage:</span>
              <span className="px-2 py-0.5 rounded-full bg-akrsp-light text-akrsp-deep font-medium">{stage.label}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold text-akrsp-deep mb-3">Key Facts</h3>
            <div className="space-y-2.5">
              <Row icon={MapPin} label="Location" value={`${project.village}, ${project.district}`}/>
              <Row icon={Calendar} label="Year" value={project.year}/>
              <Row icon={Users} label="Beneficiaries" value={project.beneficiaries.toLocaleString()}/>
              <Row icon={Home} label="Households" value={project.households.toLocaleString()}/>
              <Row icon={Wallet} label="Budget" value={`₨${project.budget.toLocaleString()}`}/>
              <Row icon={Phone} label="Focal Person" value={project.focal_person}/>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold text-akrsp-deep mb-2">Location</h3>
            <div className="h-40 rounded-lg overflow-hidden border border-border">
              <MapContainer center={[project.latitude, project.longitude]} zoom={11} className="w-full h-full" style={{background:'#e8efe9'}}>
                <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution="OpenTopoMap"/>
                {project.zones?.map((z, i) => (
                  <Polygon key={i} positions={z.coordinates} pathOptions={{ color: t.color, fillColor: t.color, fillOpacity: 0.25, weight: 2 }} />
                ))}
                <Marker position={[project.latitude, project.longitude]} icon={pinIcon(t.color)}/>
              </MapContainer>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground mt-2">Lat {project.latitude.toFixed(5)}, Lng {project.longitude.toFixed(5)}</div>
            <button onClick={()=>navigate(`/map?flyto=${project.id}`)} className="w-full mt-3 h-9 rounded-lg bg-akrsp-deep text-white text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-akrsp-deep/90"><MapIcon size={14}/> View on Map / Fly to Site</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-xs text-muted-foreground"><Icon size={13}/> {label}</span>
      <span className="text-xs font-medium text-akrsp-deep text-right">{value}</span>
    </div>
  );
}