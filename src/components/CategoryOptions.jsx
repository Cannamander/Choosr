import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function CategoryOptions({ category }) {
  const [options, setOptions] = useState([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [acceptedSelections, setAcceptedSelections] = useState([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  useEffect(() => {
    // Fetch options for the selected category from Supabase
    const fetchOptions = async () => {
      // Example: Fetch options from a table named 'category_options'
      const { data, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

      if (error) {
        console.error('Error fetching options:', error);
      } else {
        // Sort options by weight (descending) to show the most relevant first
        const sortedOptions = data.sort((a, b) => b.weight - a.weight);
        setOptions(sortedOptions);
        setCurrentOptionIndex(0); // Start with the first option
      }
    };

    fetchOptions();
  }, [category]);

  const handleAccept = async () => {
    const currentOption = options[currentOptionIndex];
    setIsButtonDisabled(true);

    const updatedOptions = options.map((option) =>
      option.id === currentOption.id ? { ...option, weight: option.weight + 1 } : option
    );
    setOptions(updatedOptions);

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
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
      setAcceptedSelections([...acceptedSelections, currentOption]);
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
      {acceptedSelections.length > 0 && (
        <div className="mb-4">
          <h4 className="text-md font-semibold">Your Selections:</h4>
          <ul className="list-disc pl-5">
            {acceptedSelections.map((selection, index) => (
              <li key={index}>{selection.name}</li>
            ))}
          </ul>
        </div>
      )}
      {currentOption && (
        <div>
          <p>{currentOption.name}</p>
          <button
            onClick={handleAccept}
            className={`bg-green-500 text-white p-2 rounded ${
              isButtonDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-600'
            }`}
            disabled={isButtonDisabled}
          >
            Accept
          </button>
          <button
            onClick={handlePass}
            className={`bg-red-500 text-white p-2 rounded ml-2 ${
              isButtonDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600'
            }`}
            disabled={isButtonDisabled}
          >
            Pass
          </button>
        </div>
      )}
    </div>
  );
}

export default CategoryOptions; 