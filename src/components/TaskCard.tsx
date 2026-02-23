import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Task } from '../types';
import { GripVertical, Trash2, Edit2, Calendar, Tag, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '../lib/utils';
import { format, parseISO, isPast, isToday } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleDone: (id: string) => void;
  isOverlay?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete, onToggleDone, isOverlay }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
    disabled: isOverlay, // Disable dragging logic if this is the overlay itself
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  };

  const handleToggleDone = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleDone(task.id);
  };

  // Date formatting logic
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    return format(date, 'MMM d');
  };

  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate)) && !task.done;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative bg-white rounded-lg border border-gray-200 shadow-sm transition-all duration-200",
        isDragging ? "opacity-30" : "hover:shadow-md hover:border-gray-300",
        isOverlay && "opacity-100 shadow-xl rotate-2 scale-105 cursor-grabbing z-50",
        task.done && "bg-gray-50 opacity-75"
      )}
    >
      <div className="p-3 flex gap-3">
        {/* Drag Handle */}
        <div 
          {...attributes} 
          {...listeners}
          className={cn(
            "mt-1 text-gray-300 cursor-grab active:cursor-grabbing hover:text-gray-500 transition-colors touch-none",
            isOverlay && "cursor-grabbing"
          )}
        >
          <GripVertical size={18} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <button 
                onClick={handleToggleDone}
                className={cn(
                  "mt-0.5 shrink-0 transition-colors",
                  task.done ? "text-green-500" : "text-gray-300 hover:text-gray-500"
                )}
              >
                {task.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </button>
              <h3 className={cn(
                "font-medium text-gray-900 truncate leading-tight",
                task.done && "line-through text-gray-500"
              )}>
                {task.title}
              </h3>
            </div>
          </div>

          {task.description && (
            <p className={cn(
              "mt-1 text-xs text-gray-500 line-clamp-2 pl-7",
              task.done && "text-gray-400"
            )}>
              {task.description}
            </p>
          )}

          <div className="mt-3 flex items-center gap-3 pl-7">
            {task.dueDate && (
              <div className={cn(
                "flex items-center gap-1 text-xs",
                isOverdue ? "text-red-600 font-medium" : "text-gray-500"
              )}>
                <Calendar size={12} />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            )}
            
            {task.tag && (
              <div className="flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md font-medium">
                <Tag size={10} />
                <span>{task.tag}</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions - Visible on hover or if overlay */}
        <div className={cn(
          "flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
          isOverlay && "opacity-0" // Hide actions while dragging
        )}>
          <button 
            onClick={handleEdit}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
            title="Edit"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={handleDelete}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
