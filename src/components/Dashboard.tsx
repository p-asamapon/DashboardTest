import React, { useState, useEffect } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask, Task } from '../api/sheety';
import { StatusBadge, PriorityBadge } from './StatusBadge';
import { TaskModal } from './TaskModal';
import { Plus, LayoutGrid, List as ListIcon, RefreshCw, Trash2, Edit2, Factory } from 'lucide-react';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (error) {
      toast.error('Failed to load tasks from Google Sheets');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleSaveTask = async (taskData: Omit<Task, 'id'>) => {
    const loadingToast = toast.loading(editingTask ? 'Updating task...' : 'Creating task...');
    try {
      if (editingTask && editingTask.id) {
        await updateTask(editingTask.id, taskData);
        toast.success('Task updated successfully', { id: loadingToast });
      } else {
        await createTask(taskData);
        toast.success('Task created successfully', { id: loadingToast });
      }
      setIsModalOpen(false);
      loadTasks();
    } catch (error) {
      toast.error('Operation failed. Please try again.', { id: loadingToast });
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    const loadingToast = toast.loading('Deleting task...');
    try {
      await deleteTask(id);
      toast.success('Task deleted', { id: loadingToast });
      loadTasks();
    } catch (error) {
      toast.error('Failed to delete task', { id: loadingToast });
    }
  };

  const openNewModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const totalTasks = tasks.length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <Factory size={28} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Task Tracker</h1>
              <p className="text-slate-500 text-sm mt-1">Manage factory operations and office tasks directly from Google Sheets.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={loadTasks} 
              className="p-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 transition shadow-sm"
              title="Refresh Data"
            >
              <RefreshCw size={20} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={openNewModal}
              className="px-4 py-2 bg-primary hover:bg-blue-700 text-white rounded-lg shadow-sm font-medium flex items-center gap-2 transition"
            >
              <Plus size={18} /> New Task
            </button>
          </div>
        </div>

        {/* Metrics Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xl">
              {totalTasks}
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Tasks</p>
              <p className="text-xl font-bold text-slate-800">Assigned</p>
            </div>
          </div>
          <div className="glass p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xl">
              {completed}
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Completed</p>
              <p className="text-xl font-bold text-slate-800">Tasks</p>
            </div>
          </div>
          <div className="glass p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xl">
              {inProgress}
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">In Progress</p>
              <p className="text-xl font-bold text-slate-800">Active</p>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="glass rounded-xl overflow-hidden shadow-sm border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <h2 className="font-semibold text-lg">Current Assignments</h2>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <ListIcon size={18} />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutGrid size={18} />
              </button>
            </div>
          </div>

          <div className="p-0">
            {isLoading ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <RefreshCw size={32} className="animate-spin mb-4 text-primary" />
                <p>Syncing from Google Sheets...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <div className="inline-flex h-16 w-16 mb-4 items-center justify-center rounded-full bg-slate-100">
                  <Plus size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-1">No tasks found</h3>
                <p>Click "New Task" to create your first tracking record.</p>
              </div>
            ) : viewMode === 'list' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-500 text-sm border-b border-slate-200">
                      <th className="px-6 py-4 font-medium">Task</th>
                      <th className="px-6 py-4 font-medium">Department</th>
                      <th className="px-6 py-4 font-medium">Assignee</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium">Priority</th>
                      <th className="px-6 py-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {tasks.map(task => (
                      <tr key={task.id} className="hover:bg-slate-50/80 transition group">
                        <td className="px-6 py-4 font-medium text-slate-900">{task.taskName}</td>
                        <td className="px-6 py-4 text-slate-500 text-sm whitespace-nowrap">{task.department}</td>
                        <td className="px-6 py-4 text-slate-600 text-sm whitespace-nowrap">{task.assignee}</td>
                        <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={task.status} /></td>
                        <td className="px-6 py-4 whitespace-nowrap"><PriorityBadge priority={task.priority} /></td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button onClick={() => openEditModal(task)} className="p-1.5 text-slate-400 hover:text-primary bg-slate-50 hover:bg-white rounded transition mr-2" title="Edit">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => task.id && handleDelete(task.id)} className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-white rounded transition" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6 bg-slate-50">
                {tasks.map(task => (
                  <div key={task.id} className="glass p-5 flex flex-col hover:shadow-md transition bg-white">
                    <div className="flex justify-between items-start mb-3">
                      <PriorityBadge priority={task.priority} />
                      <div className="flex gap-1">
                        <button onClick={() => openEditModal(task)} className="p-1 text-slate-400 hover:text-primary transition"><Edit2 size={16} /></button>
                        <button onClick={() => task.id && handleDelete(task.id)} className="p-1 text-slate-400 hover:text-red-500 transition"><Trash2 size={16} /></button>
                      </div>
                    </div>
                    <h3 className="font-semibold text-lg text-slate-800 mb-1 leading-tight">{task.taskName}</h3>
                    <p className="text-sm text-slate-500 mb-4">{task.department}</p>
                    
                    <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 border border-slate-200">
                          {task.assignee.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm text-slate-600 font-medium">{task.assignee}</span>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editingTask}
        onSave={handleSaveTask}
      />
    </div>
  );
};
