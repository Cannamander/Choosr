import React from 'react';
import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center">
      <nav className="p-4 bg-gray-200 w-full">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex space-x-4">
            <Link to="/auth" className="mr-4">Sign In/Up</Link>
            <Link to="/start" className="mr-4">Start Page</Link>
            <Link to="/" className="mr-4">Choosr</Link>
            <Link to="/user-landing" className="mr-4">Your Selections</Link>
          </div>
        </div>
      </nav>
      <main className="flex-grow flex flex-col justify-center items-center">
        <h2 className="text-4xl font-bold mb-6">Welcome to Choosr</h2>
        <p className="text-lg mb-4">Make decisions easier with our randomizer tools.</p>
        <Link to="/categories" className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-transform transform hover:scale-105">
          Get Started
        </Link>
      </main>
    </div>
  );
}

export default HomePage; 