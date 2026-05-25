import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  FileText, 
  User, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  Upload,
  History,
  ExternalLink
} from 'lucide-react';
import api from '../services/api';

const CaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [taskName, setTaskName] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [docType, setDocType] = useState('Title Deed');
  const [file, setFile] = useState(null);

  const fetchCaseData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/cases/${id}`);
      setCaseData(res.data);
    } catch (err) {
      console.error('Failed to fetch case data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaseData();
  }, [id]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/cases/tasks', { case_id: id, task_name: taskName, assigned_to: assignedTo || null, due_date: dueDate || null });
      setTaskName('');
      fetchCaseData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add task');
    }
  };

  const handleUpdateTaskStatus = async (taskId, status) => {
    try {
      await api.put(`/cases/tasks/${taskId}/status`, { status });
      fetchCaseData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update task');
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select a file');
    const formData = new FormData();
    formData.append('case_id', id);
    formData.append('document_type', docType);
    formData.append('file', file);

    try {
      await api.post('/cases/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      fetchCaseData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to upload document');
    }
  };

  const handleCloseCase = async () => {
    try {
      await api.put(`/cases/${id}/status`, { status: 'Completed' });
      fetchCaseData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to close case');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading Case Details...</div>;
  if (!caseData) return <div className="p-8 text-center text-red-500">Case not found</div>;

  return (
    <div className="flex flex-col h-full bg-slate-50 p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => navigate('/cases')} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Cases
        </button>
        <div className="flex items-center space-x-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
            caseData.priority === 'Urgent' ? 'bg-red-100 text-red-700' :
            caseData.priority === 'High' ? 'bg-orange-100 text-orange-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            {caseData.priority} Priority
          </span>
          {caseData.case_status !== 'Completed' && (
            <button 
              onClick={handleCloseCase}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-bold shadow-sm transition-colors flex items-center"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              CLOSE CASE
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column: Details */}
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center">
              <FileText className="w-6 h-6 mr-2 text-[var(--color-cis-blue)]" />
              {caseData.case_number}
            </h2>
            <div className="grid grid-cols-2 gap-y-4 gap-x-8">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Owner Name</label>
                <p className="text-slate-700 font-medium">{caseData.owner_name}</p>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Phone Number</label>
                <p className="text-slate-700 font-medium">{caseData.phone_number}</p>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Case Type</label>
                <p className="text-slate-700 font-medium">{caseData.case_type}</p>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Status</label>
                <p className="text-slate-700 font-medium">{caseData.case_status}</p>
              </div>
            </div>
          </div>

          {/* Tasks Section */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-700 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-green-500" />
                Tasks ({caseData.tasks.length})
              </h3>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {caseData.tasks.map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-200 hover:border-slate-300 transition-all">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-3 ${task.status === 'Completed' ? 'bg-green-500' : 'bg-amber-500'}`} />
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{task.task_name}</p>
                        <p className="text-[10px] text-slate-400">Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}</p>
                      </div>
                    </div>
                    {task.status !== 'Completed' && (
                      <button 
                        onClick={() => handleUpdateTaskStatus(task.id, 'Completed')}
                        className="text-[10px] font-bold text-green-600 hover:bg-green-50 px-2 py-1 rounded border border-green-200"
                      >
                        MARK DONE
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddTask} className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-3">
                <input 
                  required
                  placeholder="Task Name (e.g. Site Survey)" 
                  className="col-span-2 text-sm border border-slate-200 rounded px-3 py-2"
                  value={taskName}
                  onChange={e => setTaskName(e.target.value)}
                />
                <button type="submit" className="bg-[var(--color-cis-blue)] text-white text-xs font-bold rounded flex items-center justify-center">
                  <Plus className="w-3 h-3 mr-1" /> ADD TASK
                </button>
              </form>
            </div>
          </div>

          {/* Documents Section */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-700 flex items-center">
                <Upload className="w-5 h-5 mr-2 text-blue-500" />
                Documents ({caseData.documents.length})
              </h3>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 gap-4">
                {caseData.documents.map(doc => (
                  <div key={doc.id} className="p-3 border border-slate-200 rounded flex items-center justify-between hover:bg-slate-50 transition-all">
                    <div className="flex items-center">
                      <FileText className="w-8 h-8 text-slate-300 mr-3" />
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{doc.document_type}</p>
                        <p className="text-[10px] text-slate-400">{new Date(doc.uploaded_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <a href={`http://localhost:5000${doc.file_url}`} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-500">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
              <form onSubmit={handleUploadDoc} className="mt-4 pt-4 border-t border-slate-100 flex items-center space-x-3">
                <select 
                  className="text-xs border border-slate-200 rounded px-2 py-1.5 bg-white"
                  value={docType}
                  onChange={e => setDocType(e.target.value)}
                >
                  <option>Title Deed</option>
                  <option>ID Copy</option>
                  <option>Payment Receipt</option>
                  <option>Site Map</option>
                </select>
                <input 
                  type="file" 
                  className="text-xs flex-1" 
                  onChange={e => setFile(e.target.files[0])}
                />
                <button type="submit" className="bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded">
                  UPLOAD
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right Column: Timeline/History */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 h-fit">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-700 flex items-center">
              <History className="w-5 h-5 mr-2 text-slate-400" />
              Case History
            </h3>
          </div>
          <div className="p-4">
            <div className="relative border-l-2 border-slate-100 ml-2 pl-6 space-y-6">
              {caseData.history.map((h, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[31px] top-0 w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white shadow-sm" />
                  <p className="text-xs font-bold text-slate-700">{h.action}</p>
                  <p className="text-[10px] text-slate-400 mb-1">{new Date(h.created_at).toLocaleString()}</p>
                  {h.details && (
                    <div className="text-[10px] text-slate-500 bg-slate-50 p-2 rounded truncate">
                      {typeof h.details === 'string' ? h.details : JSON.stringify(h.details)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseDetail;
