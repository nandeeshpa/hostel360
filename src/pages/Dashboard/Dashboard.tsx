import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Calendar, QrCode, AlertTriangle, CheckSquare, MessageSquare, 
  Shield, Bell, FileText, Users, Package, BarChart3
} from 'lucide-react';

const MODULE_CARDS = [
  { 
    id: 'leave-management', 
    name: 'Leave Management', 
    icon: Calendar, 
    path: '/leave-management',
    color: 'bg-blue-500',
    description: 'Apply and manage leave requests'
  },
  { 
    id: 'mission-entry', 
    name: 'Mission Entry', 
    icon: QrCode, 
    path: '/mission-entry',
    color: 'bg-green-500',
    description: 'QR code entry monitoring'
  },
  { 
    id: 'complaint-tracker', 
    name: 'Complaint Tracker', 
    icon: AlertTriangle, 
    path: '/complaint-tracker',
    color: 'bg-red-500',
    description: 'Submit and track complaints'
  },
  { 
    id: 'attendance-monitoring', 
    name: 'Attendance Monitor', 
    icon: CheckSquare, 
    path: '/attendance-monitoring',
    color: 'bg-purple-500',
    description: 'Monitor hostel attendance'
  },
  { 
    id: 'mess-feedback', 
    name: 'Mess Feedback', 
    icon: MessageSquare, 
    path: '/mess-feedback',
    color: 'bg-orange-500',
    description: 'Meal feedback and pre-booking'
  },
  { 
    id: 'digital-id', 
    name: 'Digital ID', 
    icon: Shield, 
    path: '/digital-id',
    color: 'bg-indigo-500',
    description: 'Digital ID and gate pass'
  },
  { 
    id: 'emergency-alert', 
    name: 'Emergency Alert', 
    icon: Bell, 
    path: '/emergency-alert',
    color: 'bg-red-600',
    description: 'Emergency alert system'
  },
  { 
    id: 'notice-board', 
    name: 'Notice Board', 
    icon: FileText, 
    path: '/notice-board',
    color: 'bg-teal-500',
    description: 'Digital hostel notices'
  },
  { 
    id: 'daily-checklist', 
    name: 'Daily Checklist', 
    icon: CheckSquare, 
    path: '/daily-checklist',
    color: 'bg-yellow-500',
    description: 'Warden daily tasks'
  },
  { 
    id: 'peer-help', 
    name: 'Peer Help', 
    icon: Users, 
    path: '/peer-help',
    color: 'bg-pink-500',
    description: 'Student peer assistance'
  },
  { 
    id: 'lost-and-found', 
    name: 'Lost & Found', 
    icon: Package, 
    path: '/lost-and-found',
    color: 'bg-gray-500',
    description: 'Lost and found items'
  }
];

export default function Dashboard() {
  const { user, hasPermission } = useAuth();

  const accessibleModules = MODULE_CARDS.filter(module => hasPermission(module.id));

  const getRoleSpecificWelcome = () => {
    switch (user?.role) {
      case 'student':
        return 'Welcome to your student portal';
      case 'warden':
        return 'Hostel management dashboard';
      case 'parent':
        return 'Monitor your child\'s hostel activities';
      default:
        return 'Welcome to Smart Hostel Management';
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-2">{getRoleSpecificWelcome()}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Requests</p>
              <p className="text-2xl font-bold text-gray-900">12</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckSquare className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Completed Tasks</p>
              <p className="text-2xl font-bold text-gray-900">28</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Bell className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Notifications</p>
              <p className="text-2xl font-bold text-gray-900">5</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Online Users</p>
              <p className="text-2xl font-bold text-gray-900">142</p>
            </div>
          </div>
        </div>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {accessibleModules.map((module) => (
          <Link
            key={module.id}
            to={module.path}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            <div className="flex items-center mb-4">
              <div className={`${module.color} p-3 rounded-lg`}>
                <module.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {module.name}
            </h3>
            <p className="text-gray-600 text-sm">
              {module.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}