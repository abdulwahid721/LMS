import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, Mail, CreditCard, Map as MapIcon, Calendar, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';

const ParcelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchParcel = async () => {
      try {
        const res = await api.get(`/parcels/${id}`);
        setParcel(res.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch parcel');
      } finally {
        setLoading(false);
      }
    };
    fetchParcel();
  }, [id]);

  if (loading) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-cis-blue)]"></div>
    </div>
  );

  if (error) return (
    <div className="flex h-full items-center justify-center text-red-500">
      <XCircle className="w-6 h-6 mr-2" /> {error}
    </div>
  );

  if (!parcel) return null;

  return (
    <div className="flex flex-col h-full bg-[var(--color-cis-bg)] px-6 py-4 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center">
            Parcel: {parcel.parcel_number}
            <span className={`ml-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase shadow-sm ${parcel.status === 'active' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
              {parcel.status}
            </span>
          </h1>
          <p className="text-sm text-slate-500">Detailed information and owner profile</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Owner Profile Card */}
        <div className="col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-[var(--color-cis-blue)] to-blue-400 opacity-20"></div>
            
            <div className="relative w-28 h-28 bg-white rounded-full flex items-center justify-center mt-4 mb-4 shadow-lg border-4 border-white z-10">
              <User className="w-12 h-12 text-slate-300" />
            </div>
            
            <h2 className="text-xl font-bold text-slate-800 mb-1 z-10">{parcel.owner_name || 'N/A'}</h2>
            <p className="text-xs font-bold text-[var(--color-cis-blue)] uppercase tracking-wider mb-6 z-10">Property Owner</p>
            
            <div className="w-full space-y-3 text-left">
              <div className="flex items-center text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <Mail className="w-4 h-4 mr-3 text-slate-400" />
                <span className="truncate">{parcel.owner_email || 'No email provided'}</span>
              </div>
              <div className="flex items-center text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <Phone className="w-4 h-4 mr-3 text-slate-400" />
                <span>{parcel.owner_phone || 'No phone provided'}</span>
              </div>
              <div className="flex items-center text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <CreditCard className="w-4 h-4 mr-3 text-slate-400" />
                <span>NID: <span className="font-mono text-xs font-semibold">{parcel.owner_national_id || 'N/A'}</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Parcel Details Card */}
        <div className="col-span-1 md:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center border-b border-slate-100 pb-4">
              <MapIcon className="w-5 h-5 mr-2 text-[var(--color-cis-blue)]" />
              Property Details
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location Address</label>
                <div className="text-slate-800 font-semibold">{parcel.location_address || 'N/A'}</div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Land Use Type</label>
                <div className="text-slate-800 font-semibold capitalize flex items-center">
                  <CheckCircle className="w-4 h-4 mr-1.5 text-green-500" />
                  {parcel.land_use_type || 'N/A'}
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Area</label>
                <div className="text-slate-800 font-bold text-lg text-[var(--color-cis-blue)]">
                  {parcel.area_sq_meters ? (
                    <>
                      {parseFloat(parcel.area_sq_meters).toLocaleString()} <span className="text-xs text-slate-500 font-semibold uppercase">sq.m</span>
                    </>
                  ) : 'N/A'}
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Coordinates (GeoJSON)</label>
                <div className="text-slate-500 font-mono text-[10px] flex-1 break-all overflow-y-auto max-h-16">
                  {parcel.geojson || 'No coordinates available'}
                </div>
              </div>

              <div className="col-span-1 sm:col-span-2 flex flex-col sm:flex-row gap-4 mt-auto pt-4">
                <div className="flex-1 bg-blue-50/50 p-4 rounded-lg border border-blue-100 flex items-center">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-0.5">Lease Start</label>
                    <div className="text-slate-800 font-semibold text-sm">
                      {parcel.lease_start_date ? new Date(parcel.lease_start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                    </div>
                  </div>
                </div>
                <div className="flex-1 bg-amber-50/50 p-4 rounded-lg border border-amber-100 flex items-center">
                  <div className="bg-amber-100 p-2 rounded-full mr-3">
                    <Calendar className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-0.5">Lease End</label>
                    <div className="text-slate-800 font-semibold text-sm">
                      {parcel.lease_end_date ? new Date(parcel.lease_end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ParcelDetail;
