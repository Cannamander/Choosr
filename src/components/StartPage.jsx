import React from 'react';
import { Link } from 'react-router-dom';

function StartPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center">
      <main className="flex-grow flex flex-col justify-center items-center">
        <h2 className="text-4xl font-bold mb-6">Start Your Journey</h2>
        <p className="text-lg mb-4">
          We alleviate decision fatigue by giving you the option to relieve some of that cognitive load. 
          Get ready to let us do the thinking!
        </p>
        <Link to="/" className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-transform transform hover:scale-105">
          Choos for me
        </Link>
      </main>
    </div>
  );
}

export default StartPage; 