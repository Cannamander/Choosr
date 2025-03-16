import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

function CategoryOptions({ category, onClose, lockCategory }) {
  const [options, setOptions] = useState([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [hasSelected, setHasSelected] = useState({});

  useEffect(() => {
    const fetchOptions = async () => {
      console.log('Fetching options for category:', category);
      const { data, error } = await supabase
        .from('category_options')
        .select('id, name, category')
        .eq('category', category);

      if (error) {
        console.error('Error fetching options:', error);
      } else {
        console.log('Options fetched:', data);
        const sortedOptions = data.sort((a, b) => b.weight - a.weight);
        setOptions(sortedOptions);
        setCurrentOptionIndex(0);
      }
    };

    const checkExistingSelection = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      console.log('Checking existing selections for user:', user.id);
      const { data: existingSelections, error: fetchError } = await supabase
        .from('user_selections')
        .select('*')
        .eq('user_id', user.id)
        .eq('category', category);

      if (fetchError) {
        console.error('Error checking existing selections:', fetchError);
        return;
      }

      console.log('Existing selections:', existingSelections);
      if (existingSelections.length > 0) {
        setHasSelected((prev) => ({ ...prev, [category]: true }));
      }
    };

    fetchOptions();
    checkExistingSelection();
  }, [category]);

  const handleAccept = async () => {
    const currentOption = options[currentOptionIndex];
    if (!currentOption) {
      console.error('No current option selected');
      return;
    }

    setIsButtonDisabled(true);

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      return;
    }

    console.log('Inserting or updating selection for user:', user.id);
    console.log('Current option:', currentOption);

    try {
      const { data: existingSelection, error: fetchError } = await supabase
        .from('category_selections')
        .select('*')
        .eq('user_id', user.id)
        .eq('option_id', currentOption.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (existingSelection) {
        // Increment the weight if the selection already exists
        const { error: updateError } = await supabase
          .from('category_selections')
          .update({ weight: existingSelection.weight + 1 })
          .eq('id', existingSelection.id);

        if (updateError) {
          console.error('Error updating selection weight:', updateError);
        } else {
          console.log('Selection weight incremented');
        }
      } else {
        // Insert new selection with default weight
        const newSelection = {
          user_id: user.id,
          category,
          option_id: currentOption.id,
          selection: currentOption.name,
          weight: 1,
          created_at: new Date().toISOString(),
        };

        console.log('Inserting new selection:', newSelection);

        const { error: insertError } = await supabase
          .from('category_selections')
          .insert([newSelection]);

        if (insertError) {
          console.error('Error inserting selection:', insertError);
        } else {
          console.log('Selection successfully inserted');
        }
      }
    } catch (error) {
      console.error('Error processing selection:', error);
    } finally {
      setIsButtonDisabled(false);
    }

    setHasSelected((prev) => ({ ...prev, [category]: true }));
    lockCategory(category);
    onClose();
  };

  const handlePass = () => {
    setIsButtonDisabled(true);
    const nextIndex = (currentOptionIndex + 1) % options.length;
    setCurrentOptionIndex(nextIndex);
    setIsButtonDisabled(false);
  };

  const currentOption = options[currentOptionIndex];

  return (
    <div className="category-options p-4 text-center text-white">
      <h3 className="text-2xl font-bold mb-4">Options for {category}</h3>
      {currentOption && (
        <div>
          <p className="text-lg mb-4">{currentOption.name}</p>
          <button
            onClick={handleAccept}
            className={`bg-green-500 text-white p-3 rounded-full mx-2 hover:bg-green-600 transition-transform transform hover:scale-105 ${
              isButtonDisabled || hasSelected[category] ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            disabled={isButtonDisabled || hasSelected[category]}
          >
            Accept
          </button>
          <button
            onClick={handlePass}
            className={`bg-red-500 text-white p-3 rounded-full mx-2 hover:bg-red-600 transition-transform transform hover:scale-105 ${
              isButtonDisabled || hasSelected[category] ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            disabled={isButtonDisabled || hasSelected[category]}
          >
            Pass
          </button>
        </div>
      )}
    </div>
  );
}

export default CategoryOptions; 