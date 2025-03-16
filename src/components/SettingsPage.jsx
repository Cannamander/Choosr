import React from 'react';

function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>
      
      {/* Profile Settings */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2">Profile Settings</h2>
        <button className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition-transform transform hover:scale-105">
          Update Profile
        </button>
      </div>

      {/* Notification Settings */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2">Notification Settings</h2>
        <label className="flex items-center">
          <input type="checkbox" className="mr-2" />
          Email Notifications
        </label>
        <label className="flex items-center mt-2">
          <input type="checkbox" className="mr-2" />
          SMS Notifications
        </label>
      </div>

      {/* Privacy Settings */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2">Privacy Settings</h2>
        <button className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition-transform transform hover:scale-105">
          Delete Account
        </button>
      </div>
    </div>
  );
}

export default SettingsPage; 