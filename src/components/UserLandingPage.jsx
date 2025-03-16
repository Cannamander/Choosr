import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { FaUserCircle, FaTrophy } from 'react-icons/fa';

// Define a mapping of category keys to conversational titles
const categoryTitles = {
  'Food & Drink': 'What are we eating?!',
  'Productivity': 'How are we staying busy today?',
  'Fitness & Movement': 'How are we moving today?',
  'Entertainment': 'What are we watching or playing?',
  'Social & Communication': 'Who are we connecting with today?',
  'Self-Care & Mental Wellness': 'How are we taking care of ourselves today?',
  // Add more categories as needed
};

function UserLandingPage({ onSelectionsCleared }) {
  const [user, setUser] = useState(null);
  const [selections, setSelections] = useState([]);
  const [favorite, setFavorite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error('User not authenticated');
        }

        setUser(user);

        const { data: selections, error: selectionsError } = await supabase
          .from('user_selections')
          .select('id, category, option_id, created_at, category_options(name)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (selectionsError) throw selectionsError;

        console.log('Fetched selections:', selections);
        setSelections(selections);

        // Determine the favorite selection
        const favoriteSelection = selections.reduce((max, selection) => 
          selection.weight > (max?.weight || 0) ? selection : max, null
        );

        setFavorite(favoriteSelection);
      } catch (error) {
        console.error('Error fetching user info or selections:', error);
        setError('Failed to load user data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserInfo();
  }, []);

  const handleRemoveSelection = async (selectionId) => {
    try {
      const { error } = await supabase
        .from('user_selections')
        .delete()
        .eq('id', selectionId);

      if (error) {
        throw error;
      } else {
        setSelections(selections.filter((selection) => selection.id !== selectionId));
      }
    } catch (error) {
      console.error('Error removing selection:', error);
    }
  };

  const handleRemoveAllSelections = async () => {
    if (!user) {
      console.error('No user found');
      return;
    }

    console.log('Attempting to remove all selections for user:', user.id);

    try {
      const { error } = await supabase
        .from('user_selections')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        throw error;
      } else {
        console.log('All selections removed');
        setSelections([]); // Clear the selections state
        console.log('Selections state cleared:', selections);
        if (onSelectionsCleared) onSelectionsCleared(); // Notify to unlock categories
      }
    } catch (error) {
      console.error('Error removing all selections:', error);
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

  console.log('Grouped selections:', groupedSelections); // Debugging line

  if (loading) {
    return <p>Loading user information...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4">
      {/* Profile Section */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <FaUserCircle className="text-4xl text-white mr-4" />
          <div>
            <h2 className="text-xl font-bold">{user.email}</h2>
            <Link to="/settings" className="text-blue-400 hover:underline">Settings</Link>
          </div>
        </div>
      </div>

      {/* Current Selections */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">Your Current Selections</h3>
        {Object.keys(groupedSelections).length > 0 ? (
          Object.entries(groupedSelections).map(([category, selections]) => (
            <div key={category} className="mb-4">
              <h4 className="text-md font-semibold mb-2">{categoryTitles[category] || category}</h4>
              <ul className="list-disc pl-5">
                {selections.map((selection) => (
                  <li key={selection.id} className="flex justify-between items-center">
                    <span>{selection.category_options.name}</span>
                    <button
                      onClick={() => handleRemoveSelection(selection.id)}
                      className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-transform transform hover:scale-105"
                    >
                      X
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

      {/* Favorites Card */}
      {favorite && (
        <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <FaTrophy className="text-yellow-400 mr-2" /> My Favs
          </h3>
          <p className="text-md">{favorite.category}: {favorite.category_options.name}</p>
        </div>
      )}

      {/* Previous Selections Card */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">Previous Selections</h3>
        <ul className="list-disc pl-5">
          {selections.map((selection) => (
            <li key={selection.id}>
              {new Date(selection.created_at).toLocaleString()}: {selection.category} - {selection.category_options.name}
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={handleRemoveAllSelections}
        className="bg-red-500 text-white p-3 rounded-full mt-4 hover:bg-red-600 transition-transform transform hover:scale-105"
      >
        Remove All Selections
      </button>
    </div>
  );
}

export default UserLandingPage; 