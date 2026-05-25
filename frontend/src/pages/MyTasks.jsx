import React, { useState, useEffect } from 'react';
import { CheckCircle, Search, Clock, FileText, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const MyTasks = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/cases/my-tasks');
      setTasks(res.data);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const handleCompleteTask = async (taskId) => {
    try {
      await api.put(`/cases/tasks/${taskId}/status`, { status: 'Completed' });
      fetchMyTasks();
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-cis-bg)] px-6 py-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Tasks</h1>
          <p className="text-sm text-slate-500 mt-1">Assignments specifically for you</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-300 rounded text-sm focus:outline-none focus:border-[var(--color-cis-blue)] transition-colors"
            />
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{tasks.length} ACTIVE TASKS</span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-400">Loading your assignments...</div>
          ) : tasks.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center text-slate-400">
              <CheckCircle className="w-16 h-16 text-slate-100 mb-4" />
              <p className="text-lg font-medium">You're all caught up!</p>
              <p className="text-sm">No tasks currently assigned to you.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tasks.map(task => (
                <div key={task.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${task.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-bold text-slate-800">{task.task_name}</h3>
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono uppercase">{task.case_number}</span>
                      </div>
                      <div className="flex items-center space-x-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center"><FileText className="w-3 h-3 mr-1" /> {task.case_type}</span>
                        <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => navigate(`/cases/${task.case_id}`)}
                      className="text-xs font-bold text-slate-400 hover:text-[var(--color-cis-blue)] flex items-center"
                    >
                      VIEW CASE <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                    {task.status !== 'Completed' && (
                      <button 
                        onClick={() => handleCompleteTask(task.id)}
                        className="bg-green-600 text-white text-xs font-bold px-4 py-2 rounded shadow-sm hover:bg-green-700 transition-colors"
                      >
                        COMPLETE
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyTasks;
