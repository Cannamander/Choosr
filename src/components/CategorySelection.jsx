import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import CategoryOptions from './CategoryOptions';
import Modal from './Modal';
import { FaUtensils, FaDumbbell, FaTv, FaUserFriends, FaSpa, FaDice, FaCoins, FaCheckCircle, FaBriefcase } from 'react-icons/fa';

const categories = [
  { name: 'Food & Drink', icon: <FaUtensils /> },
  { name: 'Entertainment', icon: <FaTv /> },
  { name: 'Productivity', icon: <FaBriefcase /> },
  { name: 'Fitness & Movement', icon: <FaDumbbell /> },
  { name: 'Social & Communication', icon: <FaUserFriends /> },
  { name: 'Self-Care & Mental Wellness', icon: <FaSpa /> },
];

function CategorySelection({ onSelectionUnlock }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);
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
    console.log(`Attempting to unlock selection for category: ${category}, optionId: ${optionId}`);
    setLockedSelections((prev) => {
      const newLockedSelections = { ...prev };
      delete newLockedSelections[`${category}-${optionId}`];
      console.log('Updated locked selections:', newLockedSelections);
      return newLockedSelections;
    });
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

  const handleRoulette = async () => {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      for (const { name } of categories) {
        const { data: options, error: optionsError } = await supabase
          .from('category_options')
          .select('id')
          .eq('category', name);

        if (optionsError) {
          console.error(`Error fetching options for category ${name}:`, optionsError);
          continue;
        }

        const randomOption = options[Math.floor(Math.random() * options.length)];
        await handleSelectionSave(name, randomOption.id);
      }

      // Lock all categories and the roulette card after roulette
      const newLockedSelections = {};
      categories.forEach(({ name }) => {
        newLockedSelections[name] = true;
      });
      newLockedSelections['Roulette'] = true; // Lock the roulette card
      setLockedSelections(newLockedSelections);

    } catch (error) {
      console.error('Error during roulette:', error);
    }
  };

  const handleCoinToss = () => {
    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    setModalContent(`Coin toss result: ${result}`);
    setShowModal(true);
  };

  return (
    <div className="category-selection p-8 bg-gray-900 min-h-screen flex flex-col items-center text-white">
      <h2 className="text-3xl font-bold mb-6">Choos-O-Matic</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
        {/* Roulette Card */}
        <div
          className={`bg-blue-500 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-blue-600 transition-transform transform hover:scale-105 ${
            lockedSelections['Roulette'] ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          onClick={() => !lockedSelections['Roulette'] && handleRoulette()}
        >
          <FaDice className="text-4xl mb-2 mx-auto" />
          <h3 className="text-xl font-semibold">Roulette</h3>
          {lockedSelections['Roulette'] && (
            <FaCheckCircle className="absolute top-2 right-2 text-green-500 text-2xl" />
          )}
        </div>

        {/* Coin Toss Card */}
        <div
          className="bg-green-500 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-green-600 transition-transform transform hover:scale-105"
          onClick={handleCoinToss}
        >
          <FaCoins className="text-4xl mb-2 mx-auto" />
          <h3 className="text-xl font-semibold">Coin Toss</h3>
        </div>

        {/* Category Cards */}
        {categories.map(({ name, icon }) => (
          <div
            key={name}
            className={`relative bg-gray-800 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-gray-700 transition-transform transform hover:scale-105 ${
              lockedSelections[name] ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={() => !lockedSelections[name] && handleCategoryClick(name)}
          >
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-4xl mb-2">{icon}</div>
              <h3 className="text-xl font-semibold">{name}</h3>
            </div>
            {lockedSelections[name] && (
              <FaCheckCircle className="absolute top-2 right-2 text-green-500 text-2xl" />
            )}
          </div>
        ))}
      </div>
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          {modalContent ? (
            <div className="text-center">
              <p className="text-lg">{modalContent}</p>
            </div>
          ) : (
            <CategoryOptions
              category={selectedCategory}
              onClose={() => setShowModal(false)}
              lockSelection={lockSelection}
              onSave={handleSelectionSave}
              unlockSelection={unlockSelection}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

export default CategorySelection;