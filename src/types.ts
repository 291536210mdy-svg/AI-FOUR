export type QuadrantId = 'q1' | 'q2' | 'q3' | 'q4';

export interface Task {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  dueDate?: string; // ISO date string
  quadrant: QuadrantId;
  done: boolean;
  createdAt: number; // Timestamp
}

export const QUADRANTS: Record<QuadrantId, { title: string; description: string; color: string; bg: string }> = {
  q1: { 
    title: '紧急且重要', 
    description: 'Do First', 
    color: 'text-red-600',
    bg: 'bg-red-50/50'
  },
  q2: { 
    title: '重要但不紧急', 
    description: 'Schedule', 
    color: 'text-blue-600',
    bg: 'bg-blue-50/50'
  },
  q3: { 
    title: '紧急且不重要', 
    description: 'Delegate', 
    color: 'text-amber-600',
    bg: 'bg-amber-50/50'
  },
  q4: { 
    title: '不紧急且不重要', 
    description: 'Eliminate', 
    color: 'text-slate-500',
    bg: 'bg-slate-50/50'
  },
};
