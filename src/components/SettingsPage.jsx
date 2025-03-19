import React, { useState, useEffect, useRef } from 'react';
import { FaLock, FaSave, FaTimes } from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

const categories = [
  { name: 'Food & Drink', options: ['Pizza', 'Sushi', 'Burgers'] },
  { name: 'Entertainment', options: ['Movies', 'Games', 'Music'] },
  { name: 'Productivity', options: ['Pomodoro', 'To-Do List', 'Calendar'] },
  { name: 'Fitness & Movement', options: ['Yoga', 'Running', 'Gym'] },
  { name: 'Social & Communication', options: ['Chat', 'Video Call', 'Email'] },
  { name: 'Self-Care & Mental Wellness', options: ['Meditation', 'Reading', 'Journaling'] },
];

function SettingsPage() {
  const [displayName, setDisplayName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [preferences, setPreferences] = useState(() => {
    const initialPreferences = {};
    categories.forEach(category => {
      initialPreferences[category.name] = new Set(category.options); // Select all options by default
    });
    return initialPreferences;
  });
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error fetching user:', error);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('users')
        .select('display_name')
        .eq('id', user.id)
        .single();

      if (fetchError) {
        console.error('Error fetching display name:', fetchError);
      } else {
        setDisplayName(data.display_name || '');
      }
    };

    const fetchPreferences = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error fetching user:', error);
        return;
      }

      const { data: preferencesData, error: preferencesError } = await supabase
        .from('user_preferences')
        .select('category, option, is_selected')
        .eq('user_id', user.id);

      if (preferencesError) {
        console.error('Error fetching preferences:', preferencesError);
      } else {
        const newPreferences = {};
        categories.forEach(category => {
          newPreferences[category.name] = new Set(
            preferencesData
              .filter(pref => pref.category === category.name && pref.is_selected)
              .map(pref => pref.option)
          );
        });
        setPreferences(newPreferences);
      }
    };

    fetchUserData();
    fetchPreferences();
  }, []);

  const handleSaveDisplayName = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      console.error('Error fetching user:', error);
      return;
    }

    const { error: updateError } = await supabase
      .from('users')
      .update({ display_name: displayName })
      .eq('id', user.id);

    if (updateError) {
      console.error('Error updating display name:', updateError);
    } else {
      console.log('Display name saved:', displayName);
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure? This action cannot be undone.')) {
      const { error } = await supabase.auth.api.deleteUser();
      if (error) {
        console.error('Error deleting account:', error);
      } else {
        alert('Account deleted successfully.');
      }
    }
  };

  const handlePreferenceChange = async (category, option) => {
    setPreferences((prevPreferences) => {
      const newPreferences = new Set(prevPreferences[category]);
      if (newPreferences.has(option)) {
        newPreferences.delete(option);
      } else {
        newPreferences.add(option);
      }
      return {
        ...prevPreferences,
        [category]: newPreferences,
      };
    });

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      console.error('Error fetching user:', error);
      return;
    }

    const isSelected = preferences[category].has(option);
    const { error: upsertError } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: user.id,
        category,
        option,
        is_selected: isSelected,
      }, { onConflict: ['user_id', 'category', 'option'] });

    if (upsertError) {
      console.error('Error updating preferences:', upsertError);
    }
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Scroll-fast
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h2 className="text-3xl font-bold mb-6">Settings</h2>
      <div className="w-full max-w-lg bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
        {/* Account Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Account Settings</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span>Display Name</span>
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="bg-gray-800 text-white rounded px-3 py-1"
                  />
                  <FaSave
                    className="text-green-500 cursor-pointer"
                    onClick={handleSaveDisplayName}
                  />
                  <FaTimes
                    className="text-red-500 cursor-pointer"
                    onClick={handleCancelEdit}
                  />
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">{displayName}</span>
                  <button
                    className="text-blue-500 hover:text-blue-700"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preferences Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Preferences</h3>
          <div
            className="flex hide-scrollbar cursor-grab"
            style={{ overflowX: 'auto' }}
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
          >
            {categories.map((category) => (
              <div key={category.name} className="min-w-[200px] bg-gray-800 rounded-lg p-4 mr-4">
                <h4 className="text-lg font-semibold">{category.name}</h4>
                <div className="flex flex-wrap">
                  {category.options.map((option) => (
                    <label key={option} className="flex items-center mr-4">
                      <input
                        type="checkbox"
                        name={category.name}
                        value={option}
                        checked={preferences[category.name].has(option)}
                        onChange={() => handlePreferenceChange(category.name, option)}
                        className="form-checkbox text-blue-500"
                      />
                      <span className="ml-2">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Privacy Settings</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center mt-4">
              <button
                className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
                onClick={handleDeleteAccount}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>

        {/* Contact and FAQ */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Support</h3>
          <div className="space-y-2">
            <button
              className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 w-full"
              onClick={() => window.location.href = 'mailto:support@example.com'}
            >
              Contact Us
            </button>
            <Link to="/faq" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 w-full block text-center">
              FAQ
            </Link>
          </div>
        </div>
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

export default SettingsPage; 