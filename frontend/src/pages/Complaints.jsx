import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, X, MessageSquareWarning } from 'lucide-react';
import api from '../services/api';

const Complaints = () => {
  const [cases, setCases] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    parcel_id: '',
    to_owner_id: '',
    case_type: 'Complaint', // Hardcoded to Complaint
    owner_name: '',
    phone_number: '',
    priority: 'Medium'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [casesRes, parcelsRes, usersRes] = await Promise.all([
        api.get('/cases'),
        api.get('/parcels'),
        api.get('/auth/users')
      ]);
      // Filter only complaints
      const complaintsOnly = casesRes.data.filter(c => c.case_type === 'Complaint');
      setCases(complaintsOnly);
      setParcels(parcelsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    if (!formData.parcel_id || !formData.to_owner_id) {
      alert('Please select a parcel and a recipient user');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/cases', formData);
      setIsModalOpen(false);
      setFormData({ 
        parcel_id: '', 
        to_owner_id: '', 
        case_type: 'Complaint', 
        owner_name: '', 
        phone_number: '', 
        priority: 'Medium' 
      });
      await fetchData(); 
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-cis-bg)] px-6 py-4 relative">
      
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
          <MessageSquareWarning className="w-6 h-6 mr-2 text-red-500" />
          Complaints
        </h1>
        <button 
          onClick={() => {
            fetchData();
            setIsModalOpen(true);
          }}
          className="flex items-center space-x-2 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 text-red-600" />
          <span>LOG COMPLAINT</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded shadow-sm border border-slate-200 mb-6 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Complaint ID</label>
            <div className="relative">
              <input type="text" className="w-full border-b border-slate-300 pb-1 pt-1 text-sm focus:outline-none focus:border-red-400 bg-transparent" />
            </div>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Complainant Name</label>
            <div className="relative">
              <input type="text" className="w-full border-b border-slate-300 pb-1 pt-1 text-sm focus:outline-none focus:border-red-400 bg-transparent" />
            </div>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
            <div className="relative">
              <input type="text" className="w-full border-b border-slate-300 pb-1 pt-1 text-sm focus:outline-none focus:border-red-400 bg-transparent" />
            </div>
          </div>
          <button className="bg-white border border-slate-300 p-2 rounded text-slate-500 hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
          <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded text-sm font-medium flex items-center space-x-2 transition-colors shadow-sm">
            <Search className="w-4 h-4" />
            <span>SEARCH</span>
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded shadow-sm border border-slate-200 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Complaint Ref</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">UPIN (Parcel)</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Complainant</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Date Filed</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && cases.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-slate-400">Loading complaints...</td>
                </tr>
              ) : cases.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-slate-400">No complaints found.</td>
                </tr>
              ) : (
                cases.map((c, i) => (
                  <tr key={c.id} className="hover:bg-red-50/50 transition-colors cursor-pointer" onClick={() => window.location.href=`/cases/${c.id}`}>
                    <td className="px-6 py-3">
                      <div className="text-sm font-semibold text-slate-800 uppercase">{c.case_number || `CMP-${c.id.substring(0,5)}`}</div>
                      <div className="text-xs text-red-500 font-medium mt-0.5 capitalize">{c.priority} Priority</div>
                    </td>
                    <td className="px-6 py-3">
                      <span className="inline-flex bg-slate-800 text-white text-[11px] font-mono px-2 py-1 rounded">
                        {c.parcel_number || 'N/A'}(ULR)
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="text-sm text-slate-600 font-medium">{c.owner_name || 'N/A'}</div>
                      <div className="text-[10px] text-slate-400">{c.phone_number || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {new Date(c.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-3">
                      <div className="inline-flex items-center space-x-1.5 bg-slate-800 text-white text-xs px-3 py-1 rounded-full shadow-sm">
                        <span className={`w-2 h-2 rounded-full ${
                          c.case_status === 'pending' || c.case_status === 'New' ? 'bg-red-400' :
                          c.case_status === 'Pending' ? 'bg-orange-400' : 
                          c.case_status === 'completed' || c.case_status === 'Completed' ? 'bg-green-400' : 'bg-red-500'
                        }`}></span>
                        <span className="capitalize">{c.case_status || 'Open'}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Complaint Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border-t-4 border-red-500">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-red-50/50">
              <h3 className="font-bold text-slate-800 flex items-center">
                <MessageSquareWarning className="w-5 h-5 mr-2 text-red-500" />
                Log New Complaint
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 bg-white rounded p-1 shadow-sm">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateComplaint} className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Complainant Full Name</label>
                  <input 
                    required
                    type="text" 
                    value={formData.owner_name}
                    onChange={e => setFormData({...formData, owner_name: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-400"
                    placeholder="Enter complainant's full name"
                  />
                </div>
                
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Phone Number</label>
                  <input 
                    required
                    type="text" 
                    value={formData.phone_number}
                    onChange={e => setFormData({...formData, phone_number: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-400"
                    placeholder="0911..."
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={e => setFormData({...formData, priority: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-400 bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Associated Parcel</label>
                  <select 
                    required
                    value={formData.parcel_id}
                    onChange={e => setFormData({...formData, parcel_id: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-400 bg-white"
                  >
                    <option value="">-- Choose a Parcel --</option>
                    {parcels.map(p => (
                      <option key={p.id} value={p.id}>{p.parcel_number} - {p.location_address}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Assign to Officer (User)</label>
                  <select 
                    required
                    value={formData.to_owner_id}
                    onChange={e => setFormData({...formData, to_owner_id: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-400 bg-white"
                  >
                    <option value="">-- Choose Assigned Officer --</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.full_name} ({u.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded disabled:opacity-50 shadow-md"
                >
                  {submitting ? 'Logging...' : 'Log Complaint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default Complaints;
