import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, LogOut, Home, FileText, QrCode, AlertTriangle, 
  Calendar, MessageSquare, CreditCard, Shield, Bell, 
  CheckSquare, Users, Package, User
} from 'lucide-react';

const MODULES = [
  { id: 'leave-management', name: 'Leave Management', icon: Calendar, path: '/leave-management' },
  { id: 'mission-entry', name: 'Mission Entry', icon: QrCode, path: '/mission-entry' },
  { id: 'complaint-tracker', name: 'Complaint Tracker', icon: AlertTriangle, path: '/complaint-tracker' },
  { id: 'attendance-monitoring', name: 'Attendance Monitor', icon: CheckSquare, path: '/attendance-monitoring' },
  { id: 'mess-feedback', name: 'Mess Feedback', icon: MessageSquare, path: '/mess-feedback' },
  { id: 'digital-id', name: 'Digital ID', icon: Shield, path: '/digital-id' },
  { id: 'emergency-alert', name: 'Emergency Alert', icon: Bell, path: '/emergency-alert' },
  { id: 'notice-board', name: 'Notice Board', icon: FileText, path: '/notice-board' },
  { id: 'daily-checklist', name: 'Daily Checklist', icon: CheckSquare, path: '/daily-checklist' },
  { id: 'peer-help', name: 'Peer Help', icon: Users, path: '/peer-help' },
  { id: 'lost-and-found', name: 'Lost & Found', icon: Package, path: '/lost-and-found' }
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const accessibleModules = MODULES.filter(module => hasPermission(module.id));

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col`}>
        <div className="flex items-center justify-between h-16 px-4 bg-gradient-to-r from-blue-600 to-purple-600 flex-shrink-0">
          <h1 className="text-white font-bold text-lg">Smart Hostel</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-white lg:hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 flex-shrink-0">
            <div className="flex items-center space-x-3 mb-6 p-3 bg-gray-50 rounded-lg">
              <div className="bg-blue-100 p-2 rounded-full flex-shrink-0">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 truncate">{user?.name}</p>
                <p className="text-sm text-gray-600 capitalize truncate">{user?.role}</p>
              </div>
            </div>
          </div>

          {/* Scrollable Navigation */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <nav className="space-y-3">
              <Link
                to="/dashboard"
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors min-h-[48px] ${
                  location.pathname === '/dashboard'
                    ? 'bg-blue-100 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Home className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium truncate">Dashboard</span>
              </Link>

              {accessibleModules.map((module) => (
                <Link
                  key={module.id}
                  to={module.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors min-h-[48px] ${
                    location.pathname === module.path
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <module.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-medium truncate">{module.name}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Logout Button - Fixed at bottom */}
          <div className="p-4 flex-shrink-0 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center justify-center space-x-3 w-full px-4 py-3 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors border-2 border-red-300 hover:border-red-400 bg-white"
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-600 hover:text-gray-800"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="font-semibold text-gray-800">Smart Hostel Management</h1>
            <div></div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-25 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}