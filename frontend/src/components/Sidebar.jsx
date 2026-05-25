import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ClipboardList, 
  Briefcase, 
  Calendar, 
  MessageSquareWarning, 
  Map, 
  Search, 
  ArrowRightLeft, 
  Building2, 
  Landmark, 
  Info, 
  FileText, 
  Users,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    { to: '/tasks', icon: ClipboardList, label: 'My Tasks' },
    { to: '/cases', icon: Briefcase, label: 'Cases' },
    { to: '/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/complaints', icon: MessageSquareWarning, label: 'Complaints' },
    { to: '/map', icon: Map, label: 'Map' },
    { to: '/search', icon: Search, label: 'Search' },
    { to: '/migrations', icon: ArrowRightLeft, label: 'Migrations' },
    { to: '/land-bank', icon: Building2, label: 'Land Bank and Preparation' },
    { to: '/valuation', icon: Landmark, label: 'Property Valuation Settings' },
    { to: '/info', icon: Info, label: 'Info' },
    { to: '/reports', icon: FileText, label: 'Reports' },
    { to: '/users', icon: Users, label: 'User Management' },
  ];

  return (
    <div className="w-72 bg-white border-r border-slate-200 flex flex-col h-full shadow-sm z-20">
      <div className="p-5 border-b border-slate-100 flex items-center space-x-3">
        {/* Mocking the CIS logo with a circle */}
        <div className="w-10 h-10 rounded-full border-2 border-[var(--color-cis-blue)] flex items-center justify-center text-[var(--color-cis-blue)] font-bold text-lg">
          CIS
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-700 tracking-wide">Dire Dawa</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Cadastral System</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        <nav className="space-y-0.5">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-6 py-2.5 text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-[var(--color-cis-blue)] text-white border-r-4 border-[var(--color-cis-blue)]' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[var(--color-cis-blue)]'
                }`
              }
            >
              <item.icon className={`w-4 h-4 ${({ isActive }) => isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="flex items-center mb-3">
          <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-xs font-bold text-slate-700">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="ml-3 truncate">
            <p className="text-xs font-semibold text-slate-700">{user?.full_name}</p>
            <p className="text-[10px] text-slate-500 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 py-1.5 text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
