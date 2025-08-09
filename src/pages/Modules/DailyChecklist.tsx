import React, { useState } from 'react';
import { CheckSquare, Plus, Calendar, Clock, AlertTriangle, Check, X } from 'lucide-react';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: 'security' | 'maintenance' | 'cleaning' | 'administration' | 'safety';
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  completedAt?: string;
  dueTime?: string;
  assignedArea?: string;
}

interface DailyChecklist {
  date: string;
  items: ChecklistItem[];
}

export default function DailyChecklist() {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [dailyChecklists, setDailyChecklists] = useState<Record<string, ChecklistItem[]>>({
    [today]: [
      {
        id: '1',
        title: 'Morning Security Round',
        description: 'Check all entry/exit points, verify CCTV cameras, and review overnight incidents',
        category: 'security',
        priority: 'high',
        isCompleted: true,
        completedAt: '08:30',
        dueTime: '08:00',
        assignedArea: 'All Blocks'
      },
      {
        id: '2',
        title: 'Water Tank Level Check',
        description: 'Verify water levels in all overhead tanks and report any issues',
        category: 'maintenance',
        priority: 'high',
        isCompleted: false,
        dueTime: '09:00',
        assignedArea: 'Block A, B, C'
      },
      {
        id: '3',
        title: 'Common Area Cleaning Inspection',
        description: 'Inspect cleanliness of lobby, corridors, and recreational areas',
        category: 'cleaning',
        priority: 'medium',
        isCompleted: false,
        dueTime: '10:00',
        assignedArea: 'Common Areas'
      },
      {
        id: '4',
        title: 'Student Attendance Verification',
        description: 'Cross-check attendance records and follow up on absent students',
        category: 'administration',
        priority: 'medium',
        isCompleted: false,
        dueTime: '11:00',
        assignedArea: 'All Blocks'
      },
      {
        id: '5',
        title: 'Emergency Equipment Check',
        description: 'Verify fire extinguishers, first aid kits, and emergency exits',
        category: 'safety',
        priority: 'high',
        isCompleted: false,
        dueTime: '14:00',
        assignedArea: 'All Blocks'
      },
      {
        id: '6',
        title: 'Evening Security Setup',
        description: 'Ensure all security measures are in place for night hours',
        category: 'security',
        priority: 'high',
        isCompleted: false,
        dueTime: '18:00',
        assignedArea: 'All Blocks'
      }
    ]
  });

  const [newItemForm, setNewItemForm] = useState({
    title: '',
    description: '',
    category: 'maintenance' as ChecklistItem['category'],
    priority: 'medium' as ChecklistItem['priority'],
    dueTime: '',
    assignedArea: ''
  });

  const currentItems = dailyChecklists[selectedDate] || [];
  
  const toggleItem = (itemId: string) => {
    setDailyChecklists(prev => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map(item =>
        item.id === itemId 
          ? { 
              ...item, 
              isCompleted: !item.isCompleted,
              completedAt: !item.isCompleted ? new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }) : undefined
            }
          : item
      )
    }));
  };

  const addNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      title: newItemForm.title,
      description: newItemForm.description,
      category: newItemForm.category,
      priority: newItemForm.priority,
      isCompleted: false,
      dueTime: newItemForm.dueTime,
      assignedArea: newItemForm.assignedArea
    };

    setDailyChecklists(prev => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newItem]
    }));

    setNewItemForm({
      title: '',
      description: '',
      category: 'maintenance',
      priority: 'medium',
      dueTime: '',
      assignedArea: ''
    });
    setShowAddModal(false);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'security': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-orange-100 text-orange-800';
      case 'cleaning': return 'bg-green-100 text-green-800';
      case 'administration': return 'bg-purple-100 text-purple-800';
      case 'safety': return 'bg-red-100 text-red-800';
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

  const completedCount = currentItems.filter(item => item.isCompleted).length;
  const totalCount = currentItems.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const overdueTasks = currentItems.filter(item => {
    if (item.isCompleted || !item.dueTime) return false;
    const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    return currentTime > item.dueTime;
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <CheckSquare className="w-8 h-8 mr-3 text-yellow-600" />
          Daily Task Checklist for Warden
        </h1>
        <p className="text-gray-600 mt-2">Manage and track daily hostel management tasks</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckSquare className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-green-600">{completionPercentage}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Check className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-blue-600">{completedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{totalCount - completedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-red-600">{overdueTasks.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <Calendar className="w-5 h-5 text-gray-600" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-yellow-500"
          />
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold">Daily Progress</h3>
          <span className="text-sm text-gray-600">{completedCount}/{totalCount} tasks completed</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Overdue Tasks Alert */}
      {overdueTasks.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <h3 className="font-semibold text-red-800">Overdue Tasks</h3>
          </div>
          <p className="text-red-700 mt-1">You have {overdueTasks.length} overdue task{overdueTasks.length > 1 ? 's' : ''} that require immediate attention.</p>
        </div>
      )}

      {/* Checklist Items */}
      <div className="space-y-4">
        {currentItems.map((item) => (
          <div 
            key={item.id} 
            className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(item.priority)} p-6 transition-all duration-200 ${
              item.isCompleted ? 'opacity-75' : ''
            }`}
          >
            <div className="flex items-start space-x-4">
              <button
                onClick={() => toggleItem(item.id)}
                className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  item.isCompleted
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'border-gray-300 hover:border-green-500'
                }`}
              >
                {item.isCompleted && <Check className="w-3 h-3" />}
              </button>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <h3 className={`font-semibold ${item.isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {item.title}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                      {item.category}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {item.dueTime && (
                      <div className={`flex items-center text-sm ${
                        overdueTasks.includes(item) ? 'text-red-600' : 'text-gray-500'
                      }`}>
                        <Clock className="w-4 h-4 mr-1" />
                        {item.dueTime}
                      </div>
                    )}
                    {item.completedAt && (
                      <div className="flex items-center text-sm text-green-600">
                        <Check className="w-4 h-4 mr-1" />
                        {item.completedAt}
                      </div>
                    )}
                  </div>
                </div>

                <p className={`mb-3 ${item.isCompleted ? 'line-through text-gray-500' : 'text-gray-700'}`}>
                  {item.description}
                </p>

                {item.assignedArea && (
                  <div className="flex items-center text-sm text-gray-500">
                    <span className="font-medium">Area:</span>
                    <span className="ml-1">{item.assignedArea}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {currentItems.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <CheckSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No tasks for this date</h3>
            <p className="text-gray-600">Add some tasks to get started with your daily checklist.</p>
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Task</h3>
            
            <form onSubmit={addNewItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newItemForm.title}
                  onChange={(e) => setNewItemForm({ ...newItemForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newItemForm.description}
                  onChange={(e) => setNewItemForm({ ...newItemForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={newItemForm.category}
                    onChange={(e) => setNewItemForm({ ...newItemForm, category: e.target.value as ChecklistItem['category'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="maintenance">Maintenance</option>
                    <option value="security">Security</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="administration">Administration</option>
                    <option value="safety">Safety</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={newItemForm.priority}
                    onChange={(e) => setNewItemForm({ ...newItemForm, priority: e.target.value as ChecklistItem['priority'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Time</label>
                  <input
                    type="time"
                    value={newItemForm.dueTime}
                    onChange={(e) => setNewItemForm({ ...newItemForm, dueTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Area</label>
                  <input
                    type="text"
                    value={newItemForm.assignedArea}
                    onChange={(e) => setNewItemForm({ ...newItemForm, assignedArea: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                    placeholder="Block A, Common Area, etc."
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}