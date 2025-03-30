import React, { useState, useEffect, useCallback, useContext } from 'react';
import { supabase } from '../lib/supabaseClient';
import CategoryOptions from './CategoryOptions';
import Modal from './Modal';
import { FaUtensils, FaDumbbell, FaTv, FaUserFriends, FaSpa, FaDice, FaCoins, FaCheckCircle, FaBriefcase } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { PreferencesContext } from '../context/PreferencesContext';
import DeepSeekChatbot from './DeepSeekChatbot';
import styled from 'styled-components';

const categories = [
  { name: 'Food & Drink', icon: <FaUtensils /> },
  { name: 'Entertainment', icon: <FaTv /> },
  { name: 'Productivity', icon: <FaBriefcase /> },
  { name: 'Fitness & Movement', icon: <FaDumbbell /> },
  { name: 'Social & Communication', icon: <FaUserFriends /> },
  { name: 'Self-Care & Mental Wellness', icon: <FaSpa /> },
];

const Card = styled.div`
  background-color: #2d3748; /* Darker background for cohesion */
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 12px; /* Adjusted padding for smaller height */
  text-align: center;
  cursor: pointer;
  transition: background-color 0.3s, transform 0.3s;
  height: 75px; /* Adjusted height to half */
  display: flex;
  flex-direction: column;
  justify-content: center; /* Center content vertically */
  align-items: center; /* Center content horizontally */
  position: relative; /* For positioning the check mark */
  &:hover {
    background-color: #1a202c;
    transform: scale(1.05);
  }
  &.locked {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SpecialCard = styled(Card)`
  background-color: ${({ color }) => color};
`;

const Icon = styled.div`
  font-size: 36px; /* Adjusted for smaller height */
  margin-bottom: 4px; /* Adjusted for smaller height */
`;

const Title = styled.h3`
  font-size: 16px; /* Adjusted for smaller height */
  font-weight: bold;
  color: white;
`;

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

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('public:user_selections')
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'user_selections' }, payload => {
        const { category } = payload.old;
        console.log(`Unlocking category: ${category}`); // Debug log
        unlockSelection(category);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  useEffect(() => {
    const sendSystemMessage = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: 'system' }) // Send a special keyword to trigger system message
        });

        const data = await response.json();
        console.log('System Message Response:', data);
      } catch (error) {
        console.error('Error sending system message:', error);
      }
    };

    sendSystemMessage();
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
    setLockedCategories((prev) => {
      const updatedLockedCategories = [...prev, category];
      localStorage.setItem('lockedCategories', JSON.stringify(updatedLockedCategories));
      return updatedLockedCategories;
    });
    console.log(`Category ${category} locked.`);
  };

  const unlockSelection = (category) => {
    setLockedCategories((prev) => {
      const updatedLockedCategories = prev.filter(c => c !== category);
      localStorage.setItem('lockedCategories', JSON.stringify(updatedLockedCategories));
      console.log(`Updated locked categories in local storage: ${JSON.stringify(updatedLockedCategories)}`); // Debug log
      return updatedLockedCategories;
    });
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

  const handleCoinToss = () => {
    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    setModalContent(`Coin toss result: ${result}`);
    setSelectedCategory(null); // Ensure selectedCategory is cleared
    setShowModal(true);
  };

  const handleRoulette = async () => {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      for (const { name } of categories) {
        // Fetch options for the category
        const { data: options, error: optionsError } = await supabase
          .from('category_options')
          .select('id')
          .eq('category', name);

        if (optionsError) {
          console.error(`Error fetching options for category ${name}:`, optionsError);
          continue;
        }

        // Randomly select an option
        const randomOption = options[Math.floor(Math.random() * options.length)];
        await handleSelectionSave(name, randomOption.id, true); // Pass true to indicate roulette selection
      }

      // Lock all categories and the roulette card after roulette
      const allLocked = categories.map(category => category.name).concat('Roulette');
      setLockedCategories(allLocked);
      localStorage.setItem('lockedCategories', JSON.stringify(allLocked));

    } catch (error) {
      console.error('Error during roulette:', error);
    }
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl justify-center">
        {/* Category Cards */}
        {categories.map((category, index) => (
          <Card
            key={index}
            className={lockedCategories.includes(category.name) ? 'locked' : ''}
            onClick={() => !lockedCategories.includes(category.name) && handleCategoryClick(category.name)}
            title={renderTooltip(category.name)}
          >
            <Icon>{category.icon}</Icon>
            <Title>{category.name}</Title>
            {lockedCategories.includes(category.name) && (
              <FaCheckCircle className="absolute top-2 right-2 text-green-500 text-2xl" />
            )}
          </Card>
        ))}

        {/* Special Cards */}
        <SpecialCard color="#3182ce" onClick={handleRoulette} title={renderTooltip('Roulette')}> {/* Blue for Roulette */}
          <Icon><FaDice /></Icon>
          <Title>Roulette</Title>
          {lockedCategories.includes('Roulette') && (
            <FaCheckCircle className="absolute top-2 right-2 text-green-500 text-2xl" />
          )}
        </SpecialCard>

        <SpecialCard color="#38a169" onClick={handleCoinToss} title={renderTooltip('Coin Toss')}> {/* Green for Coin Toss */}
          <Icon><FaCoins /></Icon>
          <Title>Coin Toss</Title>
        </SpecialCard>

        <div className="col-span-full">
          <DeepSeekChatbot />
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