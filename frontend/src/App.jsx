import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Parcels from './pages/Parcels';
import MapView from './pages/MapView';
import Transfers from './pages/Transfers';
import AuditLogs from './pages/AuditLogs';
import Cases from './pages/Cases';
import MyTasks from './pages/MyTasks';
import CaseDetail from './pages/CaseDetail';
import Appointments from './pages/Appointments';
import ParcelDetail from './pages/ParcelDetail';
import Complaints from './pages/Complaints';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Cases />} />
            <Route path="/tasks" element={<MyTasks />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/cases/:id" element={<CaseDetail />} />
            <Route path="/parcels" element={<Parcels />} />
            <Route path="/parcels/:id" element={<ParcelDetail />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/transfers" element={<Transfers />} />
            <Route path="/appointments" element={<Appointments />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/audit-logs" element={<AuditLogs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
