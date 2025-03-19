import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { FaUserCircle, FaUtensils, FaDumbbell, FaTv, FaUserFriends, FaSpa, FaBriefcase, FaTrophy, FaCheckCircle } from 'react-icons/fa';

const categoryTitles = {
  'Food & Drink': 'What are we eating?!',
  'Productivity': 'How are we staying busy today?',
  'Fitness & Movement': 'How are we moving today?',
  'Entertainment': 'What are we watching or playing?',
  'Social & Communication': 'Who are we connecting with today?',
  'Self-Care & Mental Wellness': 'How are we taking care of ourselves today?',
};

const categoryIcons = {
  'Food & Drink': <FaUtensils />,
  'Entertainment': <FaTv />,
  'Productivity': <FaBriefcase />,
  'Fitness & Movement': <FaDumbbell />,
  'Social & Communication': <FaUserFriends />,
  'Self-Care & Mental Wellness': <FaSpa />,
};

function UserLandingPage({ onSelectionUnlock }) {
  const [user, setUser] = useState(null);
  const [selections, setSelections] = useState([]);
  const [activeSelections, setActiveSelections] = useState([]);
  const [chartToppers, setChartToppers] = useState([]);
  const [previousSelections, setPreviousSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error('User not authenticated');
        }

        setUser(user);

        const { data: userSelections, error: selectionsError } = await supabase
          .from('user_selections')
          .select('id, category, option_id, created_at, active, weight, category_options(name)')
          .eq('user_id', user.id)
          .order('weight', { ascending: false });

        if (selectionsError) {
          console.error('Error fetching user selections:', selectionsError);
          throw selectionsError;
        }

        console.log('Fetched selections:', userSelections);

        // Filter active selections for My Hub
        const activeSelections = userSelections.filter(sel => sel.active);
        setActiveSelections(activeSelections);

        // Ensure selections are unique by option_id and sort by weight
        const uniqueSelections = Array.from(new Set(userSelections.map(sel => sel.option_id)))
          .map(optionId => userSelections.find(sel => sel.option_id === optionId))
          .sort((a, b) => b.weight - a.weight);

        // Set chart toppers based on top 3 unique weights
        setChartToppers(uniqueSelections.slice(0, 3));

        setSelections(uniqueSelections);
        setPreviousSelections(userSelections);
      } catch (error) {
        console.error('Error fetching user info or selections:', error);
        setError('Failed to load user data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserInfo();
  }, []);

  const handleRemoveSelection = async (selectionId, category) => {
    try {
      console.log(`Attempting to remove selection with ID: ${selectionId}`);
      const { error } = await supabase
        .from('user_selections')
        .update({ active: false })
        .eq('id', selectionId);

      if (error) {
        console.error('Error updating selection to inactive:', error);
        throw error;
      } else {
        console.log(`Selection with ID: ${selectionId} marked as inactive.`);
        // Immediately update the state to reflect the change
        const updatedSelections = selections.filter((selection) => selection.id !== selectionId);
        setSelections(updatedSelections);
        setActiveSelections(updatedSelections.filter(sel => sel.active));
        console.log('Updated selections:', updatedSelections);
        if (onSelectionUnlock) {
          console.log(`Calling onSelectionUnlock for category: ${category}`);
          onSelectionUnlock(category);
        }
      }
    } catch (error) {
      console.error('Error removing selection:', error);
    }
  };

  const groupedActiveSelections = activeSelections.reduce((acc, selection) => {
    if (!acc[selection.category]) {
      acc[selection.category] = [];
    }
    acc[selection.category].push(selection);
    return acc;
  }, {});

  console.log('Grouped active selections:', groupedActiveSelections);

  const handleMouseDown = (e) => {
    const scrollElement = scrollRef.current;
    scrollElement.style.cursor = 'grabbing';
    scrollElement.style.userSelect = 'none';

    const startY = e.pageY - scrollElement.offsetTop;
    const scrollTop = scrollElement.scrollTop;

    const onMouseMove = (e) => {
      const y = e.pageY - scrollElement.offsetTop;
      const walk = y - startY;
      scrollElement.scrollTop = scrollTop - walk;
    };

    const onMouseUp = () => {
      scrollElement.style.cursor = 'grab';
      scrollElement.style.removeProperty('user-select');
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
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

      {/* Hub Card */}
      <div className="w-full max-w-md bg-purple-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4">My Hub</h3>
        {Object.keys(groupedActiveSelections).length > 0 ? (
          Object.entries(groupedActiveSelections).map(([category, selections]) => (
            <div key={category} className="mb-4">
              <h4 className="text-md font-semibold mb-2 flex items-center pl-6">
                <span className="mr-2">{categoryIcons[category]}</span>
                {categoryTitles[category] || category}
              </h4>
              <ul className="list-disc pl-10">
                {selections.map((selection) => (
                  <li key={selection.id} className="flex justify-between items-center ml-6 transition-opacity duration-300 ease-in-out">
                    <span>{selection.category_options.name}</span>
                    <button
                      onClick={() => handleRemoveSelection(selection.id, category)}
                      className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-transform transform hover:scale-105"
                    >
                      <FaCheckCircle className="text-green-500 text-2xl" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))
        ) : (
          <p>No active decisions. Make one now!</p>
        )}
      </div>

      {/* My Chart Toppers Card */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          My Chart Toppers <FaTrophy className="text-yellow-500 ml-1" />
        </h3>
        <ul className="list-decimal pl-5">
          {chartToppers.map((selection, index) => (
            <li key={selection.id} className="flex items-center">
              <span className="mr-2">{categoryIcons[selection.category]}</span>
              <span>{selection.category}: {selection.category_options.name}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Previous Selections Card */}
      <div
        className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-4 mb-6 hide-scrollbar"
        style={{ maxHeight: '300px', overflowY: 'auto', cursor: 'grab' }}
        ref={scrollRef}
        onMouseDown={handleMouseDown}
      >
        <h3 className="text-lg font-bold mb-4">Previous Selections</h3>
        <ul className="list-disc pl-5">
          {previousSelections.map((selection) => (
            <li key={selection.id} className="flex items-center">
              <span className="mr-2">{categoryIcons[selection.category]}</span>
              <span>{new Date(selection.created_at).toLocaleString()}: {selection.category} - {selection.category_options.name}</span>
            </li>
          ))}
        </ul>
      </div>
      <style jsx>{`
        /* Hide scrollbar for WebKit browsers */
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        /* Hide scrollbar for Firefox */
        .hide-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none; /* IE and Edge */
        }
      `}</style>
    </div>
  );
}

export default UserLandingPage;