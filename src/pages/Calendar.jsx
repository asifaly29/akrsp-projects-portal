import React, { useMemo, useState } from 'react';
import { useAppAuth } from '@/lib/AppAuth';
import { calendar, projects } from '@/lib/dataService';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, ClipboardCheck, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function CalendarPage() {
  const { user } = useAppAuth();
  const navigate = useNavigate();
  const [monthCursor, setMonthCursor] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  const events = useMemo(() => calendar.list(user), [user]);
  const projectsById = useMemo(() => new Map(projects.all(user).map(p => [p.id, p])), [user]);

  const monthKey = `${monthCursor.getFullYear()}-${String(monthCursor.getMonth() + 1).padStart(2, '0')}`;
  const monthEvents = events.filter(evt => {
    const [y, m] = evt.date.slice(0, 7).split('-');
    return `${y}-${m}` === monthKey;
  });

  const daysInMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0).getDate();
  const firstDay = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1).getDay();
  const startOffset = firstDay;

  const dates = Array.from({ length: 42 }, (_, i) => {
    const dayNumber = i - startOffset + 1;
    const date = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), dayNumber);
    return date;
  });

  const selectedEvents = events.filter(evt => evt.date === selectedDate);

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-akrsp-deep">Calendar</h2>
          <p className="text-xs text-muted-foreground">Project activities, milestones, reviews and site events</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setMonthCursor(new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1))} className="p-2 rounded-lg border border-border hover:bg-muted"><ChevronLeft size={14} /></button>
          <div className="min-w-[150px] text-center text-sm font-semibold text-akrsp-deep">{monthNames[monthCursor.getMonth()]} {monthCursor.getFullYear()}</div>
          <button onClick={() => setMonthCursor(new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1))} className="p-2 rounded-lg border border-border hover:bg-muted"><ChevronRight size={14} /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(760px,1fr)_300px] gap-4">
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border bg-muted/40">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} className="text-center text-[10px] uppercase font-semibold text-stone-500 py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {dates.map((date, idx) => {
              const iso = date.toISOString().slice(0, 10);
              const currentMonth = date.getMonth() === monthCursor.getMonth();
              const dayEvents = events.filter(evt => evt.date === iso);
              const isSelected = selectedDate === iso;
              return (
                <button key={idx} onClick={() => setSelectedDate(iso)} className={`min-h-[105px] border-b border-r border-border p-2 text-left transition ${currentMonth ? 'bg-white' : 'bg-stone-50 text-stone-400'} ${isSelected ? 'ring-inset ring-2 ring-akrsp-gold' : ''}` }>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold">{date.getDate()}</span>
                    {dayEvents.length > 0 && <span className="w-2 h-2 rounded-full bg-akrsp-gold" />}
                  </div>
                  <div className="space-y-1 mt-2">
                    {dayEvents.slice(0, 2).map(evt => (
                      <div key={evt.id} className="rounded px-1.5 py-0.5 text-[9px] bg-akrsp-light text-akrsp-deep truncate border border-akrsp-gold/20">
                        {evt.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && <div className="text-[9px] text-stone-500">+{dayEvents.length - 2} more</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="bg-white rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Selected Date</div>
              <div className="text-sm font-semibold text-akrsp-deep">{new Date(selectedDate).toLocaleDateString(undefined, { weekday:'long', month:'long', day:'numeric', year:'numeric' })}</div>
            </div>
            <span className="w-9 h-9 rounded-lg bg-akrsp-light flex items-center justify-center text-akrsp-deep"><CalendarIcon size={16} /></span>
          </div>
          <div className="space-y-2">
            {selectedEvents.length === 0 && <div className="text-xs text-stone-500">No events scheduled</div>}
            {selectedEvents.map(evt => {
              const p = projectsById.get(evt.project_id);
              return (
                <button key={evt.id} onClick={() => {
                  if (p?.slug) navigate(`/projects/${p.slug}`);
                  else if (p?.id) navigate(`/projects/${p.id}`);
                }} className="w-full rounded-lg border border-border p-2.5 text-left hover:bg-muted/40">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-akrsp-deep">{evt.section}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-akrsp-gold/20 text-akrsp-deep">{evt.type}</span>
                  </div>
                  <div className="text-xs font-semibold text-akrsp-deep mt-1">{evt.title}</div>
                  <div className="mt-1 text-[10px] text-stone-500 flex items-center gap-1">
                    <Clock size={10} /> {evt.date}
                  </div>
                  {p && <div className="mt-1 text-[10px] text-stone-600 flex items-center gap-1"><MapPin size={10} /> {p.title}</div>}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
