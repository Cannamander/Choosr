import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import CategoryOptions from './CategoryOptions';
import Modal from './Modal';

const categories = [
  'Food & Drink',
  'Entertainment',
  'Productivity',
  'Fitness & Movement',
  'Social & Communication',
  'Self-Care & Mental Wellness',
];

function CategorySelection({ onCategoryUnlock }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [lockedCategories, setLockedCategories] = useState({});

  useEffect(() => {
    const fetchLockedCategories = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      const { data: selections, error } = await supabase
        .from('user_selections')
        .select('category, active')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching selections:', error);
      } else {
        const locked = {};
        selections.forEach(selection => {
          if (selection.active) {
            locked[selection.category] = true;
          }
        });
        setLockedCategories(locked);
        console.log('Locked categories:', locked);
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
    console.log(`Category "${category}" locked.`);
  };

  const unlockCategory = (category) => {
    setLockedCategories((prev) => ({ ...prev, [category]: false }));
    console.log(`Category "${category}" unlocked.`);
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
        console.log(`Selection saved for category: ${category}, option: ${optionId}`);
        lockCategory(category);
      }
    } catch (error) {
      console.error('Error saving selection:', error);
    }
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
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <CategoryOptions
            category={selectedCategory}
            onClose={() => setShowModal(false)}
            lockCategory={lockCategory}
            onSave={() => unlockCategory(selectedCategory)}
          />
        </Modal>
      )}
    </div>
  );
}

export default CategorySelection;