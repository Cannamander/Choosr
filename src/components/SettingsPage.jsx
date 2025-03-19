import React, { useState } from 'react';
import { FaLock, FaSave, FaTimes } from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

function SettingsPage() {
  const [displayName, setDisplayName] = useState('John Doe');
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveDisplayName = () => {
    // Logic to save the display name
    console.log('Display name saved:', displayName);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    // Logic to cancel editing
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure? This action cannot be undone.')) {
      const { error } = await supabase.auth.api.deleteUser();
      if (error) {
        console.error('Error deleting account:', error);
      } else {
        alert('Account deleted successfully.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h2 className="text-3xl font-bold mb-6">Settings</h2>
      <div className="w-full max-w-lg bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
        {/* Account Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Account Settings</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span>Display Name</span>
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="bg-gray-800 text-white rounded px-3 py-1"
                  />
                  <FaSave
                    className="text-green-500 cursor-pointer"
                    onClick={handleSaveDisplayName}
                  />
                  <FaTimes
                    className="text-red-500 cursor-pointer"
                    onClick={handleCancelEdit}
                  />
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">{displayName}</span>
                  <button
                    className="text-blue-500 hover:text-blue-700"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Notification Settings</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span>Email Notifications <FaLock className="ml-2 text-yellow-500" /></span>
              <input type="checkbox" className="form-checkbox h-5 w-5 text-gray-500" disabled />
            </div>
            <div className="flex justify-between items-center">
              <span>Push Notifications <FaLock className="ml-2 text-yellow-500" /></span>
              <input type="checkbox" className="form-checkbox h-5 w-5 text-gray-500" disabled />
            </div>
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Privacy Settings</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span>Profile Visibility <FaLock className="ml-2 text-yellow-500" /></span>
              <select className="bg-gray-800 text-gray-500 rounded px-3 py-1" disabled>
                <option>Public</option>
                <option>Private</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span>Search Visibility <FaLock className="ml-2 text-yellow-500" /></span>
              <select className="bg-gray-800 text-gray-500 rounded px-3 py-1" disabled>
                <option>Visible</option>
                <option>Hidden</option>
              </select>
            </div>
            <div className="flex justify-between items-center mt-4">
              <button
                className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
                onClick={handleDeleteAccount}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>

        {/* Contact and FAQ */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Support</h3>
          <div className="space-y-2">
            <button
              className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 w-full"
              onClick={() => window.location.href = 'mailto:support@example.com'}
            >
              Contact Us
            </button>
            <Link to="/faq" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 w-full block text-center">
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage; 