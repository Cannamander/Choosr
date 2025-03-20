import React, { useState, useEffect, useRef, useContext } from 'react';
import { FaLock, FaSave, FaTimes } from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { PreferencesContext } from '../context/PreferencesContext';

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
  const { preferences, setPreferences } = useContext(PreferencesContext);
  const [categoryOptions, setCategoryOptions] = useState({});
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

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

    const fetchCategoryOptions = async () => {
      const { data: optionsData, error } = await supabase
        .from('category_options')
        .select('category, name');

      if (error) {
        console.error('Error fetching category options:', error);
      } else {
        const optionsByCategory = {};
        optionsData.forEach(option => {
          if (option.name === 'Yes/No Randomizer') return; // Exclude this option
          if (!optionsByCategory[option.category]) {
            optionsByCategory[option.category] = [];
          }
          optionsByCategory[option.category].push(option.name);
        });
        setCategoryOptions(optionsByCategory);
      }
    };

    fetchUserData();
    fetchCategoryOptions();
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
    const newPreferences = new Set(preferences[category]);
    const isSelected = newPreferences.has(option);

    if (isSelected) {
      newPreferences.delete(option);
    } else {
      newPreferences.add(option);
    }

    setPreferences((prevPreferences) => ({
      ...prevPreferences,
      [category]: newPreferences,
    }));

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      console.error('Error fetching user:', error);
      return;
    }

    const { error: upsertError } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: user.id,
        category,
        option,
        is_selected: !isSelected,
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

  const handleScroll = () => {
    const scrollLeft = scrollRef.current.scrollLeft;
    const width = scrollRef.current.clientWidth;
    const newPage = Math.round(scrollLeft / width);
    setCurrentPage(newPage);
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
            onScroll={handleScroll}
          >
            {Object.entries(categoryOptions).map(([category, options]) => (
              <div key={category} className="min-w-[200px] bg-gray-800 rounded-lg p-4 mr-4">
                <h4 className="text-lg font-semibold">{category}</h4>
                <div className="flex flex-wrap">
                  {options.map((option) => (
                    <label key={option} className="flex items-center mr-4">
                      <input
                        type="checkbox"
                        name={category}
                        value={option}
                        checked={preferences[category]?.has(option) || false}
                        onChange={() => handlePreferenceChange(category, option)}
                        className="form-checkbox text-blue-500"
                      />
                      <span className="ml-2">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* Pagination Dots */}
          <div className="flex justify-center mt-4">
            {Object.keys(categoryOptions).map((_, index) => (
              <span
                key={index}
                className={`h-2 w-2 rounded-full mx-1 ${index === currentPage ? 'bg-white' : 'bg-gray-500'}`}
              />
            ))}
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-xl font-semibold mb-2">Privacy Settings</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center mt-4">
              <Link
                to="#"
                className="text-red-500 hover:text-red-700"
                onClick={handleDeleteAccount}
              >
                Delete Account
              </Link>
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