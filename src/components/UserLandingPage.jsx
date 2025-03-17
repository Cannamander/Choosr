import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';

const categoryTitles = {
  'Food & Drink': 'What are we eating?!',
  'Productivity': 'How are we staying busy today?',
  'Fitness & Movement': 'How are we moving today?',
  'Entertainment': 'What are we watching or playing?',
  'Social & Communication': 'Who are we connecting with today?',
  'Self-Care & Mental Wellness': 'How are we taking care of ourselves today?',
};

function UserLandingPage({ onSelectionUnlock }) {
  const [user, setUser] = useState(null);
  const [selections, setSelections] = useState([]);
  const [chartToppers, setChartToppers] = useState([]);
  const [previousSelections, setPreviousSelections] = useState([]);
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
          .select('id, category, option_id, created_at, active, category_options(name, weight)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (selectionsError) {
          console.error('Error fetching selections:', selectionsError);
          throw selectionsError;
        }

        console.log('Fetched selections:', selections);
        setSelections(selections.filter(selection => selection.active));
        setPreviousSelections(selections);

        const sortedSelections = [...selections].sort((a, b) => b.category_options.weight - a.category_options.weight);
        setChartToppers(sortedSelections.slice(0, 3));
      } catch (error) {
        console.error('Error fetching user info or selections:', error);
        setError('Failed to load user data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserInfo();
  }, []);

  const handleRemoveSelection = async (selectionId, category, optionId) => {
    try {
      const { error } = await supabase
        .from('user_selections')
        .update({ active: false })
        .eq('id', selectionId);

      if (error) {
        throw error;
      } else {
        setSelections(selections.filter((selection) => selection.id !== selectionId));
        if (onSelectionUnlock) {
          console.log(`Calling onSelectionUnlock for category: ${category}, optionId: ${optionId}`);
          onSelectionUnlock(category, optionId);
        }
      }
    } catch (error) {
      console.error('Error removing selection:', error);
    }
  };

  const groupedSelections = selections.reduce((acc, selection) => {
    if (!acc[selection.category]) {
      acc[selection.category] = [];
    }
    acc[selection.category].push(selection);
    return acc;
  }, {});

  console.log('Grouped selections:', groupedSelections);

  const handleRoulette = () => {
    if (selections.length > 0) {
      const randomSelection = selections[Math.floor(Math.random() * selections.length)];
      alert(`Roulette selected: ${randomSelection.category_options.name}`);
    } else {
      alert('No selections available for roulette.');
    }
  };

  const handleCoinToss = () => {
    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    alert(`Coin toss result: ${result}`);
  };

  if (loading) {
    return <p>Loading user information...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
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
                      onClick={() => handleRemoveSelection(selection.id, category, selection.option_id)}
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

      {/* Roulette and Coin Toss Buttons */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={handleRoulette}
          className="bg-blue-500 text-white p-3 rounded-full hover:bg-blue-600 transition-transform transform hover:scale-105"
        >
          Roulette
        </button>
        <button
          onClick={handleCoinToss}
          className="bg-green-500 text-white p-3 rounded-full hover:bg-green-600 transition-transform transform hover:scale-105"
        >
          Coin Toss
        </button>
      </div>

      {/* My Chart Toppers Card */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">My Chart Toppers</h3>
        <ul className="list-disc pl-5">
          {chartToppers.map((selection) => (
            <li key={selection.id}>
              {selection.category}: {selection.category_options.name} (Weight: {selection.category_options.weight})
            </li>
          ))}
        </ul>
      </div>

      {/* Previous Selections Card */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">Previous Selections</h3>
        <ul className="list-disc pl-5">
          {previousSelections.map((selection) => (
            <li key={selection.id}>
              {new Date(selection.created_at).toLocaleString()}: {selection.category} - {selection.category_options.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default UserLandingPage;