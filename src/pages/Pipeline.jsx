import React, { useMemo, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useAppAuth } from '@/lib/AppAuth';
import { projects } from '@/lib/dataService';
import { PIPELINE_STAGES, getThematic, STATUS_OPTIONS } from '@/lib/constants';
import { useNavigate } from 'react-router-dom';

export default function Pipeline() {
  const { user } = useAppAuth();
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const all = useMemo(() => projects.all(user), [user, tick]);

  const onDragEnd = (res) => {
    if (!res.destination || res.destination.droppableId === res.source.droppableId) return;
    const p = all.find(x => x.id === res.draggableId);
    if (p) { projects.update(p.id, { pipeline_stage: res.destination.droppableId }, user); setTick(t=>t+1); }
  };

  return (
    <div className="p-4 md:p-6 h-full overflow-x-auto">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-akrsp-deep">Project Pipeline</h2>
        <p className="text-xs text-muted-foreground">Drag cards across stages — Initiation → Completion</p>
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-3 min-w-max pb-4">
          {PIPELINE_STAGES.map(stage => {
            const stageItems = all.filter(p => p.pipeline_stage === stage.id);
            return (
              <Droppable key={stage.id} droppableId={stage.id}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="w-64 shrink-0 bg-muted/40 rounded-xl p-2.5 flex flex-col">
                    <div className="flex items-center justify-between mb-2 px-1">
                      <span className="text-xs font-semibold text-akrsp-deep">{stage.label}</span>
                      <span className="text-[10px] bg-white text-muted-foreground rounded-full px-1.5 py-0.5">{stageItems.length}</span>
                    </div>
                    <div className="space-y-2 min-h-[60px] flex-1">
                      {stageItems.map((p, i) => {
                        const t = getThematic(p.thematic_area);
                        return (
                          <Draggable key={p.id} draggableId={p.id} index={i}>
                            {(prov) => (
                              <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}
                                onClick={()=>navigate(`/projects/${p.slug || p.id}`)}
                                className="bg-white rounded-lg border border-border p-2.5 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="w-2 h-2 rounded-full" style={{background:t.color}}/>
                                  <span className="text-[9px] uppercase text-muted-foreground truncate">{t.name}</span>
                                </div>
                                <div className="text-xs font-medium text-akrsp-deep leading-tight mb-1.5 line-clamp-2">{p.title}</div>
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] text-muted-foreground">{p.district}</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{background:STATUS_OPTIONS.find(s=>s.id===p.status)?.color+'18',color:STATUS_OPTIONS.find(s=>s.id===p.status)?.color}}>{p.status}</span>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                      {stageItems.length === 0 && <div className="text-[10px] text-muted-foreground text-center py-3">Drop here</div>}
                    </div>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}