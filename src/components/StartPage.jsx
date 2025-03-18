import React from 'react';
import { Link } from 'react-router-dom';

function StartPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">Welcome to Your Journey</h2>
        <p className="text-center mb-4">
          Let us ease your decision fatigue. Ready to let us think for you?
        </p>
        <div className="flex justify-center">
          <Link to="/" className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-transform transform hover:scale-105">
            Choos for me
          </Link>
        </div>
      </div>
    </div>
  );
}

export default StartPage; 