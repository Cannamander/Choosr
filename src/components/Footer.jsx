import React from 'react';
import { FaInstagram, FaTwitter } from 'react-icons/fa';

function Footer() {
  return (
    <footer className="p-4 bg-gray-800 text-white flex justify-end">
      <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="mr-4">
        <FaInstagram className="text-2xl" />
      </a>
      <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
        <FaTwitter className="text-2xl" />
      </a>
    </footer>
  );
}

export default Footer; 