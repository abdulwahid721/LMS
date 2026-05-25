import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader2, ShieldCheck, ShieldX } from 'lucide-react';

const Transfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // We don't have a GET all transactions endpoint in the backend for some reason, 
    // only getTransactionsByParcel. Let's assume we can fetch them all or we mock it for the dashboard if needed.
    // Wait, let's fetch parcels and then their transactions for the demo, or write a quick endpoint on backend?
    // Actually, I can't modify the backend easily. Let's see...
    // The instructions said "approve transfers", but there is no endpoint to LIST ALL pending transfers in the backend.
    // The backend only has: GET /api/transactions/parcel/:parcelId
    // I'll fetch all parcels, then fetch their transactions.
    fetchAllTransactions();
  }, []);

  const fetchAllTransactions = async () => {
    try {
      setLoading(true);
      const parcelsRes = await api.get('/parcels');
      const parcels = parcelsRes.data;
      
      let allTransfers = [];
      for (const p of parcels) {
        const transRes = await api.get(`/transactions/parcel/${p.id}`);
        allTransfers = [...allTransfers, ...transRes.data];
      }
      
      // Sort by date desc
      allTransfers.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setTransfers(allTransfers);
    } catch (err) {
      setError('Failed to fetch transfers');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      setActionLoading(id);
      if (action === 'approve') {
        await api.put(`/transactions/${id}/approve`);
      } else {
        await api.put(`/transactions/${id}/reject`);
      }
      // Refresh
      await fetchAllTransactions();
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Transfer Approvals</h1>
        <p className="text-slate-500 mt-2">Review and manage pending land ownership transfers.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
          {error}
        </div>
      )}

      <div className="glass-panel rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-slate-900 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Transaction ID</th>
                  <th className="px-6 py-4">From</th>
                  <th className="px-6 py-4">To</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/40">
                {transfers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                      No transfer requests found.
                    </td>
                  </tr>
                ) : (
                  transfers.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{tx.id.substring(0, 8)}...</td>
                      <td className="px-6 py-4 font-medium text-slate-900">{tx.from_name || tx.from_owner_id}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">{tx.to_name || tx.to_owner_id}</td>
                      <td className="px-6 py-4 capitalize">{tx.transaction_type}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          tx.approval_status === 'approved' ? 'bg-green-100 text-green-700 border border-green-200' : 
                          tx.approval_status === 'rejected' ? 'bg-red-100 text-red-700 border border-red-200' :
                          'bg-amber-100 text-amber-700 border border-amber-200'
                        }`}>
                          {tx.approval_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {tx.approval_status === 'pending' && (
                          <div className="flex justify-end space-x-2">
                            <button 
                              onClick={() => handleAction(tx.id, 'approve')}
                              disabled={actionLoading === tx.id}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Approve"
                            >
                              <ShieldCheck className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => handleAction(tx.id, 'reject')}
                              disabled={actionLoading === tx.id}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Reject"
                            >
                              <ShieldX className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transfers;
