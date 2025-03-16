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

function CategorySelection({ onSelectionUnlock }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [lockedSelections, setLockedSelections] = useState({});

  useEffect(() => {
    const fetchLockedSelections = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      const { data: selections, error } = await supabase
        .from('user_selections')
        .select('category, option_id, active')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching selections:', error);
      } else {
        const locked = {};
        selections.forEach(selection => {
          if (selection.active) {
            locked[`${selection.category}-${selection.option_id}`] = true;
          }
        });
        setLockedSelections(locked);
        console.log('Locked selections:', locked);
      }
    };

    fetchLockedSelections();
  }, []);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setShowModal(true);
  };

  const lockSelection = (category, optionId) => {
    setLockedSelections((prev) => ({ ...prev, [`${category}-${optionId}`]: true }));
    console.log(`Selection "${category}-${optionId}" locked.`);
  };

  const unlockSelection = (category, optionId) => {
    setLockedSelections((prev) => ({ ...prev, [`${category}-${optionId}`]: false }));
    console.log(`Selection "${category}-${optionId}" unlocked.`);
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
        lockSelection(category, optionId);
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
            className={`relative bg-gray-800 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-gray-700 transition`}
            onClick={() => handleCategoryClick(category)}
          >
            <h3 className="text-xl font-semibold">{category}</h3>
          </div>
        ))}
      </div>
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <CategoryOptions
            category={selectedCategory}
            onClose={() => setShowModal(false)}
            lockSelection={lockSelection}
            onSave={handleSelectionSave}
            unlockSelection={unlockSelection}
          />
        </Modal>
      )}
    </div>
  );
}

export default CategorySelection;