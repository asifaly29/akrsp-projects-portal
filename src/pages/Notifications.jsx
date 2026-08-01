import React, { useState, useMemo } from 'react';
import { notifications } from '@/lib/dataService';
import { Bell, CheckCheck, CircleDot } from 'lucide-react';

export default function Notifications() {
  const [tick, setTick] = useState(0);
  const list = useMemo(() => notifications.list(), [tick]);
  const unread = list.filter(n => !n.read).length;

  const fmtDate = (d) => new Date(d).toLocaleString('en-GB', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-akrsp-deep">Notifications</h2>
          <p className="text-xs text-muted-foreground">{unread} unread</p>
        </div>
        {unread > 0 && (
          <button onClick={()=>{notifications.markAllRead(); setTick(t=>t+1);}} className="h-9 px-3 rounded-lg border border-border text-sm text-akrsp-deep hover:bg-muted flex items-center gap-1.5"><CheckCheck size={15}/> Mark all read</button>
        )}
      </div>

      <div className="space-y-2">
        {list.length === 0 ? (
          <div className="bg-white rounded-xl border border-border p-12 text-center">
            <Bell className="mx-auto text-stone-300 mb-2" size={36}/>
            <p className="text-sm text-stone-500">No notifications yet.</p>
          </div>
        ) : list.map(n => (
          <div key={n.id} className={`bg-white rounded-xl border shadow-sm p-4 flex gap-3 ${n.read ? 'border-border opacity-70' : 'border-akrsp-gold/40'}`}>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${n.read ? 'bg-muted' : 'bg-akrsp-light'}`}>
              <CircleDot size={16} className={n.read ? 'text-muted-foreground' : 'text-akrsp-gold'}/>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-akrsp-deep">{n.title}</h3>
                {!n.read && <span className="w-2 h-2 rounded-full bg-akrsp-gold shrink-0"/>}
              </div>
              <p className="text-xs text-stone-500 mt-0.5">{n.body}</p>
              <div className="text-[10px] text-muted-foreground mt-1.5">{fmtDate(n.date)}</div>
            </div>
            {!n.read && <button onClick={()=>{notifications.markRead(n.id); setTick(t=>t+1);}} className="text-[11px] text-akrsp-deep hover:underline shrink-0 self-center">Mark read</button>}
          </div>
        ))}
      </div>
    </div>
  );
}