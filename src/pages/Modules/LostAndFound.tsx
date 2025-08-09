import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Package, Plus, Search, MapPin, Calendar, Clock, CheckCircle, Eye, Phone, Mail, X } from 'lucide-react';

interface LostFoundItem {
  id: string;
  title: string;
  description: string;
  category: 'electronics' | 'clothing' | 'books' | 'accessories' | 'documents' | 'other';
  type: 'lost' | 'found';
  location: string;
  dateReported: string;
  reportedBy: string;
  contactPhone: string;
  contactEmail: string;
  status: 'active' | 'claimed' | 'returned' | 'completed';
  image?: string;
}

export default function LostAndFound() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'all' | 'lost' | 'found'>('all');
  const [showItemModal, setShowItemModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LostFoundItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [items, setItems] = useState<LostFoundItem[]>([
    {
      id: '1',
      title: 'Black iPhone 13 Pro',
      description: 'Black iPhone 13 Pro with a blue case. Has a small scratch on the back. The phone has a cracked screen protector and contains important photos and documents. Please contact immediately if found.',
      category: 'electronics',
      type: 'lost',
      location: 'Block A - Common Room',
      dateReported: '2024-01-14',
      reportedBy: 'John Doe',
      contactPhone: '+91 98765 43210',
      contactEmail: 'john.doe@email.com',
      status: 'active'
    },
    {
      id: '2',
      title: 'Red Backpack',
      description: 'Red Adidas backpack with books and notebooks inside. Found near the mess hall. Contains engineering textbooks, a laptop charger, and a water bottle. The backpack has a small tear on the side pocket.',
      category: 'accessories',
      type: 'found',
      location: 'Mess Hall',
      dateReported: '2024-01-15',
      reportedBy: 'Jane Smith',
      contactPhone: '+91 87654 32109',
      contactEmail: 'jane.smith@email.com',
      status: 'active'
    },
    {
      id: '3',
      title: 'Blue Denim Jacket',
      description: 'Blue denim jacket, size M. Left in the study hall yesterday evening. The jacket has a small stain on the left sleeve and contains a student ID card in the pocket.',
      category: 'clothing',
      type: 'lost',
      location: 'Study Hall',
      dateReported: '2024-01-13',
      reportedBy: 'Mike Johnson',
      contactPhone: '+91 76543 21098',
      contactEmail: 'mike.j@email.com',
      status: 'completed'
    }
  ]);

  const [itemForm, setItemForm] = useState({
    title: '',
    description: '',
    category: 'other' as LostFoundItem['category'],
    type: 'lost' as LostFoundItem['type'],
    location: '',
    contactPhone: '',
    contactEmail: ''
  });

  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: LostFoundItem = {
      id: Date.now().toString(),
      title: itemForm.title,
      description: itemForm.description,
      category: itemForm.category,
      type: itemForm.type,
      location: itemForm.location,
      dateReported: new Date().toISOString().split('T')[0],
      reportedBy: user?.name || 'Anonymous',
      contactPhone: itemForm.contactPhone,
      contactEmail: itemForm.contactEmail,
      status: 'active'
    };
    
    setItems([newItem, ...items]);
    setItemForm({
      title: '',
      description: '',
      category: 'other',
      type: 'lost',
      location: '',
      contactPhone: '',
      contactEmail: ''
    });
    setShowItemModal(false);
  };

  const handleViewDetails = (item: LostFoundItem) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  const updateItemStatus = (id: string, status: LostFoundItem['status']) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, status } : item
    ));
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'electronics': return 'bg-blue-100 text-blue-800';
      case 'clothing': return 'bg-purple-100 text-purple-800';
      case 'books': return 'bg-green-100 text-green-800';
      case 'accessories': return 'bg-orange-100 text-orange-800';
      case 'documents': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'lost' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-yellow-100 text-yellow-800';
      case 'claimed': return 'bg-blue-100 text-blue-800';
      case 'returned': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredItems = items.filter(item => {
    const matchesTab = activeTab === 'all' || item.type === activeTab;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesCategory && matchesSearch;
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'books', label: 'Books' },
    { value: 'accessories', label: 'Accessories' },
    { value: 'documents', label: 'Documents' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Package className="w-8 h-8 mr-3 text-gray-600" />
          Lost and Found Management
        </h1>
        <p className="text-gray-600 mt-2">Report and find lost items in the hostel</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <Package className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Lost Items</p>
              <p className="text-2xl font-bold text-red-600">
                {items.filter(item => item.type === 'lost' && item.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Found Items</p>
              <p className="text-2xl font-bold text-green-600">
                {items.filter(item => item.type === 'found' && item.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Claimed</p>
              <p className="text-2xl font-bold text-blue-600">
                {items.filter(item => item.status === 'claimed').length}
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
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-emerald-600">
                {items.filter(item => item.status === 'completed' || item.status === 'returned').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('all')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'all'
                ? 'border-gray-500 text-gray-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => setActiveTab('lost')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'lost'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Lost Items
          </button>
          <button
            onClick={() => setActiveTab('found')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'found'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Found Items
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
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 w-64"
            />
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gray-500"
          >
            {categories.map(category => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setShowItemModal(true)}
          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Report Item</span>
        </button>
      </div>

      {/* Items List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredItems.map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(item.type)}`}>
                  {item.type.toUpperCase()}
                </span>
              </div>
              
              <div className="flex space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                  {item.category}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                  {item.status}
                </span>
              </div>
            </div>

            <p className="text-gray-700 mb-4 leading-relaxed">
              {item.description.length > 120 
                ? `${item.description.substring(0, 120)}...` 
                : item.description
              }
            </p>

            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{item.location}</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                <span>Reported on {item.dateReported}</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                <span>By {item.reportedBy}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <div className="text-sm text-gray-600">
                <span>Contact: {item.contactPhone || item.contactEmail}</span>
              </div>
              
              <div className="flex space-x-2">
                {item.status === 'active' && item.reportedBy !== user?.name && (
                  <button
                    onClick={() => updateItemStatus(item.id, 'claimed')}
                    className={`px-3 py-1 rounded text-sm text-white ${
                      item.type === 'lost' 
                        ? 'bg-blue-600 hover:bg-blue-700' 
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {item.type === 'lost' ? 'I Found This' : 'This is Mine'}
                  </button>
                )}
                
                {item.status === 'claimed' && (user?.role === 'warden' || item.reportedBy === user?.name) && (
                  <button
                    onClick={() => updateItemStatus(item.id, 'completed')}
                    className="bg-emerald-600 text-white px-3 py-1 rounded text-sm hover:bg-emerald-700 flex items-center space-x-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    <span>Mark Completed</span>
                  </button>
                )}
                
                <button 
                  onClick={() => handleViewDetails(item)}
                  className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 flex items-center space-x-1"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-lg border border-gray-200">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No items found</h3>
            <p className="text-gray-600">No items match your search criteria.</p>
          </div>
        )}
      </div>

      {/* Report Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Report Lost/Found Item</h3>
            
            <form onSubmit={handleItemSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Item Title</label>
                <input
                  type="text"
                  value={itemForm.title}
                  onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                  placeholder="e.g., Black iPhone, Red Backpack"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={itemForm.type}
                    onChange={(e) => setItemForm({ ...itemForm, type: e.target.value as LostFoundItem['type'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                  >
                    <option value="lost">Lost Item</option>
                    <option value="found">Found Item</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value as LostFoundItem['category'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                  >
                    <option value="electronics">Electronics</option>
                    <option value="clothing">Clothing</option>
                    <option value="books">Books</option>
                    <option value="accessories">Accessories</option>
                    <option value="documents">Documents</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={itemForm.location}
                  onChange={(e) => setItemForm({ ...itemForm, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                  placeholder="Where was it lost/found?"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={itemForm.contactPhone}
                    onChange={(e) => setItemForm({ ...itemForm, contactPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={itemForm.contactEmail}
                    onChange={(e) => setItemForm({ ...itemForm, contactEmail: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                  rows={4}
                  placeholder="Detailed description including color, brand, size, etc."
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Report Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail View Modal */}
      {showDetailModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Item Details</h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{selectedItem.title}</h4>
                <div className="flex items-center space-x-3 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(selectedItem.type)}`}>
                    {selectedItem.type.toUpperCase()}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(selectedItem.category)}`}>
                    {selectedItem.category}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedItem.status)}`}>
                    {selectedItem.status}
                  </span>
                </div>
              </div>

              <div>
                <h5 className="font-medium text-gray-900 mb-2">Description</h5>
                <p className="text-gray-700 leading-relaxed">{selectedItem.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Location</h5>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{selectedItem.location}</span>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Reported Date</h5>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{selectedItem.dateReported}</span>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Reported By</h5>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{selectedItem.reportedBy}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h5 className="font-medium text-gray-900 mb-3">Contact Information</h5>
                <div className="space-y-2">
                  {selectedItem.contactPhone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">{selectedItem.contactPhone}</span>
                    </div>
                  )}
                  {selectedItem.contactEmail && (
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">{selectedItem.contactEmail}</span>
                    </div>
                  )}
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
              {selectedItem.status === 'active' && selectedItem.reportedBy !== user?.name && (
                <button
                  onClick={() => {
                    updateItemStatus(selectedItem.id, 'claimed');
                    setShowDetailModal(false);
                  }}
                  className={`px-4 py-2 text-white rounded-lg ${
                    selectedItem.type === 'lost' 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {selectedItem.type === 'lost' ? 'I Found This' : 'This is Mine'}
                </button>
              )}
              {selectedItem.status === 'claimed' && (user?.role === 'warden' || selectedItem.reportedBy === user?.name) && (
                <button
                  onClick={() => {
                    updateItemStatus(selectedItem.id, 'completed');
                    setShowDetailModal(false);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Mark Completed</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}