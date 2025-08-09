import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { AlertTriangle, Plus, Clock, CheckCircle, XCircle, MessageCircle } from 'lucide-react';

interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'resolved' | 'closed';
  submittedBy: string;
  submittedDate: string;
  assignedTo?: string;
}

export default function ComplaintTracker() {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>([
    {
      id: '1',
      title: 'Water leakage in room 101',
      description: 'There is water leakage from the ceiling in room 101, causing damage to personal belongings.',
      category: 'Plumbing',
      priority: 'high',
      status: 'in-progress',
      submittedBy: 'John Doe',
      submittedDate: '2024-01-10',
      assignedTo: 'Maintenance Team'
    },
    {
      id: '2',
      title: 'WiFi not working in Block A',
      description: 'Internet connectivity issues in hostel block A, affecting study activities.',
      category: 'IT',
      priority: 'medium',
      status: 'pending',
      submittedBy: 'Jane Smith',
      submittedDate: '2024-01-12'
    }
  ]);

  const [complaintForm, setComplaintForm] = useState({
    title: '',
    description: '',
    category: 'maintenance',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newComplaint: Complaint = {
      id: Date.now().toString(),
      title: complaintForm.title,
      description: complaintForm.description,
      category: complaintForm.category,
      priority: complaintForm.priority,
      status: 'pending',
      submittedBy: user?.name || 'Anonymous',
      submittedDate: new Date().toISOString().split('T')[0]
    };

    setComplaints([newComplaint, ...complaints]);
    setComplaintForm({ title: '', description: '', category: 'maintenance', priority: 'medium' });
    setShowModal(false);
  };

  const updateComplaintStatus = (id: string, status: Complaint['status']) => {
    setComplaints(complaints.map(complaint =>
      complaint.id === id ? { ...complaint, status } : complaint
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'in-progress': return <Clock className="w-4 h-4" />;
      case 'closed': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const isStudentView = user?.role === 'student';
  const displayedComplaints = isStudentView 
    ? complaints.filter(c => c.submittedBy === user?.name) 
    : complaints;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <AlertTriangle className="w-8 h-8 mr-3 text-red-600" />
          Complaint & Maintenance Tracker
        </h1>
        <p className="text-gray-600 mt-2">Submit and track maintenance requests</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-600" />
            <div className="ml-3">
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <MessageCircle className="w-8 h-8 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.status === 'in-progress').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div className="ml-3">
              <p className="text-sm text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.status === 'resolved').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <div className="ml-3">
              <p className="text-sm text-gray-600">High Priority</p>
              <p className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.priority === 'high').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Header with Submit Button */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          {isStudentView ? 'My Complaints' : 'All Complaints'}
        </h2>
        {isStudentView && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-red-700"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Complaint</span>
          </button>
        )}
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {displayedComplaints.map((complaint) => (
          <div key={complaint.id} className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                <p className="text-gray-600 mt-2">{complaint.description}</p>
                <div className="flex items-center space-x-4 mt-3">
                  <span className="text-sm text-gray-500">Category: {complaint.category}</span>
                  <span className="text-sm text-gray-500">By: {complaint.submittedBy}</span>
                  <span className="text-sm text-gray-500">Date: {complaint.submittedDate}</span>
                  {complaint.assignedTo && (
                    <span className="text-sm text-gray-500">Assigned to: {complaint.assignedTo}</span>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(complaint.priority)}`}>
                  {complaint.priority.toUpperCase()} Priority
                </span>
                
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(complaint.status)}`}>
                    {getStatusIcon(complaint.status)}
                    <span>{complaint.status.charAt(0).toUpperCase() + complaint.status.slice(1)}</span>
                  </span>
                </div>

                {!isStudentView && complaint.status !== 'resolved' && (
                  <div className="flex space-x-1">
                    {complaint.status === 'pending' && (
                      <button
                        onClick={() => updateComplaintStatus(complaint.id, 'in-progress')}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                      >
                        Start Work
                      </button>
                    )}
                    {complaint.status === 'in-progress' && (
                      <button
                        onClick={() => updateComplaintStatus(complaint.id, 'resolved')}
                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {displayedComplaints.length === 0 && (
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No complaints found</h3>
            <p className="text-gray-600">
              {isStudentView ? 'You haven\'t submitted any complaints yet.' : 'No complaints have been submitted.'}
            </p>
          </div>
        )}
      </div>

      {/* Submit Complaint Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Submit New Complaint</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={complaintForm.title}
                  onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  placeholder="Brief description of the issue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={complaintForm.category}
                  onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                >
                  <option value="maintenance">Maintenance</option>
                  <option value="plumbing">Plumbing</option>
                  <option value="electrical">Electrical</option>
                  <option value="IT">IT Support</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="security">Security</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={complaintForm.priority}
                  onChange={(e) => setComplaintForm({ ...complaintForm, priority: e.target.value as 'low' | 'medium' | 'high' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={complaintForm.description}
                  onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  rows={4}
                  placeholder="Detailed description of the issue"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Submit Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}