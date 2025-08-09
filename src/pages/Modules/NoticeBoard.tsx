import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Plus, Calendar, Clock, Pin, Eye, Filter } from 'lucide-react';
import { addNotice, getNotices, incrementNoticeViews, toggleNoticePin, StoredNotice } from '../../utils/localStore';

export default function NoticeBoard() {
  const { user } = useAuth();
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const [notices, setNotices] = useState<StoredNotice[]>(getNotices());

  useEffect(() => {
    setNotices(getNotices());
  }, []);

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    category: 'general' as StoredNotice['category'],
    priority: 'medium' as StoredNotice['priority'],
    expiryDate: '',
    targetAudience: 'all' as StoredNotice['targetAudience'],
    isPinned: false
  });

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newNotice = addNotice({
      title: noticeForm.title,
      content: noticeForm.content,
      category: noticeForm.category,
      priority: noticeForm.priority,
      publishedBy: user?.name || 'Anonymous',
      publishedDate: undefined,
      expiryDate: noticeForm.expiryDate || undefined,
      isPinned: noticeForm.isPinned,
      views: 0,
      targetAudience: noticeForm.targetAudience
    });
    setNotices([newNotice, ...notices]);
    setNoticeForm({ title: '', content: '', category: 'general', priority: 'medium', expiryDate: '', targetAudience: 'all', isPinned: false });
    setShowNoticeModal(false);
  };

  const togglePin = (id: string) => {
    toggleNoticePin(id);
    setNotices(getNotices());
  };

  const incrementViews = (id: string) => {
    incrementNoticeViews(id);
    setNotices(getNotices());
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'academic': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-orange-100 text-orange-800';
      case 'event': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const filteredNotices = notices
    .filter(notice => {
      if (selectedCategory === 'all') return true;
      return notice.category === selectedCategory;
    })
    .filter(notice => {
      if (user?.role === 'student') return notice.targetAudience === 'all' || notice.targetAudience === 'students';
      if (user?.role === 'parent') return notice.targetAudience === 'all' || notice.targetAudience === 'parents';
      return true; // Wardens can see all
    })
    .sort((a, b) => {
      // Sort by pinned first, then by date
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
    });

  const categories = [
    { value: 'all', label: 'All Notices' },
    { value: 'general', label: 'General' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'academic', label: 'Academic' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'event', label: 'Events' }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <FileText className="w-8 h-8 mr-3 text-teal-600" />
          Digital Hostel Notice Board
        </h1>
        <p className="text-gray-600 mt-2">Stay updated with all hostel announcements</p>
      </div>

      {/* Stats and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500"
          >
            {categories.map(category => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        {user?.role === 'warden' && (
          <button
            onClick={() => setShowNoticeModal(true)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Post Notice</span>
          </button>
        )}
      </div>

      {/* Notice Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <FileText className="w-6 h-6 text-teal-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Total Notices</p>
              <p className="text-2xl font-bold text-gray-900">{filteredNotices.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <Pin className="w-6 h-6 text-red-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Pinned</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredNotices.filter(n => n.isPinned).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <Clock className="w-6 h-6 text-orange-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredNotices.filter(n => n.publishedDate === new Date().toISOString().split('T')[0]).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <Eye className="w-6 h-6 text-blue-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Total Views</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredNotices.reduce((sum, notice) => sum + notice.views, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Notices List */}
      <div className="space-y-4">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(notice.priority)} p-6 hover:shadow-lg transition-shadow cursor-pointer`}
            onClick={() => incrementViews(notice.id)}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center space-x-3">
                {notice.isPinned && <Pin className="w-5 h-5 text-red-600" />}
                <h3 className="text-lg font-semibold text-gray-900">{notice.title}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(notice.category)}`}>
                  {notice.category}
                </span>
              </div>
              
              {user?.role === 'warden' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePin(notice.id);
                  }}
                  className={`p-1 rounded ${notice.isPinned ? 'text-red-600' : 'text-gray-400 hover:text-red-600'}`}
                >
                  <Pin className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-gray-700 mb-4 leading-relaxed">{notice.content}</p>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center space-x-4">
                <span className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Published: {notice.publishedDate}
                </span>
                <span>By: {notice.publishedBy}</span>
                {notice.expiryDate && (
                  <span className="flex items-center text-orange-600">
                    <Clock className="w-4 h-4 mr-1" />
                    Expires: {notice.expiryDate}
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <span className="flex items-center">
                  <Eye className="w-4 h-4 mr-1" />
                  {notice.views} views
                </span>
                <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                  {notice.targetAudience}
                </span>
              </div>
            </div>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <FileText className="w-16 h-16 text-gray-300 mx_auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No notices found</h3>
            <p className="text-gray-600">No notices match your current filter selection.</p>
          </div>
        )}
      </div>

      {/* Post Notice Modal */}
      {showNoticeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Post New Notice</h3>
            
            <form onSubmit={handleNoticeSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="Notice title"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as StoredNotice['category'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="general">General</option>
                    <option value="urgent">Urgent</option>
                    <option value="academic">Academic</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="event">Event</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={noticeForm.priority}
                    onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value as StoredNotice['priority'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                  <select
                    value={noticeForm.targetAudience}
                    onChange={(e) => setNoticeForm({ ...noticeForm, targetAudience: e.target.value as StoredNotice['targetAudience'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="all">All</option>
                    <option value="students">Students</option>
                    <option value="wardens">Wardens</option>
                    <option value="parents">Parents</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={noticeForm.expiryDate}
                    onChange={(e) => setNoticeForm({ ...noticeForm, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <textarea
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  rows={5}
                  placeholder="Write your notice content here..."
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={noticeForm.isPinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, isPinned: e.target.checked })}
                  className="mr-2"
                />
                <label className="text-sm text-gray-700">Pin this notice to the top</label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNoticeModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                >
                  Post Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}