import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, AlertTriangle, Phone, MapPin, Clock, Shield, CheckCircle } from 'lucide-react';
import { addAlert, getAlerts, updateAlertStatus as lsUpdateAlertStatus, StoredEmergencyAlert } from '../../utils/localStore';

export default function EmergencyAlert() {
  const { user } = useAuth();
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  
  const [alerts, setAlerts] = useState<StoredEmergencyAlert[]>(getAlerts());

  useEffect(() => {
    setAlerts(getAlerts());
  }, []);

  const [alertForm, setAlertForm] = useState({
    type: 'medical' as StoredEmergencyAlert['type'],
    description: '',
    location: ''
  });

  const triggerEmergencyAlert = () => {
    setIsEmergencyActive(true);
    setTimeout(() => setIsEmergencyActive(false), 5000);
    
    const newAlert = addAlert({
      type: 'other',
      description: 'Emergency button pressed - Immediate assistance required',
      location: user?.hostelBlock ? `Block ${user.hostelBlock} - Room ${user.roomNumber}` : 'Unknown Location',
      reportedBy: user?.name || 'Anonymous',
    });
    setAlerts([newAlert, ...alerts]);
  };

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAlert = addAlert({
      type: alertForm.type,
      description: alertForm.description,
      location: alertForm.location,
      reportedBy: user?.name || 'Anonymous',
      priority: alertForm.type === 'medical' || alertForm.type === 'fire' ? 'critical' : 'high',
    });
    setAlerts([newAlert, ...alerts]);
    setAlertForm({ type: 'medical', description: '', location: '' });
    setShowAlertModal(false);
  };

  const updateAlertStatus = (id: string, status: StoredEmergencyAlert['status']) => {
    lsUpdateAlertStatus(id, status);
    setAlerts(getAlerts());
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'responding': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'medical': return <Phone className="w-5 h-5 text-red-600" />;
      case 'fire': return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'security': return <Shield className="w-5 h-5 text-blue-600" />;
      default: return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const emergencyContacts = [
    { name: 'Emergency Services', number: '108', icon: Phone },
    { name: 'Hostel Warden', number: '+1-234-567-8901', icon: Shield },
    { name: 'Security Office', number: '+1-234-567-8902', icon: Shield },
    { name: 'Medical Center', number: '+1-234-567-8903', icon: Phone }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Bell className="w-8 h-8 mr-3 text-red-600" />
          Emergency Alert System
        </h1>
        <p className="text-gray-600 mt-2">24/7 emergency response and alert management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Emergency Button */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-red-600" />
            Emergency Button
          </h2>

          <div className="text-center">
            <button
              onClick={triggerEmergencyAlert}
              disabled={isEmergencyActive}
              className={`w-32 h-32 rounded-full text-white font-bold text-xl shadow-lg transform hover:scale-105 transition-all duration-200 mb-4 ${
                isEmergencyActive 
                  ? 'bg-red-600 animate-pulse scale-110' 
                  : 'bg-red-500 hover:bg-red-600'
              }`}
            >
              {isEmergencyActive ? (
                <div className="flex flex-col items-center">
                  <Bell className="w-8 h-8 animate-bounce mb-1" />
                  <span className="text-sm">ALERT!</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <AlertTriangle className="w-8 h-8 mb-1" />
                  <span className="text-sm">EMERGENCY</span>
                </div>
              )}
            </button>

            <p className="text-sm text-gray-600 mb-4">
              Press for immediate emergency assistance
            </p>

            {user?.role === 'student' && (
              <button
                onClick={() => setShowAlertModal(true)}
                className="w-full bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
              >
                Report Incident
              </button>
            )}
          </div>

          {isEmergencyActive && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <Bell className="w-5 h-5 text-red-600 animate-pulse mr-2" />
                <span className="text-red-800 font-semibold">Emergency Alert Sent!</span>
              </div>
              <p className="text-red-700 text-sm mt-1">
                Help is on the way. Stay calm and wait for assistance.
              </p>
            </div>
          )}
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Phone className="w-6 h-6 mr-2 text-green-600" />
            Emergency Contacts
          </h2>

          <div className="space-y-3">
            {emergencyContacts.map((contact, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <contact.icon className="w-5 h-5 text-gray-600 mr-3" />
                  <div>
                    <p className="font-semibold text-gray-900">{contact.name}</p>
                    <p className="text-sm text-gray-600">{contact.number}</p>
                  </div>
                </div>
                <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">
                  Call
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-blue-600" />
            Alert Statistics
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="text-red-700 font-medium">Active Alerts</span>
              <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">
                {alerts.filter(a => a.status === 'active').length}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-700 font-medium">Responding</span>
              <span className="bg-blue-600 text-white px-3 py-1 rounded_full text-sm">
                {alerts.filter(a => a.status === 'responding').length}
              </span>
            </div>
            
            <div className="flex justify_between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 font-medium">Resolved Today</span>
              <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm">
                {alerts.filter(a => a.status === 'resolved').length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold flex items-center">
            <Bell className="w-6 h-6 mr-2 text-gray-700" />
            Recent Alerts
          </h2>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div key={alert.id} className={`border rounded-lg p-4 ${getPriorityColor(alert.priority)}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-start space-x-3">
                    {getTypeIcon(alert.type)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-900 capitalize">{alert.type} Emergency</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                          {alert.status}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-2">{alert.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          {alert.location}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {alert.timestamp}
                        </span>
                        <span>By: {alert.reportedBy}</span>
                      </div>
                    </div>
                  </div>

                  {user?.role === 'warden' && alert.status !== 'resolved' && (
                    <div className="flex space-x-2">
                      {alert.status === 'active' && (
                        <button
                          onClick={() => updateAlertStatus(alert.id, 'responding')}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                        >
                          Respond
                        </button>
                      )}
                      <button
                        onClick={() => updateAlertStatus(alert.id, 'resolved')}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 flex items-center space-x-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Resolve</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Report Incident Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Report Incident</h3>
            
            <form onSubmit={handleAlertSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Incident Type</label>
                <select
                  value={alertForm.type}
                  onChange={(e) => setAlertForm({ ...alertForm, type: e.target.value as StoredEmergencyAlert['type'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                >
                  <option value="medical">Medical Emergency</option>
                  <option value="fire">Fire Emergency</option>
                  <option value="security">Security Issue</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={alertForm.location}
                  onChange={(e) => setAlertForm({ ...alertForm, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  placeholder="Block A - Room 101, Main Gate, etc."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={alertForm.description}
                  onChange={(e) => setAlertForm({ ...alertForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  rows={3}
                  placeholder="Provide details about the incident..."
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAlertModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Report Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}