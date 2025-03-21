import React, { useState, useEffect, useCallback, useContext } from 'react';
import { supabase } from '../lib/supabaseClient';
import CategoryOptions from './CategoryOptions';
import Modal from './Modal';
import { FaUtensils, FaDumbbell, FaTv, FaUserFriends, FaSpa, FaDice, FaCoins, FaCheckCircle, FaBriefcase } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { PreferencesContext } from '../context/PreferencesContext';
import DeepSeekChatbot from './DeepSeekChatbot';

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
  const [selections, setSelections] = useState([]);
  const navigate = useNavigate();
  const { preferences } = useContext(PreferencesContext);

  console.log('Current Preferences:', preferences);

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
    setModalContent(null); // Clear modal content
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
      // Check if the selection already exists
      const { data: existingSelections, error: fetchError } = await supabase
        .from('user_selections')
        .select('weight')
        .eq('user_id', user.id)
        .eq('category', category)
        .eq('option_id', optionId);

      if (fetchError) {
        console.error('Error fetching existing selections:', fetchError);
      }

      let newWeight = 1; // Default weight if no existing selection
      if (existingSelections && existingSelections.length > 0) {
        // If selection exists, increment the weight
        newWeight = existingSelections[0].weight + 1;
      }

      // Insert a new selection with the incremented weight
      console.log(`Inserting new selection with weight = ${newWeight}`);
      const { error: insertError } = await supabase
        .from('user_selections')
        .insert([{ user_id: user.id, category, option_id: optionId, created_at: new Date().toISOString(), active: true, weight: newWeight }]);

      if (insertError) {
        console.error('Error inserting new selection:', insertError);
      } else {
        console.log(`Selection saved for category: ${category}, option: ${optionId} with weight = ${newWeight}`);
        lockSelection(category);
        setShowModal(false);
        // Update selections state only after a successful save
        setSelections((prevSelections) => [...prevSelections, category]);
      }
    } catch (error) {
      console.error('Error handling selection save:', error);
    } finally {
      setIsSaving(false);
    }
  }, [lockedCategories, isSaving]);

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
    setSelectedCategory(null); // Ensure selectedCategory is cleared
    setShowModal(true);
  };

  const handleContinue = () => {
    // Navigate to the user landing page
    navigate('/user-landing');
  };

  const renderTooltip = (category) => {
    switch (category) {
      case 'Roulette':
        return 'Spin to randomly Choos all categories';
      case 'Coin Toss':
        return 'Flip a coin!';
      default:
        return `Select an option from ${category}`;
    }
  };

  return (
    <div className="category-selection p-8 bg-gray-900 min-h-screen flex flex-col items-center text-white">
      <h2 className="text-3xl font-bold mb-6">Choos-O-Matic</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
        {/* Category Cards */}
        {categories.map(({ name, icon }) => {
          const filteredOptions = preferences[name]?.has(name) ? [name] : [];
          console.log(`Filtered options for ${name}:`, filteredOptions);

          return (
            <div
              key={name}
              className={`relative bg-gray-800 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-gray-700 transition-transform transform hover:scale-105 ${
                lockedCategories.includes(name) ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              onClick={() => !lockedCategories.includes(name) && handleCategoryClick(name)}
              title={renderTooltip(name)}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <div className="text-4xl mb-2">{icon}</div>
                <h3 className="text-xl font-semibold">{name}</h3>
              </div>
              {lockedCategories.includes(name) && (
                <FaCheckCircle className="absolute top-2 right-2 text-green-500 text-2xl" />
              )}
            </div>
          );
        })}

        {/* Centered Special Cards */}
        <div className="flex justify-center w-full col-span-full">
          {/* Roulette Card */}
          <div
            className={`bg-blue-500 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-blue-600 transition-transform transform hover:scale-105 ${
              lockedCategories.includes('Roulette') ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={() => !lockedCategories.includes('Roulette') && handleRoulette()}
            title={renderTooltip('Roulette')}
          >
            <FaDice className="text-4xl mb-2 mx-auto" />
            <h3 className="text-xl font-semibold">Roulette</h3>
            {lockedCategories.includes('Roulette') && (
              <FaCheckCircle className="absolute top-2 right-2 text-green-500 text-2xl" />
            )}
          </div>

          {/* DeepSeek Chatbot Card */}
          <DeepSeekChatbot />

          {/* Coin Toss Card */}
          <div
            className="bg-green-500 rounded-lg shadow-md p-6 text-center cursor-pointer hover:bg-green-600 transition-transform transform hover:scale-105 ml-6"
            onClick={handleCoinToss}
            title={renderTooltip('Coin Toss')}
          >
            <FaCoins className="text-4xl mb-2 mx-auto" />
            <h3 className="text-xl font-semibold">Coin Toss</h3>
          </div>
        </div>
      </div>
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          {modalContent ? (
            <div className="text-center bg-gray-800 rounded-lg shadow-lg p-6">
              <p className="text-lg text-white">{modalContent}</p>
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
      {selections.length > 0 && (
        <button
          onClick={handleContinue}
          className="mt-4 bg-purple-800 text-white p-2 rounded hover:bg-gray-700 transition-transform transform hover:scale-105"
        >
          I'm finished, continue to My Hub
        </button>
      )}
    </div>
  );
}

export default CategorySelection;