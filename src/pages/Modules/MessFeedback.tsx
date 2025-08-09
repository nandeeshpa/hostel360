import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { MessageSquare, Star, Calendar, Clock, ChefHat, Plus } from 'lucide-react';
import { addFeedback, addPrebooking, getFeedbacks, getPrebookings, StoredFeedback, StoredPrebooking } from '../../utils/localStore';

interface MealItem {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner';
  date: string;
  rating: number;
  reviews: number;
}

export default function MessFeedback() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'menu' | 'feedback' | 'prebooking'>('menu');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showPrebookingModal, setShowPrebookingModal] = useState(false);
  
  const [todaysMenu] = useState<MealItem[]>([
    {
      id: '1',
      name: 'Aloo Paratha + Curd + Pickle',
      type: 'breakfast',
      date: '2024-01-15',
      rating: 4.2,
      reviews: 45
    },
    {
      id: '2',
      name: 'Dal Rice + Sabji + Roti + Salad',
      type: 'lunch',
      date: '2024-01-15',
      rating: 3.8,
      reviews: 67
    },
    {
      id: '3',
      name: 'Paneer Butter Masala + Roti + Rice',
      type: 'dinner',
      date: '2024-01-15',
      rating: 4.5,
      reviews: 89
    }
  ]);

  const [feedbacks, setFeedbacks] = useState<StoredFeedback[]>(getFeedbacks());
  const [prebookings, setPrebookings] = useState<StoredPrebooking[]>(getPrebookings());

  useEffect(() => {
    setFeedbacks(getFeedbacks());
    setPrebookings(getPrebookings());
  }, []);

  const [feedbackForm, setFeedbackForm] = useState({
    mealType: 'breakfast',
    rating: 5,
    comment: ''
  });

  const [prebookingForm, setPrebookingForm] = useState({
    mealType: 'breakfast',
    date: '',
    preferences: ''
  });

  const submitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const newFeedback = addFeedback({
      studentId: user?.id || '',
      studentName: user?.name || 'Anonymous',
      mealType: feedbackForm.mealType,
      rating: feedbackForm.rating,
      comment: feedbackForm.comment,
    });
    setFeedbacks([...feedbacks, newFeedback]);
    setFeedbackForm({ mealType: 'breakfast', rating: 5, comment: '' });
    setShowFeedbackModal(false);
  };

  const submitPrebooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const newPrebooking = addPrebooking({
      studentId: user.id,
      studentName: user.name,
      mealType: prebookingForm.mealType,
      date: prebookingForm.date,
      preferences: prebookingForm.preferences,
    });
    setPrebookings([...prebookings, newPrebooking]);
    setPrebookingForm({ mealType: 'breakfast', date: '', preferences: '' });
    setShowPrebookingModal(false);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const renderMenu = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Today's Menu</h2>
        <div className="text-sm text-gray-600">
          {new Date().toLocaleDateString()}
        </div>
      </div>

      <div className="grid gap-4">
        {todaysMenu.map((meal) => (
          <div key={meal.id} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <ChefHat className="w-5 h-5 text-orange-600" />
                  <span className="text-sm font-medium text-orange-600 capitalize">
                    {meal.type}
                  </span>
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    {meal.type === 'breakfast' ? '8:00 - 10:00 AM' : 
                     meal.type === 'lunch' ? '12:00 - 2:00 PM' : '7:00 - 9:00 PM'}
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{meal.name}</h3>
                
                <div className="flex items-center space-x-2">
                  <div className="flex items-center">
                    {renderStars(Math.floor(meal.rating))}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{meal.rating.toFixed(1)}</span>
                  <span className="text-sm text-gray-500">({meal.reviews} reviews)</span>
                </div>
              </div>
              
              {user?.role === 'student' && (
                <button
                  onClick={() => setShowFeedbackModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                >
                  Rate Meal
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFeedback = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Meal Feedback</h2>
        {user?.role === 'student' && (
          <button
            onClick={() => setShowFeedbackModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            <span>Add Feedback</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {feedbacks.map((feedback) => (
          <div key={feedback.id} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{feedback.studentName}</h3>
                <p className="text-sm text-gray-600 capitalize">{feedback.mealType} - {feedback.date}</p>
              </div>
              <div className="flex items-center">
                {renderStars(feedback.rating)}
              </div>
            </div>
            <p className="text-gray-700">{feedback.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPrebooking = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Meal Pre-booking</h2>
        {user?.role === 'student' && (
          <button
            onClick={() => setShowPrebookingModal(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-purple-700"
          >
            <Plus className="w-4 h-4" />
            <span>Pre-book Meal</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {prebookings.filter(pb => user?.role !== 'student' || pb.studentName === user?.name).map((booking) => (
          <div key={booking.id} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">{booking.studentName}</h3>
                <p className="text-sm text-gray-600 capitalize">{booking.mealType} - {booking.date}</p>
                {booking.preferences && (
                  <p className="text-sm text-gray-600 mt-2">Preferences: {booking.preferences}</p>
                )}
              </div>
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium">
                Pre-booked
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <MessageSquare className="w-8 h-8 mr-3 text-orange-600" />
          Mess Feedback & Meal Pre-booking
        </h1>
        <p className="text-gray-600 mt-2">Rate meals and pre-book your preferences</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('menu')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'menu'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Today's Menu
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'feedback'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Feedback
          </button>
          <button
            onClick={() => setActiveTab('prebooking')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'prebooking'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Pre-booking
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'menu' && renderMenu()}
      {activeTab === 'feedback' && renderFeedback()}
      {activeTab === 'prebooking' && renderPrebooking()}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Submit Meal Feedback</h3>
            
            <form onSubmit={submitFeedback} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meal Type</label>
                <select
                  value={feedbackForm.mealType}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, mealType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setFeedbackForm({ ...feedbackForm, rating })}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          rating <= feedbackForm.rating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                <textarea
                  value={feedbackForm.comment}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  rows={3}
                  placeholder="Share your feedback about the meal..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pre-booking Modal */}
      {showPrebookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Pre-book Meal</h3>
            
            <form onSubmit={submitPrebooking} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meal Type</label>
                <select
                  value={prebookingForm.mealType}
                  onChange={(e) => setPrebookingForm({ ...prebookingForm, mealType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={prebookingForm.date}
                  onChange={(e) => setPrebookingForm({ ...prebookingForm, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Special Preferences</label>
                <textarea
                  value={prebookingForm.preferences}
                  onChange={(e) => setPrebookingForm({ ...prebookingForm, preferences: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows={2}
                  placeholder="Extra rice, less spicy, etc."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPrebookingModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Pre-book Meal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}