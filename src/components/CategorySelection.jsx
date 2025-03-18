import React, { useState, useEffect, useCallback } from 'react';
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

function CategorySelection({ onSelectCategory, onSelectionUnlock }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [lockedCategories, setLockedCategories] = useState([]);
  const [isSaving, setIsSaving] = useState(false); // Flag to prevent duplicate saves

  useEffect(() => {
    const fetchLockedCategories = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      const { data: selections, error: selectionsError } = await supabase
        .from('user_selections')
        .select('category')
        .eq('user_id', user.id)
        .eq('active', true);

      if (selectionsError) {
        console.error('Error fetching selections:', selectionsError);
      } else {
        const locked = selections.map(selection => selection.category);
        setLockedCategories(locked);
      }
    };

    fetchLockedCategories();
  }, []);

  const handleCategoryClick = (category) => {
    if (lockedCategories.includes(category)) {
      console.log(`Category ${category} is locked.`);
      return;
    }
    setSelectedCategory(category);
    setShowModal(true);
  };

  const lockSelection = (category) => {
    setLockedCategories((prev) => [...prev, category]);
    console.log(`Category ${category} locked.`);
  };

  const unlockSelection = (category) => {
    setLockedCategories((prev) => prev.filter(c => c !== category));
    console.log(`Category ${category} unlocked.`);
  };

  const handleSelectionSave = useCallback(async (category, optionId, isRoulette = false) => {
    if (isSaving) return; // Prevent duplicate saves
    setIsSaving(true);

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      setIsSaving(false);
      return;
    }

    try {
      const { data: existingSelections, error: fetchError } = await supabase
        .from('user_selections')
        .select('id, weight')
        .eq('user_id', user.id)
        .eq('category', category)
        .eq('option_id', optionId);

      if (fetchError) {
        console.error('Error fetching existing selections:', fetchError);
      }

      if (existingSelections && existingSelections.length > 0) {
        // Update the weight for all existing selections
        for (const selection of existingSelections) {
          const newWeight = selection.weight + (isRoulette ? 0 : 1);
          console.log(`Updating weight for selection ID ${selection.id}: current weight = ${selection.weight}, new weight = ${newWeight}`);
          const { error: updateError } = await supabase
            .from('user_selections')
            .update({ weight: newWeight })
            .eq('id', selection.id);

          if (updateError) {
            console.error('Error updating weight:', updateError);
          } else {
            console.log(`Weight successfully updated for selection ID ${selection.id}`);
          }
        }
      } else {
        // Insert a new selection
        const initialWeight = isRoulette ? 0 : 1;
        console.log(`Inserting new selection with initial weight = ${initialWeight}`);
        const { error: insertError } = await supabase
          .from('user_selections')
          .insert([{ user_id: user.id, category, option_id: optionId, created_at: new Date().toISOString(), active: true, weight: initialWeight }]);

        if (insertError) {
          throw insertError;
        } else {
          console.log(`Selection saved for category: ${category}, option: ${optionId} with initial weight = ${initialWeight}`);
          lockSelection(category);
          setShowModal(false);
        }
      }
    } catch (error) {
      console.error('Error saving selection:', error);
    } finally {
      setIsSaving(false);
    }
  }, [isSaving]);

  const handleRoulette = async () => {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      for (const { name } of categories) {
        // Check if there's already an active selection for this category
        const { data: existingSelections, error: existingError } = await supabase
          .from('user_selections')
          .select('id')
          .eq('user_id', user.id)
          .eq('category', name)
          .eq('active', true);

        if (existingError) {
          console.error(`Error checking existing selections for category ${name}:`, existingError);
          continue;
        }

        if (existingSelections.length > 0) {
          console.log(`Skipping category ${name} as it already has an active selection.`);
          continue;
        }

        const { data: options, error: optionsError } = await supabase
          .from('category_options')
          .select('id')
          .eq('category', name);

        if (optionsError) {
          console.error(`Error fetching options for category ${name}:`, optionsError);
          continue;
        }

        const randomOption = options[Math.floor(Math.random() * options.length)];
        await handleSelectionSave(name, randomOption.id, true); // Pass true to indicate roulette selection
      }

      // Lock all categories and the roulette card after roulette
      const newLockedSelections = {};
      categories.forEach(({ name }) => {
        newLockedSelections[name] = true;
      });
      newLockedSelections['Roulette'] = true; // Lock the roulette card
      setLockedCategories(categories.map(category => category.name).concat('Roulette')); // Lock all categories and Roulette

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
            lockedCategories.includes('Roulette') ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          onClick={() => !lockedCategories.includes('Roulette') && handleRoulette()}
        >
          <FaDice className="text-4xl mb-2 mx-auto" />
          <h3 className="text-xl font-semibold">Roulette</h3>
          {lockedCategories.includes('Roulette') && (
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
              lockedCategories.includes(name) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={() => !lockedCategories.includes(name) && handleCategoryClick(name)}
          >
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-4xl mb-2">{icon}</div>
              <h3 className="text-xl font-semibold">{name}</h3>
            </div>
            {lockedCategories.includes(name) && (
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