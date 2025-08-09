import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Users, MessageCircle, Heart, BookOpen, Star, Plus, Search, Filter, Phone, Mail, X, CheckCircle } from 'lucide-react';

interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'technical' | 'personal' | 'career' | 'other';
  postedBy: string;
  postedDate: string;
  status: 'open' | 'helping' | 'resolved' | 'solved';
  responses: number;
  helpfulVotes: number;
  isUrgent: boolean;
  contactNumber?: string;
  contactEmail?: string;
  helpedBy?: string;
}

interface PeerResponse {
  id: string;
  requestId: string;
  responderName: string;
  response: string;
  timestamp: string;
  helpfulVotes: number;
}

export default function PeerHelp() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'browse' | 'my-requests' | 'helping'>('browse');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([
    {
      id: '1',
      title: 'Help with Calculus Assignment',
      description: 'I\'m struggling with derivatives and integrals. Need someone who can explain the concepts clearly. I have a test coming up next week and really need help understanding these topics. I\'m available in the evenings and weekends.',
      category: 'academic',
      postedBy: 'John Doe',
      postedDate: '2024-01-15',
      status: 'open',
      responses: 3,
      helpfulVotes: 5,
      isUrgent: false,
      contactNumber: '+91 98765 43210',
      contactEmail: 'john.doe@email.com'
    },
    {
      id: '2',
      title: 'Looking for Study Group - Machine Learning',
      description: 'Anyone interested in forming a study group for Machine Learning? I have notes and resources to share. We can meet in the library or common room. Looking for 3-4 people to form a study group.',
      category: 'academic',
      postedBy: 'Jane Smith',
      postedDate: '2024-01-14',
      status: 'helping',
      responses: 7,
      helpfulVotes: 12,
      isUrgent: false,
      contactNumber: '+91 87654 32109',
      contactEmail: 'jane.smith@email.com',
      helpedBy: 'John Doe'
    },
    {
      id: '3',
      title: 'Laptop Repair Recommendations',
      description: 'My laptop screen is flickering. Any recommendations for reliable repair services nearby? The laptop is still under warranty but I need it fixed quickly for my assignments. Looking for someone who has experience with similar issues.',
      category: 'technical',
      postedBy: 'Mike Johnson',
      postedDate: '2024-01-13',
      status: 'solved',
      responses: 4,
      helpfulVotes: 8,
      isUrgent: true,
      contactNumber: '+91 76543 21098',
      contactEmail: 'mike.johnson@email.com',
      helpedBy: 'Sarah Wilson'
    }
  ]);

  const [requestForm, setRequestForm] = useState({
    title: '',
    description: '',
    category: 'academic' as HelpRequest['category'],
    isUrgent: false,
    contactNumber: '',
    contactEmail: ''
  });

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRequest: HelpRequest = {
      id: Date.now().toString(),
      title: requestForm.title,
      description: requestForm.description,
      category: requestForm.category,
      postedBy: user?.name || 'Anonymous',
      postedDate: new Date().toISOString().split('T')[0],
      status: 'open',
      responses: 0,
      helpfulVotes: 0,
      isUrgent: requestForm.isUrgent,
      contactNumber: requestForm.contactNumber || undefined,
      contactEmail: requestForm.contactEmail || undefined
    };
    
    setHelpRequests([newRequest, ...helpRequests]);
    setRequestForm({ title: '', description: '', category: 'academic', isUrgent: false, contactNumber: '', contactEmail: '' });
    setShowRequestModal(false);
  };

  const handleViewDetails = (request: HelpRequest) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
  };

  const updateRequestStatus = (id: string, status: HelpRequest['status'], helpedBy?: string) => {
    setHelpRequests(requests =>
      requests.map(req =>
        req.id === id ? { ...req, status, helpedBy: helpedBy || req.helpedBy } : req
      )
    );
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'academic': return 'bg-blue-100 text-blue-800';
      case 'technical': return 'bg-green-100 text-green-800';
      case 'personal': return 'bg-purple-100 text-purple-800';
      case 'career': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'helping': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-gray-100 text-gray-800';
      case 'solved': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const filteredRequests = helpRequests.filter(request => {
    const matchesCategory = selectedCategory === 'all' || request.category === selectedCategory;
    const matchesSearch = request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'browse' || 
                      (activeTab === 'my-requests' && request.postedBy === user?.name) ||
                      (activeTab === 'helping' && (request.status === 'helping' || request.helpedBy === user?.name));
    return matchesCategory && matchesSearch && matchesTab;
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'academic', label: 'Academic' },
    { value: 'technical', label: 'Technical' },
    { value: 'personal', label: 'Personal' },
    { value: 'career', label: 'Career' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Users className="w-8 h-8 mr-3 text-pink-600" />
          Peer Help Module
        </h1>
        <p className="text-gray-600 mt-2">Connect with peers for academic and personal support</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <MessageCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Open Requests</p>
              <p className="text-2xl font-bold text-green-600">
                {helpRequests.filter(r => r.status === 'open').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Being Helped</p>
              <p className="text-2xl font-bold text-blue-600">
                {helpRequests.filter(r => r.status === 'helping').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-emerald-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Solved</p>
              <p className="text-2xl font-bold text-emerald-600">
                {helpRequests.filter(r => r.status === 'solved').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-lg">
              <BookOpen className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">My Requests</p>
              <p className="text-2xl font-bold text-orange-600">
                {helpRequests.filter(r => r.postedBy === user?.name).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('browse')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'browse'
                ? 'border-pink-500 text-pink-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Browse Help Requests
          </button>
          <button
            onClick={() => setActiveTab('my-requests')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'my-requests'
                ? 'border-pink-500 text-pink-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            My Requests
          </button>
          <button
            onClick={() => setActiveTab('helping')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'helping'
                ? 'border-pink-500 text-pink-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Currently Helping
          </button>
        </nav>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search help requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 w-64"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500"
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => setShowRequestModal(true)}
          className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Ask for Help</span>
        </button>
      </div>

      {/* Help Requests List */}
      <div className="space-y-4">
        {filteredRequests.map((request) => (
          <div key={request.id} className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{request.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(request.category)}`}>
                    {request.category}
                  </span>
                  {request.isUrgent && (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                      Urgent
                    </span>
                  )}
                </div>
                
                <p className="text-gray-700 mb-3 leading-relaxed">
                  {request.description.length > 150 
                    ? `${request.description.substring(0, 150)}...` 
                    : request.description
                  }
                </p>
                
                <div className="flex items-center space-x-6 text-sm text-gray-500">
                  <span>Posted by: {request.postedBy}</span>
                  <span>Date: {request.postedDate}</span>
                  {request.helpedBy && (
                    <span className="text-blue-600">Helped by: {request.helpedBy}</span>
                  )}
                  <div className="flex items-center">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    {request.responses} responses
                  </div>
                  <div className="flex items-center">
                    <Heart className="w-4 h-4 mr-1" />
                    {request.helpfulVotes} helpful
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </span>
                
                <div className="flex space-x-2">
                  {request.status === 'open' && request.postedBy !== user?.name && (
                    <button
                      onClick={() => updateRequestStatus(request.id, 'helping', user?.name)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Offer Help
                    </button>
                  )}
                  
                  {request.status === 'helping' && request.helpedBy === user?.name && (
                    <button
                      onClick={() => updateRequestStatus(request.id, 'solved')}
                      className="bg-emerald-600 text-white px-3 py-1 rounded text-sm hover:bg-emerald-700 flex items-center space-x-1"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>Mark as Solved</span>
                    </button>
                  )}
                  
                  {request.status === 'helping' && request.postedBy === user?.name && (
                    <button
                      onClick={() => updateRequestStatus(request.id, 'resolved')}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Mark Resolved
                    </button>
                  )}
                  
                  <button 
                    onClick={() => handleViewDetails(request)}
                    className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredRequests.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No help requests found</h3>
            <p className="text-gray-600">
              {activeTab === 'browse' 
                ? 'No requests match your search criteria.' 
                : activeTab === 'my-requests'
                ? 'You haven\'t posted any help requests yet.'
                : 'You\'re not currently helping anyone.'
              }
            </p>
          </div>
        )}
      </div>

      {/* Ask for Help Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Ask for Help</h3>
            
            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={requestForm.title}
                  onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  placeholder="What do you need help with?"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={requestForm.category}
                  onChange={(e) => setRequestForm({ ...requestForm, category: e.target.value as HelpRequest['category'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                >
                  <option value="academic">Academic</option>
                  <option value="technical">Technical</option>
                  <option value="personal">Personal</option>
                  <option value="career">Career</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={requestForm.description}
                  onChange={(e) => setRequestForm({ ...requestForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  rows={4}
                  placeholder="Provide details about what help you need..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number (Optional)</label>
                <input
                  type="tel"
                  value={requestForm.contactNumber}
                  onChange={(e) => setRequestForm({ ...requestForm, contactNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email (Optional)</label>
                <input
                  type="email"
                  value={requestForm.contactEmail}
                  onChange={(e) => setRequestForm({ ...requestForm, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  placeholder="your.email@example.com"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={requestForm.isUrgent}
                  onChange={(e) => setRequestForm({ ...requestForm, isUrgent: e.target.checked })}
                  className="mr-2"
                />
                <label className="text-sm text-gray-700">Mark as urgent</label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
                >
                  Post Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail View Modal */}
      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Help Request Details</h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{selectedRequest.title}</h4>
                <div className="flex items-center space-x-3 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(selectedRequest.category)}`}>
                    {selectedRequest.category}
                  </span>
                  {selectedRequest.isUrgent && (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                      Urgent
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedRequest.status)}`}>
                    {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                  </span>
                </div>
              </div>

              <div>
                <h5 className="font-medium text-gray-900 mb-2">Description</h5>
                <p className="text-gray-700 leading-relaxed">{selectedRequest.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Posted By</h5>
                  <p className="text-gray-700">{selectedRequest.postedBy}</p>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Posted Date</h5>
                  <p className="text-gray-700">{selectedRequest.postedDate}</p>
                </div>
                {selectedRequest.helpedBy && (
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Helped By</h5>
                    <p className="text-gray-700">{selectedRequest.helpedBy}</p>
                  </div>
                )}
              </div>

              {(selectedRequest.contactNumber || selectedRequest.contactEmail) && (
                <div className="border-t border-gray-200 pt-4">
                  <h5 className="font-medium text-gray-900 mb-3">Contact Information</h5>
                  <div className="space-y-2">
                    {selectedRequest.contactNumber && (
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700">{selectedRequest.contactNumber}</span>
                      </div>
                    )}
                    {selectedRequest.contactEmail && (
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700">{selectedRequest.contactEmail}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-6 text-sm text-gray-500 border-t border-gray-200 pt-4">
                <div className="flex items-center">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  {selectedRequest.responses} responses
                </div>
                <div className="flex items-center">
                  <Heart className="w-4 h-4 mr-1" />
                  {selectedRequest.helpfulVotes} helpful
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
              {selectedRequest.status === 'open' && selectedRequest.postedBy !== user?.name && (
                <button
                  onClick={() => {
                    updateRequestStatus(selectedRequest.id, 'helping', user?.name);
                    setShowDetailModal(false);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Offer Help
                </button>
              )}
              {selectedRequest.status === 'helping' && selectedRequest.helpedBy === user?.name && (
                <button
                  onClick={() => {
                    updateRequestStatus(selectedRequest.id, 'solved');
                    setShowDetailModal(false);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Mark as Solved</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}