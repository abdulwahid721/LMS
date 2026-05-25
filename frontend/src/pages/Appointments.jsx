import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Search, Filter, X, Clock, MapPin, User, FileText } from 'lucide-react';
import api from '../services/api';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [cases, setCases] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    case_id: '',
    staff_id: '',
    appointment_date: '',
    duration: 30,
    location: '',
    purpose: 'Document Verification',
    notes: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appRes, caseRes, userRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/cases'),
        api.get('/auth/users')
      ]);
      setAppointments(appRes.data);
      setCases(caseRes.data);
      setUsers(userRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/appointments', formData);
      setIsModalOpen(false);
      setFormData({
        case_id: '',
        staff_id: '',
        appointment_date: '',
        duration: 30,
        location: '',
        purpose: 'Document Verification',
        notes: ''
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to schedule appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      fetchData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-cis-bg)] px-6 py-4 relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-[var(--color-cis-blue)] hover:bg-[var(--color-cis-blue-hover)] text-white px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>SCHEDULE APPOINTMENT</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Scheduled</p>
          <p className="text-2xl font-bold text-slate-800">{appointments.filter(a => a.status === 'Scheduled').length}</p>
        </div>
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Site Inspections</p>
          <p className="text-2xl font-bold text-slate-800">{appointments.filter(a => a.purpose === 'Site Inspection').length}</p>
        </div>
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Completed Today</p>
          <p className="text-2xl font-bold text-slate-800">{appointments.filter(a => a.status === 'Completed').length}</p>
        </div>
        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Missed</p>
          <p className="text-2xl font-bold text-red-600">0</p>
        </div>
      </div>

      <div className="bg-white rounded shadow-sm border border-slate-200 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Appointment</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Citizen</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Assigned Staff</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-600 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400">Loading appointments...</td></tr>
              ) : appointments.length === 0 ? (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400">No appointments scheduled</td></tr>
              ) : (
                appointments.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="text-sm font-bold text-slate-800 uppercase">{app.appointment_number}</div>
                      <div className="text-[10px] text-slate-400 font-medium">FOR {app.case_number}</div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center text-xs text-slate-600 font-medium">
                        <Calendar className="w-3 h-3 mr-1.5 text-slate-400" />
                        {new Date(app.appointment_date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center text-xs text-slate-500 mt-0.5">
                        <Clock className="w-3 h-3 mr-1.5 text-slate-400" />
                        {new Date(app.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="text-sm text-slate-700 font-medium">{app.citizen_name}</div>
                      <div className="text-[10px] text-slate-400 uppercase">{app.citizen_phone}</div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="text-sm text-slate-700 font-medium capitalize">{app.staff_name}</div>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        app.status === 'Completed' ? 'bg-green-100 text-green-700' :
                        app.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      {app.status === 'Scheduled' && (
                        <div className="flex space-x-2">
                          <button onClick={() => updateStatus(app.id, 'Completed')} className="text-green-600 hover:text-green-800 text-[10px] font-bold">MARK DONE</button>
                          <button onClick={() => updateStatus(app.id, 'Cancelled')} className="text-red-600 hover:text-red-800 text-[10px] font-bold">CANCEL</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-lg shadow-2xl flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-800">Schedule Appointment</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleCreateAppointment} className="p-6 grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Link to Case</label>
                <select 
                  required 
                  className="w-full border border-slate-200 rounded px-3 py-2 text-sm bg-white"
                  value={formData.case_id}
                  onChange={e => setFormData({...formData, case_id: e.target.value})}
                >
                  <option value="">Select Case...</option>
                  {cases.map(c => <option key={c.id} value={c.id}>{c.case_number} - {c.owner_name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Assign Staff</label>
                <select 
                  required 
                  className="w-full border border-slate-200 rounded px-3 py-2 text-sm bg-white"
                  value={formData.staff_id}
                  onChange={e => setFormData({...formData, staff_id: e.target.value})}
                >
                  <option value="">Select Staff...</option>
                  {users.filter(u => u.role !== 'citizen').map(u => <option key={u.id} value={u.id}>{u.full_name} ({u.role})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Purpose</label>
                <select 
                  className="w-full border border-slate-200 rounded px-3 py-2 text-sm bg-white"
                  value={formData.purpose}
                  onChange={e => setFormData({...formData, purpose: e.target.value})}
                >
                  <option>Document Verification</option>
                  <option>Site Inspection</option>
                  <option>Valuation</option>
                  <option>Complaint Hearing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Date & Time</label>
                <input 
                  required
                  type="datetime-local" 
                  className="w-full border border-slate-200 rounded px-3 py-2 text-sm"
                  value={formData.appointment_date}
                  onChange={e => setFormData({...formData, appointment_date: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Duration (Min)</label>
                <input 
                  type="number" 
                  className="w-full border border-slate-200 rounded px-3 py-2 text-sm"
                  value={formData.duration}
                  onChange={e => setFormData({...formData, duration: e.target.value})}
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Location</label>
                <input 
                  type="text" 
                  placeholder="Office room or site address"
                  className="w-full border border-slate-200 rounded px-3 py-2 text-sm"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                />
              </div>

              <div className="col-span-2 mt-4 flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-600">CANCEL</button>
                <button type="submit" disabled={submitting} className="bg-[var(--color-cis-blue)] text-white px-6 py-2 rounded text-sm font-bold disabled:opacity-50 shadow-md">
                  {submitting ? 'SCHEDULING...' : 'SCHEDULE APPOINTMENT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
