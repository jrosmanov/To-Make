import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Sparkles, 
  LayoutDashboard, 
  Settings, 
  LogOut,
  Search,
  Bell
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from './lib/utils';

interface Task {
  id: number;
  title: string;
  completed: boolean;
  category?: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [aiSuggesting, setAiSuggesting] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    } finally {
      setLoading(false);
    }
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now(),
      title: newTask,
      completed: false,
      category: 'General'
    };
    setTasks([task, ...tasks]);
    setNewTask('');
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const getAiSuggestion = async () => {
    setAiSuggesting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Suggest 3 productive tasks for a developer today. Keep them short and professional. Return as a simple list.",
      });
      
      const suggestion = response.text || "Plan your next feature, Review code, Update documentation";
      const suggestedTasks = suggestion.split('\n')
        .filter(t => t.trim())
        .map((t, i) => ({
          id: Date.now() + i,
          title: t.replace(/^\d+\.\s*/, '').trim(),
          completed: false,
          category: 'AI Suggestion'
        }));
      
      setTasks([...suggestedTasks, ...tasks]);
    } catch (err) {
      console.error("AI Suggestion failed", err);
    } finally {
      setAiSuggesting(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2 text-indigo-600 mb-8">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <LayoutDashboard size={20} />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900">TaskHub</span>
          </div>

          <nav className="space-y-1">
            <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
            <NavItem icon={<Bell size={18} />} label="Notifications" />
            <NavItem icon={<Settings size={18} />} label="Settings" />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <button className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors w-full">
            <LogOut size={18} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-0 rounded-xl transition-all text-sm"
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
              CO
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-display font-bold text-slate-900 mb-1">Welcome back!</h1>
                <p className="text-slate-500">You have {tasks.filter(t => !t.completed).length} tasks remaining for today.</p>
              </div>
              <button 
                onClick={getAiSuggestion}
                disabled={aiSuggesting}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors font-medium disabled:opacity-50"
              >
                <Sparkles size={18} className={aiSuggesting ? "animate-pulse" : ""} />
                {aiSuggesting ? "Thinking..." : "AI Suggestions"}
              </button>
            </div>

            {/* Add Task Form */}
            <form onSubmit={addTask} className="mb-8">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a new task..." 
                  className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                />
                <button 
                  type="submit"
                  className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2 shadow-lg shadow-indigo-200"
                >
                  <Plus size={20} />
                  Add Task
                </button>
              </div>
            </form>

            {/* Task List */}
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <div className="text-center py-12 text-slate-400">Loading tasks...</div>
                ) : tasks.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">No tasks yet. Add one above!</div>
                ) : (
                  tasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={cn(
                        "group flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-200 hover:shadow-sm transition-all",
                        task.completed && "bg-slate-50/50"
                      )}
                    >
                      <button 
                        onClick={() => toggleTask(task.id)}
                        className={cn(
                          "shrink-0 transition-colors",
                          task.completed ? "text-indigo-600" : "text-slate-300 group-hover:text-slate-400"
                        )}
                      >
                        {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-medium text-slate-900 truncate transition-all",
                          task.completed && "text-slate-400 line-through"
                        )}>
                          {task.title}
                        </p>
                        {task.category && (
                          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                            {task.category}
                          </span>
                        )}
                      </div>

                      <button 
                        onClick={() => deleteTask(task.id)}
                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <a 
      href="#" 
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all",
        active 
          ? "bg-indigo-50 text-indigo-600" 
          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
      )}
    >
      {icon}
      {label}
    </a>
  );
}
