import React from 'react';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="bg-gray-800 p-4 text-white">
      <nav className="container mx-auto flex justify-between">
        <div className="text-lg font-bold">
          <Link to="/">Choosr</Link>
        </div>
        <ul className="flex space-x-4">
          <li>
            <Link to="/" className="hover:underline">
              Categories
            </Link>
          </li>
          <li>
            <Link to="/your-selections" className="hover:underline">
              Your Selections
            </Link>
          </li>
          <li>
            <Link to="/auth" className="hover:underline">
              Auth
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export default Header; 