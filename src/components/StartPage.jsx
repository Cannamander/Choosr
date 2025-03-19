import React from 'react';
import { Link } from 'react-router-dom';
import { FaClipboardList, FaLightbulb, FaCheckCircle } from 'react-icons/fa';

function StartPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">Welcome to Your Journey</h2>
        <p className="text-center mb-4">
          Tired of having to make trivial decisions? Hand Choosr the remote, we carefully curate suggestions based on your preferences!
        </p>
        <div className="bg-gray-800 rounded-lg shadow-lg p-6 max-w-md w-full text-center mt-4">
          <h3 className="text-xl font-semibold mb-4">How to Use Choosr</h3>
          <div className="flex flex-col items-center space-y-4">
            {/* Step 1 */}
            <div className="flex items-center space-x-3">
              <FaClipboardList className="text-3xl text-blue-500" />
              <div>
                <h4 className="text-lg font-semibold">Step 1: Select a Category</h4>
                <p className="text-sm">Pick the category that matches your decision type.</p>
              </div>
            </div>
            {/* Step 2 */}
            <div className="flex items-center space-x-3">
              <FaLightbulb className="text-3xl text-green-500" />
              <div>
                <h4 className="text-lg font-semibold">Step 2: Choosr Provides Suggestions</h4>
                <p className="text-sm">Choosr provides sugestions based on your tastes.</p>
              </div>
            </div>
            {/* Step 3 */}
            <div className="flex items-center space-x-3">
              <FaCheckCircle className="text-3xl text-yellow-500" />
              <div>
                <h4 className="text-lg font-semibold">Step 3: Accept and Enjoy!</h4>
                <p className="text-sm">Confirm your selection to move on with your day, or pass for more curated suggestions!</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-center mt-4">
          <Link to="/" className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-transform transform hover:scale-105">
            Choos for me
          </Link>
        </div>
      </div>
    </div>
  );
}

export default StartPage; 