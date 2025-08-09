import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Shield, Download, QrCode, CreditCard, Calendar, MapPin } from 'lucide-react';

interface GatePass {
  id: string;
  studentName: string;
  purpose: string;
  destination: string;
  expectedReturn: string;
  status: 'active' | 'expired' | 'used';
  issuedDate: string;
  validUntil: string;
}

export default function DigitalID() {
  const { user } = useAuth();
  const [showGatePassModal, setShowGatePassModal] = useState(false);
  const [gatePasses, setGatePasses] = useState<GatePass[]>([
    {
      id: '1',
      studentName: 'John Doe',
      purpose: 'Medical Appointment',
      destination: 'City Hospital',
      expectedReturn: '18:00',
      status: 'active',
      issuedDate: '2024-01-15',
      validUntil: '2024-01-15'
    }
  ]);

  const [gatePassForm, setGatePassForm] = useState({
    purpose: '',
    destination: '',
    expectedReturn: '',
    validUntil: ''
  });

  const handleGatePassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newGatePass: GatePass = {
      id: Date.now().toString(),
      studentName: user?.name || 'Student',
      purpose: gatePassForm.purpose,
      destination: gatePassForm.destination,
      expectedReturn: gatePassForm.expectedReturn,
      status: 'active',
      issuedDate: new Date().toISOString().split('T')[0],
      validUntil: gatePassForm.validUntil
    };

    setGatePasses([...gatePasses, newGatePass]);
    setGatePassForm({ purpose: '', destination: '', expectedReturn: '', validUntil: '' });
    setShowGatePassModal(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'used': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const generateQRCode = (passId: string) => {
    return `GATE_PASS_${passId}_${Date.now()}`;
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Shield className="w-8 h-8 mr-3 text-indigo-600" />
          Digital ID & Gate Pass System
        </h1>
        <p className="text-gray-600 mt-2">Digital identification and gate pass management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Digital ID Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <CreditCard className="w-6 h-6 mr-2 text-blue-600" />
            Digital ID Card
          </h2>

          <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-xl p-6 text-white">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">Smart Hostel Management</h3>
                <p className="text-sm opacity-90">Student ID Card</p>
              </div>
              <Shield className="w-8 h-8 opacity-75" />
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-xl font-bold">{user?.name}</p>
              <p className="text-sm opacity-90">ID: SH{user?.id?.padStart(6, '0')}</p>
              <p className="text-sm opacity-90">Room: {user?.roomNumber || 'N/A'}</p>
              <p className="text-sm opacity-90">Block: {user?.hostelBlock || 'N/A'}</p>
              <p className="text-sm opacity-90 capitalize">Role: {user?.role}</p>
            </div>

            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs opacity-75">Valid Until</p>
                <p className="text-sm">Dec 2024</p>
              </div>
              <div className="bg-white bg-opacity-20 p-2 rounded">
                <QrCode className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex space-x-3">
            <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Download ID</span>
            </button>
            <button className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center justify-center space-x-2">
              <QrCode className="w-4 h-4" />
              <span>QR Code</span>
            </button>
          </div>
        </div>

        {/* Gate Pass Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold flex items-center">
              <MapPin className="w-6 h-6 mr-2 text-green-600" />
              Gate Pass
            </h2>
            {user?.role === 'student' && (
              <button
                onClick={() => setShowGatePassModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
              >
                Request Pass
              </button>
            )}
          </div>

          <div className="space-y-4">
            {gatePasses
              .filter(pass => user?.role !== 'student' || pass.studentName === user?.name)
              .map((pass) => (
              <div key={pass.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{pass.studentName}</h3>
                    <p className="text-sm text-gray-600">{pass.purpose}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(pass.status)}`}>
                    {pass.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                  <div>
                    <p><strong>Destination:</strong> {pass.destination}</p>
                    <p><strong>Return by:</strong> {pass.expectedReturn}</p>
                  </div>
                  <div>
                    <p><strong>Issued:</strong> {pass.issuedDate}</p>
                    <p><strong>Valid until:</strong> {pass.validUntil}</p>
                  </div>
                </div>

                {pass.status === 'active' && (
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <QrCode className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-mono text-gray-600">
                        {generateQRCode(pass.id)}
                      </span>
                    </div>
                    <button className="bg-indigo-600 text-white px-3 py-1 rounded text-xs hover:bg-indigo-700">
                      Show QR
                    </button>
                  </div>
                )}
              </div>
            ))}

            {gatePasses.filter(pass => user?.role !== 'student' || pass.studentName === user?.name).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>No gate passes found</p>
                {user?.role === 'student' && (
                  <p className="text-sm">Request a gate pass to go outside</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gate Pass Request Modal */}
      {showGatePassModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Request Gate Pass</h3>
            
            <form onSubmit={handleGatePassSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                <input
                  type="text"
                  value={gatePassForm.purpose}
                  onChange={(e) => setGatePassForm({ ...gatePassForm, purpose: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Medical appointment, shopping, etc."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                <input
                  type="text"
                  value={gatePassForm.destination}
                  onChange={(e) => setGatePassForm({ ...gatePassForm, destination: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="City Hospital, Market, etc."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Time</label>
                  <input
                    type="time"
                    value={gatePassForm.expectedReturn}
                    onChange={(e) => setGatePassForm({ ...gatePassForm, expectedReturn: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                  <input
                    type="date"
                    value={gatePassForm.validUntil}
                    onChange={(e) => setGatePassForm({ ...gatePassForm, validUntil: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowGatePassModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Request Gate Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}