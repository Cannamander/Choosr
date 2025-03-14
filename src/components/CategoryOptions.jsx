import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function CategoryOptions({ category }) {
  const [options, setOptions] = useState([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [hasSelected, setHasSelected] = useState({});

  useEffect(() => {
    const fetchOptions = async () => {
      const { data, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

      if (error) {
        console.error('Error fetching options:', error);
      } else {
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

      const { data: existingSelections, error: fetchError } = await supabase
        .from('user_selections')
        .select('*')
        .eq('user_id', user.id)
        .eq('category', category);

      if (fetchError) {
        console.error('Error checking existing selections:', fetchError);
        return;
      }

      if (existingSelections.length > 0) {
        setHasSelected((prev) => ({ ...prev, [category]: true }));
      }
    };

    fetchOptions();
    checkExistingSelection();
  }, [category]);

  const handleAccept = async () => {
    const currentOption = options[currentOptionIndex];
    setIsButtonDisabled(true);

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      setIsButtonDisabled(false);
      return;
    }

    // Check if a selection for this category already exists
    const { data: existingSelections, error: fetchError } = await supabase
      .from('user_selections')
      .select('*')
      .eq('user_id', user.id)
      .eq('category', category);

    if (fetchError) {
      console.error('Error checking existing selections:', fetchError);
      setIsButtonDisabled(false);
      return;
    }

    if (existingSelections.length > 0) {
      console.log('A selection for this category already exists.');
      setIsButtonDisabled(false);
      return;
    }

    console.log('Inserting selection:', {
      user_id: user.id,
      category,
      option_id: currentOption.id,
      created_at: new Date().toISOString(),
    });

    const { error } = await supabase
      .from('user_selections')
      .insert([{ user_id: user.id, category, option_id: currentOption.id, created_at: new Date().toISOString() }]);

    if (error) {
      console.error('Error saving selection:', error);
    } else {
      console.log('Selection successfully inserted');
      setHasSelected((prev) => ({ ...prev, [category]: true }));
    }

    setIsButtonDisabled(false);
  };

  const handlePass = () => {
    setIsButtonDisabled(true);

    const nextIndex = (currentOptionIndex + 1) % options.length;
    setCurrentOptionIndex(nextIndex);

    setIsButtonDisabled(false);
  };

  const currentOption = options[currentOptionIndex];

  return (
    <div className="category-options p-4">
      <h3 className="text-lg font-bold mb-4">Options for {category}</h3>
      {currentOption && (
        <div>
          <p>{currentOption.name}</p>
          <button
            onClick={handleAccept}
            className={`bg-green-500 text-white p-2 rounded ${
              isButtonDisabled || hasSelected[category] ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-600'
            }`}
            disabled={isButtonDisabled || hasSelected[category]}
          >
            Accept
          </button>
          <button
            onClick={handlePass}
            className={`bg-red-500 text-white p-2 rounded ml-2 ${
              isButtonDisabled || hasSelected[category] ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600'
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