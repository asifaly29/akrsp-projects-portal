import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { seedIfEmpty, auth } from '@/lib/dataService';
import { MapPin, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

const DEMO = [
  { email: 'admin@akrsp.org', pw: 'admin123', label: 'Admin · Head Office' },
  { email: 'gm.gilgit@akrsp.org', pw: 'gilgit123', label: 'GM · Gilgit Region' },
  { email: 'gm.skardu@akrsp.org', pw: 'skardu123', label: 'GM · Skardu Region' },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAppAuth();
  const navigate = useNavigate();

  React.useEffect(() => { seedIfEmpty(); }, []);

  const submit = (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const u = login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quick = (d) => { setEmail(d.email); setPassword(d.pw); };

  return (
    <div className="min-h-screen flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-akrsp-deep text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #C9A24B 0, transparent 40%), radial-gradient(circle at 80% 70%, #E1F5E7 0, transparent 35%)' }} />
        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-akrsp-gold flex items-center justify-center font-bold text-akrsp-deep text-xl">A</div>
          <div>
            <div className="font-semibold tracking-wide">AKRSP</div>
            <div className="text-[11px] text-white/60">Aga Khan Rural Support Programme</div>
          </div>
        </div>
        <div className="relative">
          <h1 className="text-3xl font-semibold leading-tight mb-3">Multi-Portal Projects<br />Intelligence Dashboard</h1>
          <p className="text-white/70 text-sm max-w-md">Geospatial command center for rural development across Gilgit-Baltistan — tracking impact across districts, thematic areas, and communities since 1982.</p>
          <div className="flex items-center gap-2 mt-6 text-akrsp-gold text-xs">
            <MapPin size={14} /> Gilgit · Skardu · Chitral · Diamer · Sindh
          </div>
        </div>
        <div className="relative text-[11px] text-white/40">Build Partner: AI Geo Navigators</div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-akrsp-light">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-lg bg-akrsp-deep flex items-center justify-center font-bold text-akrsp-gold text-lg">A</div>
            <div className="font-semibold text-akrsp-deep">AKRSP Dashboard</div>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-stone-200 p-8">
            <h2 className="text-lg font-semibold text-akrsp-deep">Sign in</h2>
            <p className="text-xs text-muted-foreground mb-5">Access your regional portal</p>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-akrsp-deep">Email</label>
                <div className="relative mt-1">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" placeholder="you@akrsp.org" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-akrsp-deep">Password</label>
                <div className="relative mt-1">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20" placeholder="••••••••" />
                </div>
              </div>
              {error && <div className="text-xs text-destructive bg-destructive/5 px-3 py-2 rounded-lg">{error}</div>}
              <button type="submit" disabled={loading}
                className="w-full h-10 rounded-lg bg-akrsp-deep text-white text-sm font-medium hover:bg-akrsp-deep/90 flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
                {loading ? 'Signing in…' : <>Sign in <ArrowRight size={15} /></>}
              </button>
            </form>
            <div className="mt-6 pt-5 border-t border-border">
              <div className="text-[11px] font-medium text-muted-foreground mb-2">Quick demo access</div>
              <div className="space-y-1.5">
                {DEMO.map(d => (
                  <button key={d.email} onClick={() => quick(d)}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-lg border border-border hover:border-akrsp-gold hover:bg-akrsp-light transition-colors">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={14} className="text-akrsp-gold" />
                      <div>
                        <div className="text-xs font-medium text-akrsp-deep">{d.label}</div>
                        <div className="text-[10px] text-muted-foreground">{d.email}</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground">Click to fill</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}