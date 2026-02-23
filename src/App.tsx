import React, { useState, useMemo } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  useSensor, 
  useSensors, 
  PointerSensor, 
  KeyboardSensor,
  DragStartEvent,
  DragEndEvent,
  closestCorners
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Task, QuadrantId, QUADRANTS } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { QuadrantColumn } from './components/QuadrantColumn';
import { TaskModal } from './components/TaskModal';
import { TaskCard } from './components/TaskCard';
import { Plus, Search, Trash2, LayoutGrid } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  // State
  const [tasks, setTasks] = useLocalStorage<Task[]>('eh_tasks_v1', []);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultQuadrant, setDefaultQuadrant] = useState<QuadrantId>('q1');
  const [activeId, setActiveId] = useState<string | null>(null);

  // Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Prevent accidental drags when clicking buttons
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Actions
  const handleAddTask = (quadrantId: QuadrantId = 'q1') => {
    setEditingTask(null);
    setDefaultQuadrant(quadrantId);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (task: Task) => {
    if (editingTask) {
      setTasks(prev => prev.map(t => t.id === task.id ? task : t));
    } else {
      setTasks(prev => [...prev, task]);
    }
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleToggleDone = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear ALL tasks? This cannot be undone.')) {
      setTasks([]);
    }
  };

  // Drag & Drop Handlers
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const taskId = active.id as string;
      const newQuadrant = over.id as QuadrantId;
      
      // Only update if dropped in a valid quadrant
      if (Object.keys(QUADRANTS).includes(newQuadrant)) {
        setTasks(prev => prev.map(t => 
          t.id === taskId ? { ...t, quadrant: newQuadrant } : t
        ));
      }
    }
    
    setActiveId(null);
  };

  // Filtering & Sorting
  const filteredTasks = useMemo(() => {
    let result = tasks;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(query) || 
        t.description?.toLowerCase().includes(query) ||
        t.tag?.toLowerCase().includes(query)
      );
    }

    // Sort: Due date (asc), then Created At (desc)
    // Put done tasks at the bottom? Maybe. Let's stick to user req: due priority.
    return result.sort((a, b) => {
      // If one is done and other isn't, done goes to bottom
      if (a.done !== b.done) return a.done ? 1 : -1;

      // Due date sorting
      if (a.dueDate && b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (a.dueDate) return -1; // Has due date comes first
      if (b.dueDate) return 1;

      // Created At sorting
      return b.createdAt - a.createdAt;
    });
  }, [tasks, searchQuery]);

  const getTasksByQuadrant = (qid: QuadrantId) => {
    return filteredTasks.filter(t => t.quadrant === qid);
  };

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
              <LayoutGrid size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">
              AI/数字化任务四象限
            </h1>
          </div>

          <div className="flex-1 max-w-md">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 sm:text-sm transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleClearAll}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Clear All Tasks"
            >
              <Trash2 size={20} />
            </button>
            <button
              onClick={() => handleAddTask()}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-sm transition-all active:scale-95"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">New Task</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DndContext 
          sensors={sensors} 
          collisionDetection={closestCorners} 
          onDragStart={handleDragStart} 
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[calc(100vh-8rem)] min-h-[600px]">
            {(Object.keys(QUADRANTS) as QuadrantId[]).map((qid) => (
              <div key={qid} className="h-full min-h-[300px]">
                <QuadrantColumn
                  id={qid}
                  tasks={getTasksByQuadrant(qid)}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onToggleDone={handleToggleDone}
                  onAdd={handleAddTask}
                />
              </div>
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="w-[300px]"> {/* Fixed width for overlay to match card look */}
                <TaskCard 
                  task={activeTask} 
                  onEdit={() => {}} 
                  onDelete={() => {}} 
                  onToggleDone={() => {}}
                  isOverlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
        defaultQuadrant={defaultQuadrant}
      />
    </div>
  );
}
