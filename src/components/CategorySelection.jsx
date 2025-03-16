import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import CategoryOptions from './CategoryOptions';
import Modal from './Modal'; // Assume a Modal component is available
import { Link } from 'react-router-dom';

const categories = [
  'Food & Drink',
  'Entertainment',
  'Productivity',
  'Fitness & Movement',
  'Social & Communication',
  'Self-Care & Mental Wellness',
  // 'Yes/No Randomizer', // Removed from the card list
];

function CategorySelection() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [lockedCategories, setLockedCategories] = useState({});
  const [coinTossResult, setCoinTossResult] = useState(null);

  useEffect(() => {
    const fetchLockedCategories = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      const { data: selections, error } = await supabase
        .from('user_selections')
        .select('category')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching selections:', error);
      } else {
        const locked = {};
        selections.forEach(selection => {
          locked[selection.category] = true;
        });
        setLockedCategories(locked);
      }
    };

    fetchLockedCategories();
  }, []);

  const handleCategoryClick = (category) => {
    if (lockedCategories[category]) {
      console.log(`Category "${category}" is already locked.`);
      return;
    }
    setSelectedCategory(category);
    setShowModal(true);
  };

  const lockCategory = (category) => {
    setLockedCategories((prev) => ({ ...prev, [category]: true }));
  };

  const unlockAllCategories = () => {
    setLockedCategories({});
  };

  const handleSelectionSave = async (category, optionId) => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      return;
    }

    try {
      const { error: insertError } = await supabase
        .from('user_selections')
        .insert([{ user_id: user.id, category, option_id: optionId, created_at: new Date().toISOString() }]);

      if (insertError) {
        throw insertError;
      } else {
        console.log(`Selection saved for category: ${category}`);
        lockCategory(category);
      }
    } catch (error) {
      console.error('Error saving selection:', error);
    }
  };

  const handleRoulette = async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      return;
    }

    for (const category of categories) {
      const { data: options, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

      if (error) {
        console.error(`Error fetching options for ${category}:`, error);
        continue;
      }

      if (options.length > 0) {
        const randomIndex = Math.floor(Math.random() * options.length);
        const selectedOption = options[randomIndex];

        const { data: existingSelections, error: fetchError } = await supabase
          .from('user_selections')
          .select('*')
          .eq('user_id', user.id)
          .eq('category', category);

        if (fetchError) {
          console.error('Error checking existing selections:', fetchError);
          continue;
        }

        if (existingSelections.length === 0) {
          const { error: insertError } = await supabase
            .from('user_selections')
            .insert([{ user_id: user.id, category, option_id: selectedOption.id, created_at: new Date().toISOString() }]);

          if (insertError) {
            console.error('Error saving selection:', insertError);
          } else {
            lockCategory(category); // Lock the category immediately
          }
        }
      }
    }
  };

  const handleCoinToss = () => {
    const result = Math.random() < 0.5 ? 'Yes' : 'No';
    setCoinTossResult(result);
  };

  return (
    <div className="category-selection p-8 bg-gray-900 min-h-screen flex flex-col items-center text-white">
      <h2 className="text-3xl font-bold mb-6">Select a Category</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
        {categories.map((category) => (
          <div
            key={category}
            className={`relative bg-gray-800 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-gray-700 transition ${
              lockedCategories[category] ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={() => handleCategoryClick(category)}
          >
            <h3 className="text-xl font-semibold">{category}</h3>
            {lockedCategories[category] && (
              <div className="absolute inset-0 flex justify-center items-center">
                <svg
                  className="w-12 h-12 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
      <button
        className="bg-blue-600 text-white p-3 rounded-full mt-8 hover:bg-blue-700 transition-transform transform hover:scale-105"
        onClick={handleRoulette}
      >
        Choosr Roulette
      </button>
      <button
        className="bg-green-600 text-white p-3 rounded-full mt-4 hover:bg-green-700 transition-transform transform hover:scale-105"
        onClick={handleCoinToss}
      >
        Coin Toss
      </button>
      {coinTossResult && (
        <div className="mt-4 text-xl font-bold">
          Coin Toss Result: {coinTossResult}
        </div>
      )}
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <CategoryOptions
            category={selectedCategory}
            onClose={() => setShowModal(false)}
            lockCategory={lockCategory}
            onSave={handleSelectionSave}
          />
        </Modal>
      )}
    </div>
  );
}

export default CategorySelection; 