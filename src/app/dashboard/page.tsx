
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { taskService } from '../../lib/taskService';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react'; 


function useRedirectIfLoggedOut() {
  const router = useRouter();
  const { isLoggedIn, initialize } = useAuthStore();
  
  useEffect(() => {
    initialize(); 
  }, [initialize]); 

  useEffect(() => {
    if (typeof isLoggedIn === 'boolean' && isLoggedIn === false) {
      router.push('/login');
    }
  }, [isLoggedIn, router]);
}

// ===============================
// 🧩 Main Dashboard Component
// ===============================
export default function TaskDashboard() {
  useRedirectIfLoggedOut(); 

  const router = useRouter();
  const { isLoggedIn, user, logout } = useAuthStore();
  
  type Task = {
    _id: string;
    title: string;
    description: string;
  };
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // 🆕 STATE FOR NEW TASK FORM
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState('');

  // 🆕 STATE FOR INLINE EDITING
  const [editingTask, setEditingTask] = useState<{ id: string, title: string, description: string } | null>(null);
  
  // ===============================
  // 📦 Fetch Tasks
  // ===============================
  const fetchTasks = async (query = {}) => {
    setLoading(true);
    try {
      const response = await taskService.getTasks(query); 
      setTasks(response.data.tasks || response.data);
    } catch (error: unknown) {
      const err = error as any;
      if (err?.response && err.response.status === 401) {
        logout();
        router.push('/login');
      }
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // ➕ Add New Task
  // ===============================
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      setAddError("Task title cannot be empty.");
      return;
    }

    setIsAdding(true);
    setAddError('');

    try {
      const taskData = {
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
      };

      const response = await taskService.createTask(taskData);
      const createdTask = response.data;

      setTasks((prevTasks) => [...prevTasks, createdTask]);
      setNewTaskTitle('');
      setNewTaskDescription('');
    } catch (error) {
      console.error("Error creating task:", error);
      setAddError("Failed to create task. Check API status.");
    } finally {
      setIsAdding(false);
    }
  };

  // ===============================
  // 🗑️ Delete Task
  // ===============================
  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task._id !== taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  // ===============================
  // ✏️ Edit / Update Task
  // ===============================
  const handleEditClick = (task: Task) => {
    setEditingTask({ id: task._id, title: task.title, description: task.description || '' });
  };
  
  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editingTask.title.trim()) return;

    try {
      const updateData = {
        title: editingTask.title.trim(),
        description: editingTask.description.trim(),
      };

      const response = await taskService.updateTask(editingTask.id, updateData);
      const updatedTask = response.data;

      setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
      setEditingTask(null);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  // ===============================
  // 🚪 Logout
  // ===============================
  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // ===============================
  // 🎯 Lifecycle
  // ===============================
  useEffect(() => {
    if (isLoggedIn) {
      fetchTasks({});
    }
  }, [isLoggedIn]);

  if (loading || !isLoggedIn) {
    return <div className="p-4 text-white bg-slate-900 min-h-screen">Authenticating...</div>; 
  }

  // ===============================
  // 🖼️ UI Layout
  // ===============================
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* === HEADER === */}
      <header className="flex justify-between items-center p-6 bg-gray-800 shadow-md">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center space-x-4">
          <span className="text-blue-300">
            Welcome, {user?.name || user?.email || 'User'}!
          </span>
          <button 
            onClick={handleLogout} 
            className="px-3 py-1 bg-red-600 rounded hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* === MAIN === */}
      <main className="p-6 max-w-4xl mx-auto">
        {/* === ADD TASK FORM === */}
        <div className="bg-slate-800 p-6 rounded-lg shadow-xl mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5"/> Add New Task
          </h2>
          <form onSubmit={handleAddTask} className="space-y-4">
            {addError && <p className="text-red-400 text-sm">{addError}</p>}
            <input
              type="text"
              placeholder="Task Title (e.g., 'Buy groceries')"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              required
              className="w-full p-3 bg-slate-700 border border-slate-600 rounded placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500"
            />
            <textarea
              placeholder="Task Description (Optional)"
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              rows={2}
              className="w-full p-3 bg-slate-700 border border-slate-600 rounded placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
            <button
              type="submit"
              disabled={isAdding}
              className="w-full py-3 bg-blue-600 rounded font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isAdding ? 'Adding...' : 'Create Task'}
            </button>
          </form>
        </div>

        {/* === TASK LIST === */}
        <h2 className="text-2xl font-bold mb-4">Your Tasks</h2>
        <div className="task-list space-y-3">
          {tasks.length > 0 ? (
            tasks.map((task: Task) => (
              <div key={task._id} className="p-4 bg-slate-800 border border-slate-700 rounded-md shadow-sm flex justify-between items-center">
                
                {/* Editable Section */}
                {editingTask && editingTask.id === task._id ? (
                  <form onSubmit={handleUpdateTask} className="flex-1 flex flex-col space-y-2">
                    <input
                      type="text"
                      value={editingTask.title}
                      onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                      className="p-1 bg-slate-700 border-b border-blue-500 text-lg font-bold"
                      required
                    />
                    <textarea
                      value={editingTask.description}
                      onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                      rows={1}
                      className="p-1 bg-slate-700 border-b border-blue-500 text-sm text-slate-400 resize-none"
                    />
                    <div className="flex gap-2 mt-2">
                      <button type="submit" className="flex items-center text-green-400 hover:text-green-500">
                        <Check className="w-5 h-5 mr-1" /> Save
                      </button>
                      <button type="button" onClick={() => setEditingTask(null)} className="flex items-center text-red-400 hover:text-red-500">
                        <X className="w-5 h-5 mr-1" /> Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex-1">
                    <p className="font-bold text-lg">{task.title}</p>
                    {task.description && <p className="text-sm text-slate-400 mt-1">{task.description}</p>}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2 ml-4 flex-shrink-0">
                  {editingTask?.id !== task._id && (
                    <>
                      <button 
                        onClick={() => handleEditClick(task)}
                        className="p-2 text-blue-400 hover:text-blue-500 transition-colors"
                        title="Edit Task"
                      >
                        <Edit2 className="w-5 h-5" /> 
                      </button>
                      <button 
                        onClick={() => handleDeleteTask(task._id)}
                        className="p-2 text-red-400 hover:text-red-500 transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-5 h-5" /> 
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400 p-4 bg-slate-800 rounded">
              You have no tasks. Use the form above to create your first task!
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
