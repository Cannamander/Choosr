import React from 'react';
import { useNavigate } from 'react-router-dom';

function StartPage() {
  const navigate = useNavigate();

  const navigateToCategorySelection = () => {
    navigate('/');
  };

  return (
    <div className="start-page p-4">
      <h3 className="text-lg font-bold mb-4">Welcome to Choosr</h3>
      <button
        className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        onClick={navigateToCategorySelection}
      >
        Choos for me
      </button>
      {/* Add additional UI elements here */}
    </div>
  );
}

export default StartPage; 