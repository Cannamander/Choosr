import React from 'react';
import { FaLock } from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

function SettingsPage() {
  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure? This action cannot be undone.')) {
      // Call your delete account API here
      const { error } = await supabase.auth.api.deleteUser();
      if (error) {
        console.error('Error deleting account:', error);
      } else {
        alert('Account deleted successfully.');
        // Log the user out or redirect them
      }
    }
  };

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

      {/* Contact Us */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2">Contact Us</h2>
        <button
          className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
          onClick={() => window.location.href = 'mailto:support@example.com'}
        >
          Email Us
        </button>
      </div>

      {/* Delete Account */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold mb-2">Delete Account</h2>
        <button
          className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
          onClick={handleDeleteAccount}
        >
          Delete Account
        </button>
      </div>

      <Link to="/faq" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
        FAQ
      </Link>
    </div>
  );
}

export default SettingsPage; 