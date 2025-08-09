import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import Dashboard from './pages/Dashboard/Dashboard';
import LeaveManagement from './pages/Modules/LeaveManagement';
import MissionEntry from './pages/Modules/MissionEntry';
import ComplaintTracker from './pages/Modules/ComplaintTracker';
import AttendanceMonitoring from './pages/Modules/AttendanceMonitoring';
import MessFeedback from './pages/Modules/MessFeedback';
import DigitalID from './pages/Modules/DigitalID';
import EmergencyAlert from './pages/Modules/EmergencyAlert';
import NoticeBoard from './pages/Modules/NoticeBoard';
import DailyChecklist from './pages/Modules/DailyChecklist';
import PeerHelp from './pages/Modules/PeerHelp';
import LostAndFound from './pages/Modules/LostAndFound';
import Layout from './components/Layout/Layout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/leave-management" element={
              <ProtectedRoute>
                <LeaveManagement />
              </ProtectedRoute>
            } />
            <Route path="/mission-entry" element={
              <ProtectedRoute>
                <MissionEntry />
              </ProtectedRoute>
            } />
            <Route path="/complaint-tracker" element={
              <ProtectedRoute>
                <ComplaintTracker />
              </ProtectedRoute>
            } />
            <Route path="/attendance-monitoring" element={
              <ProtectedRoute>
                <AttendanceMonitoring />
              </ProtectedRoute>
            } />
            <Route path="/mess-feedback" element={
              <ProtectedRoute>
                <MessFeedback />
              </ProtectedRoute>
            } />
            <Route path="/digital-id" element={
              <ProtectedRoute>
                <DigitalID />
              </ProtectedRoute>
            } />
            <Route path="/emergency-alert" element={
              <ProtectedRoute>
                <EmergencyAlert />
              </ProtectedRoute>
            } />
            <Route path="/notice-board" element={
              <ProtectedRoute>
                <NoticeBoard />
              </ProtectedRoute>
            } />
            <Route path="/daily-checklist" element={
              <ProtectedRoute>
                <DailyChecklist />
              </ProtectedRoute>
            } />
            <Route path="/peer-help" element={
              <ProtectedRoute>
                <PeerHelp />
              </ProtectedRoute>
            } />
            <Route path="/lost-and-found" element={
              <ProtectedRoute>
                <LostAndFound />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;