import React, { useState } from 'react';
import { useAppAuth } from '@/lib/AppAuth';
import { auth } from '@/lib/dataService';
import { Save, Camera, CheckCircle2, Lock } from 'lucide-react';

export default function Profile() {
  const { user, updateMe } = useAppAuth();
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleAvatar = (file) => {
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const saveProfile = (e) => {
    e.preventDefault(); setError(''); setMsg('');
    updateMe({ name, avatar });
    setMsg('Profile updated.');
    setTimeout(()=>setMsg(''), 2000);
  };

  const changePw = (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try {
      auth.changePassword(oldPw, newPw);
      setMsg('Password changed.');
      setOldPw(''); setNewPw('');
      setTimeout(()=>setMsg(''), 2000);
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-5">
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-2.5 text-sm flex items-center gap-2"><CheckCircle2 size={15}/> {msg}</div>}
      {error && <div className="bg-destructive/5 border border-destructive/20 text-destructive rounded-lg px-4 py-2.5 text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-border shadow-sm p-5">
        <h2 className="text-sm font-semibold text-akrsp-deep mb-4">Profile</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              {avatar ? <img src={avatar} className="w-20 h-20 rounded-full object-cover ring-2 ring-akrsp-gold/40"/> :
                <div className="w-20 h-20 rounded-full bg-akrsp-light flex items-center justify-center text-2xl font-bold text-akrsp-deep">{name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div>}
              <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-akrsp-deep text-white flex items-center justify-center cursor-pointer border-2 border-white">
                <Camera size={13}/>
                <input type="file" accept="image/*" className="hidden" onChange={e=>e.target.files[0]&&handleAvatar(e.target.files[0])}/>
              </label>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
              <div className="text-[11px] text-muted-foreground capitalize">{user.role}{user.region?` · ${user.region} region`:''}</div>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-akrsp-deep">Display Name</label>
            <input value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-akrsp-deep/20"/>
          </div>
          <button type="submit" className="h-10 px-4 rounded-lg bg-akrsp-deep text-white text-sm font-medium flex items-center gap-2 hover:bg-akrsp-deep/90"><Save size={15}/> Save Changes</button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm p-5">
        <h2 className="text-sm font-semibold text-akrsp-deep mb-4 flex items-center gap-2"><Lock size={15}/> Change Password</h2>
        <form onSubmit={changePw} className="space-y-3">
          <div><label className="text-xs text-akrsp-deep">Current Password</label><input type="password" required value={oldPw} onChange={e=>setOldPw(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
          <div><label className="text-xs text-akrsp-deep">New Password</label><input type="password" required value={newPw} onChange={e=>setNewPw(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm"/></div>
          <button type="submit" className="h-10 px-4 rounded-lg border border-border text-sm font-medium text-akrsp-deep hover:bg-muted">Update Password</button>
        </form>
      </div>
    </div>
  );
}