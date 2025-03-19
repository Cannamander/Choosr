import React from 'react';
import { NavLink } from 'react-router-dom';

function Header() {
  return (
    <nav className="p-4 bg-gray-800 text-white sticky top-0 z-50">
      <NavLink
        to="/auth"
        className={({ isActive }) => (isActive ? 'mr-4 font-bold underline' : 'mr-4')}
      >
        Sign In/Up
      </NavLink>
      <NavLink
        to="/start"
        className={({ isActive }) => (isActive ? 'mr-4 font-bold underline' : 'mr-4')}
      >
        Start Page
      </NavLink>
      <NavLink
        to="/"
        className={({ isActive }) => (isActive ? 'mr-4 font-bold underline' : 'mr-4')}
      >
        Choosr
      </NavLink>
      <NavLink
        to="/user-landing"
        className={({ isActive }) => (isActive ? 'mr-4 font-bold underline' : 'mr-4')}
      >
        Your Selections
      </NavLink>
    </nav>
  );
}

export default Header; 