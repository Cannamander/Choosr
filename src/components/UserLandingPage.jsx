import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

function UserLandingPage() {
  const [selections, setSelections] = useState([]);
  const [userInfo, setUserInfo] = useState({ name: '', profilePic: '', preferences: [] });

  useEffect(() => {
    const fetchUserInfo = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      // Fetch user info (name, profile picture, preferences)
      setUserInfo({
        name: user.email, // Assuming email as a placeholder for name
        profilePic: 'https://via.placeholder.com/150', // Placeholder image URL
        preferences: ['Preference 1', 'Preference 2', 'Preference 3'], // Placeholder preferences
      });

      const { data, error } = await supabase
        .from('user_selections')
        .select('id, category, category_options(name)')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching selections:', error);
      } else {
        setSelections(data);
      }
    };

    fetchUserInfo();
  }, []);

  const handleRemoveSelection = async (selectionId) => {
    const { error } = await supabase
      .from('user_selections')
      .delete()
      .eq('id', selectionId);

    if (error) {
      console.error('Error removing selection:', error);
    } else {
      setSelections(selections.filter((selection) => selection.id !== selectionId));
    }
  };

  // Group selections by category
  const groupedSelections = selections.reduce((acc, selection) => {
    if (!acc[selection.category]) {
      acc[selection.category] = [];
    }
    acc[selection.category].push(selection);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4">
      {/* Profile Section */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <img src={userInfo.profilePic} alt="Profile" className="w-16 h-16 rounded-full mr-4" />
          <div>
            <h2 className="text-xl font-bold">{userInfo.name}</h2>
            <Link to="/settings" className="text-blue-400 hover:underline">Settings</Link>
          </div>
        </div>
      </div>

      {/* Current Selections */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">Current Selections</h3>
        {Object.keys(groupedSelections).length > 0 ? (
          Object.entries(groupedSelections).map(([category, selections]) => (
            <div key={category} className="mb-4">
              <h4 className="text-md font-semibold mb-2">{category}</h4>
              <ul className="list-disc pl-5">
                {selections.map((selection) => (
                  <li key={selection.id} className="flex justify-between items-center">
                    <span>{selection.category_options.name}</span>
                    <button
                      onClick={() => handleRemoveSelection(selection.id)}
                      className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-transform transform hover:scale-105"
                    >
                      ❌
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))
        ) : (
          <p>No selections made yet.</p>
        )}
      </div>

      {/* Current Favorites */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">Current Favorites</h3>
        {/* Placeholder for favorites */}
        <p>Favorites will be displayed here.</p>
      </div>

      {/* Recently Selected Decisions */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">Recently Selected Decisions</h3>
        {/* Placeholder for recent decisions */}
        <p>Recent decisions will be displayed here.</p>
        <button className="text-blue-400 hover:underline mt-2">View More History</button>
      </div>

      {/* Floating Action Button */}
      <button className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-105">
        Make a New Decision
      </button>
    </div>
  );
}

export default UserLandingPage; 