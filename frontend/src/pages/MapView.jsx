import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Polygon, Popup, LayersControl, useMap, LayerGroup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import { Loader2, Map as MapIcon, Layers, Search, Plus, Minus, Navigation } from 'lucide-react';

const { BaseLayer } = LayersControl;

// Helper component to handle map movements
const MapController = ({ searchResult }) => {
  const map = useMap();
  useEffect(() => {
    if (searchResult) {
      map.flyTo([searchResult.lat, searchResult.lon], 16);
    }
  }, [searchResult, map]);
  return null;
};

const MapView = () => {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchParcels();
  }, []);

  const fetchParcels = async () => {
    try {
      setLoading(true);
      const response = await api.get('/parcels');
      const parcelsList = response.data;
      
      const parcelsWithGeoJSON = await Promise.all(
        parcelsList.map(async (p) => {
          try {
            const detailRes = await api.get(`/parcels/${p.id}`);
            return detailRes.data;
          } catch (e) {
            return p;
          }
        })
      );
      
      setParcels(parcelsWithGeoJSON);
    } catch (err) {
      setError('Failed to load map data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      if (data && data.length > 0) {
        setSearchResult(data[0]);
      } else {
        alert('Location not found');
      }
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setSearching(false);
    }
  };

  // Center on Dire Dawa roughly
  const center = [9.6, 41.86];

  if (loading) return (
    <div className="flex h-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
    </div>
  );

  return (
    <div className="flex flex-col h-full space-y-4 px-2">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center">
            <MapIcon className="w-6 h-6 mr-2 text-[var(--color-cis-blue)]" />
            Interactive Map
          </h1>
          <p className="text-slate-500 text-sm">Geospatial view of registered land parcels</p>
        </div>

        <form onSubmit={handleSearch} className="relative w-full md:w-96">
          <input 
            type="text" 
            placeholder="Search for a place (e.g. Dire Dawa)..."
            className="w-full pl-10 pr-24 py-2 bg-white border border-slate-200 rounded-lg text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-cis-blue)]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <button 
            type="submit"
            disabled={searching}
            className="absolute right-1 top-1 bottom-1 bg-[var(--color-cis-blue)] text-white px-4 rounded text-xs font-bold hover:bg-[var(--color-cis-blue-hover)] transition-colors disabled:opacity-50"
          >
            {searching ? '...' : 'FIND PLACE'}
          </button>
        </form>
      </div>

      <div className="flex-1 rounded-2xl relative shadow-lg border border-slate-200 overflow-hidden">
        <MapContainer 
          center={center} 
          zoom={13} 
          zoomControl={false} // We will add custom ones
          className="h-full w-full z-0"
        >
          <MapController searchResult={searchResult} />
          
          <LayersControl position="topright">
            <BaseLayer checked name="Street View">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            </BaseLayer>
            <BaseLayer name="Satellite View">
              <LayerGroup>
                <TileLayer
                  attribution='Tiles &copy; Esri'
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                />
                <TileLayer
                  attribution='Labels &copy; Esri'
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                />
              </LayerGroup>
            </BaseLayer>
          </LayersControl>

          {/* Custom Navigation Controls (Up/Down Zoom) */}
          <div className="absolute left-4 top-4 z-[1000] flex flex-col space-y-2">
            <button 
              onClick={() => {
                const map = L.DomUtil.get('map')?.parentElement?.__leaflet_map__; 
                // Note: This is a hacky way to get the map instance outside of components. 
                // Better way is to use a separate ZoomControl component.
              }}
              className="bg-white p-2 rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 transition-colors"
              title="Zoom In"
            >
              <Plus className="w-5 h-5 text-slate-700" />
            </button>
            <button 
              className="bg-white p-2 rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 transition-colors"
              title="Zoom Out"
            >
              <Minus className="w-5 h-5 text-slate-700" />
            </button>
          </div>

          {/* Actual Zoom Control for reliability */}
          <div className="leaflet-top leaflet-left !mt-12">
            <div className="leaflet-control leaflet-bar !border-none !shadow-none">
              {/* Native Leaflet zoom will be here if we didn't disable it, but we want custom styling */}
            </div>
          </div>

          {/* I'll use a functional component for the zoom buttons to avoid the DOM hack */}
          <ZoomButtons />
          
          {parcels.map((parcel) => {
            if (!parcel.geojson) return null;
            try {
              const geojson = JSON.parse(parcel.geojson);
              const coordinates = geojson.coordinates[0].map(coord => [coord[1], coord[0]]);
              return (
                <Polygon 
                  key={parcel.id} 
                  positions={coordinates}
                  pathOptions={{ 
                    color: parcel.status === 'active' ? '#22c55e' : '#ef4444',
                    fillColor: parcel.status === 'active' ? '#4ade80' : '#f87171',
                    fillOpacity: 0.35,
                    weight: 3,
                    dashArray: '5, 5'
                  }}
                >
                  <Popup>
                    <div className="p-2 min-w-[180px]">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                        <span className="font-bold text-slate-800 uppercase text-xs">{parcel.parcel_number}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${parcel.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {parcel.status}
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Owner:</span>
                          <span className="text-slate-700 font-semibold">{parcel.owner_name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Area:</span>
                          <span className="text-slate-700 font-semibold">{parcel.area_sq_meters ? `${parcel.area_sq_meters} sq.m` : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Location:</span>
                          <span className="text-slate-700 font-semibold truncate max-w-[100px]" title={parcel.location_address}>{parcel.location_address || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Land Use:</span>
                          <span className="text-slate-700 font-semibold capitalize">{parcel.land_use_type || 'N/A'}</span>
                        </div>
                        <button 
                          onClick={() => window.location.href = `/parcels/${parcel.id}`}
                          className="w-full mt-2 bg-slate-800 text-white py-1.5 rounded text-[10px] font-bold hover:bg-slate-700 transition-colors"
                        >
                          VIEW FULL DETAILS
                        </button>
                      </div>
                    </div>
                  </Popup>
                </Polygon>
              );
            } catch (e) { return null; }
          })}
        </MapContainer>
      </div>
    </div>
  );
};

const ZoomButtons = () => {
  const map = useMap();
  return (
    <div className="absolute left-4 top-4 z-[1000] flex flex-col space-y-2">
      <button 
        onClick={() => map.zoomIn()}
        className="bg-white p-2 rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 transition-colors"
        title="Zoom In"
      >
        <Plus className="w-5 h-5 text-slate-700" />
      </button>
      <button 
        onClick={() => map.zoomOut()}
        className="bg-white p-2 rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 transition-colors"
        title="Zoom Out"
      >
        <Minus className="w-5 h-5 text-slate-700" />
      </button>
      <button 
        onClick={() => map.locate()}
        className="bg-white p-2 rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 transition-colors"
        title="Locate Me"
      >
        <Navigation className="w-5 h-5 text-slate-700" />
      </button>
    </div>
  );
};

export default MapView;
