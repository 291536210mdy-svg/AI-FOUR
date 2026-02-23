import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Task, QuadrantId, QUADRANTS } from '../types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';
import { cn } from '../lib/utils';

interface QuadrantColumnProps {
  id: QuadrantId;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleDone: (id: string) => void;
  onAdd: (quadrantId: QuadrantId) => void;
}

export function QuadrantColumn({ id, tasks, onEdit, onDelete, onToggleDone, onAdd }: QuadrantColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  const info = QUADRANTS[id];

  return (
    <div 
      ref={setNodeRef}
      className={cn(
        "flex flex-col h-full rounded-xl border transition-colors duration-200 bg-gray-50/50",
        isOver ? "border-indigo-400 bg-indigo-50/30 ring-2 ring-indigo-200 ring-opacity-50" : "border-gray-200/60"
      )}
    >
      {/* Header */}
      <div className={cn("px-4 py-3 border-b border-gray-100 flex items-center justify-between", info.bg)}>
        <div className="flex items-center gap-2">
          <h2 className={cn("font-semibold text-sm uppercase tracking-wider", info.color)}>
            {info.title}
          </h2>
          <span className="text-xs font-medium text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-100 shadow-sm">
            {tasks.length}
          </span>
        </div>
        <button 
          onClick={() => onAdd(id)}
          className="p-1 text-gray-400 hover:text-gray-700 hover:bg-white/80 rounded-md transition-all"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Description */}
      <div className="px-4 py-2 bg-white/50 border-b border-gray-50">
        <p className="text-[10px] uppercase font-medium text-gray-400 tracking-wide">
          {info.description}
        </p>
      </div>

      {/* Task List */}
      <div className="flex-1 p-3 overflow-y-auto min-h-[200px] space-y-3 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        {tasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-300 text-sm italic pb-10">
            <p>No tasks yet</p>
            <button 
              onClick={() => onAdd(id)}
              className="mt-2 text-xs text-indigo-500 hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Add one?
            </button>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onEdit={onEdit} 
              onDelete={onDelete}
              onToggleDone={onToggleDone}
            />
          ))
        )}
      </div>
    </div>
  );
}
