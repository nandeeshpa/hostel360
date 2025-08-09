import React, { useState, useEffect } from 'react';
import { QrCode, Camera, CheckCircle, XCircle, Clock } from 'lucide-react';

interface ScanRecord {
  id: string;
  studentName: string;
  timestamp: string;
  location: string;
  status: 'success' | 'failed';
}

export default function MissionEntry() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string>('');
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([
    {
      id: '1',
      studentName: 'John Doe',
      timestamp: '2024-01-15 14:30:00',
      location: 'Main Gate',
      status: 'success'
    },
    {
      id: '2',
      studentName: 'Jane Smith',
      timestamp: '2024-01-15 14:25:00',
      location: 'Hostel Block A',
      status: 'success'
    }
  ]);

  const startScanning = () => {
    setIsScanning(true);
    // Simulate QR code scanning
    setTimeout(() => {
      const mockScanResult = `STUDENT_${Date.now()}`;
      setScanResult(mockScanResult);
      setIsScanning(false);
      
      // Add to scan history
      const newRecord: ScanRecord = {
        id: Date.now().toString(),
        studentName: 'Current User',
        timestamp: new Date().toLocaleString(),
        location: 'Main Gate',
        status: 'success'
      };
      setScanHistory(prev => [newRecord, ...prev]);
    }, 3000);
  };

  const generateQRCode = () => {
    const qrData = `ENTRY_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    return qrData;
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <QrCode className="w-8 h-8 mr-3 text-green-600" />
          Mission Entry Monitoring
        </h1>
        <p className="text-gray-600 mt-2">QR Code based entry and exit monitoring</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Scanner Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Camera className="w-6 h-6 mr-2 text-blue-600" />
            QR Code Scanner
          </h2>

          <div className="text-center">
            {!isScanning ? (
              <div className="space-y-4">
                <div className="w-64 h-64 mx-auto bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <QrCode className="w-24 h-24 text-gray-400" />
                </div>
                <button
                  onClick={startScanning}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center space-x-2 mx-auto"
                >
                  <Camera className="w-5 h-5" />
                  <span>Start Scanning</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-64 h-64 mx-auto bg-green-100 rounded-lg flex items-center justify-center animate-pulse">
                  <div className="text-center">
                    <Camera className="w-16 h-16 text-green-600 mx-auto mb-4" />
                    <p className="text-green-700 font-semibold">Scanning...</p>
                    <p className="text-sm text-gray-600">Point camera at QR code</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsScanning(false)}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            )}

            {scanResult && (
              <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <span className="text-green-800 font-semibold">Scan Successful!</span>
                </div>
                <p className="text-sm text-gray-600 mt-2">Entry recorded: {scanResult}</p>
              </div>
            )}
          </div>
        </div>

        {/* QR Code Generator */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <QrCode className="w-6 h-6 mr-2 text-purple-600" />
            Generate Entry QR
          </h2>

          <div className="text-center space-y-4">
            <div className="w-48 h-48 mx-auto bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
              <div className="bg-black text-white p-4 text-xs font-mono break-all">
                QR: {generateQRCode()}
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Scan this QR code for entry</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                Generate New QR
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scan History */}
      <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold flex items-center">
            <Clock className="w-6 h-6 mr-2 text-blue-600" />
            Recent Entry Logs
          </h2>
        </div>
        
        <div className="p-6">
          <div className="space-y-3">
            {scanHistory.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  {record.status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <div>
                    <p className="font-semibold text-gray-900">{record.studentName}</p>
                    <p className="text-sm text-gray-600">{record.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-900">{record.timestamp}</p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    record.status === 'success' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {record.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}