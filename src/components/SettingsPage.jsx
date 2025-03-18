import React from 'react';
import { FaLock } from 'react-icons/fa';

function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>
      
      {/* Profile Settings */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2 flex items-center">
          Profile Settings <FaLock className="ml-2 text-yellow-500" />
        </h2>
        <p className="text-center text-gray-400">Coming Soon!</p>
      </div>

      {/* Notification Settings */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2 flex items-center">
          Notification Settings <FaLock className="ml-2 text-yellow-500" />
        </h2>
        <p className="text-center text-gray-400">Coming Soon!</p>
      </div>

      {/* Privacy Settings */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2 flex items-center">
          Privacy Settings <FaLock className="ml-2 text-yellow-500" />
        </h2>
        <p className="text-center text-gray-400">Coming Soon!</p>
      </div>
    </div>
  );
}

export default SettingsPage; 