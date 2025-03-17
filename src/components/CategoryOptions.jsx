import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function CategoryOptions({ category, onClose, lockSelection, onSave, unlockSelection }) {
  const [options, setOptions] = useState([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [existingSelections, setExistingSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectionMade, setSelectionMade] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      console.log(`Fetching options for category: ${category}`);
      const { data: options, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category)
        .order('weight', { ascending: false }); // Order by weight descending

      if (error) {
        console.error('Error fetching options:', error);
      } else {
        setOptions(options);
        console.log('Fetched options:', options);
      }
    };

    const fetchExistingSelections = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      console.log(`Checking existing selections for user: ${user.id}`);
      const { data: selections, error } = await supabase
        .from('user_selections')
        .select('*')
        .eq('user_id', user.id)
        .eq('category', category);

      if (error) {
        console.error('Error fetching existing selections:', error);
      } else {
        setExistingSelections(selections);
        console.log('Existing selections:', selections);
      }
    };

    fetchOptions();
    fetchExistingSelections();
    setLoading(false);
  }, [category]);

  const handleAccept = async (optionId) => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      return;
    }

    try {
      // Check if the selection already exists and is inactive
      const existingSelection = existingSelections.find(sel => sel.option_id === optionId && !sel.active);
      if (existingSelection) {
        // Reactivate the selection
        const { error: updateError } = await supabase
          .from('user_selections')
          .update({ active: true })
          .eq('id', existingSelection.id);

        if (updateError) {
          throw updateError;
        }
      } else {
        // Insert a new selection
        const { error: insertError } = await supabase
          .from('user_selections')
          .insert([{ user_id: user.id, category, option_id: optionId, created_at: new Date().toISOString(), active: true }]);

        if (insertError) {
          throw insertError;
        }
      }

      console.log(`Selection saved for category: ${category}, option: ${optionId}`);
      lockSelection(category, optionId);
      onSave(category, optionId);
      setSelectionMade(true);
      onClose();
    } catch (error) {
      console.error('Error saving selection:', error);
    }
  };

  const handlePass = () => {
    if (selectionMade) return;
    const nextIndex = (currentOptionIndex + 1) % options.length;
    setCurrentOptionIndex(nextIndex);
  };

  if (loading) {
    return <p>Loading options...</p>;
  }

  const currentOption = options[currentOptionIndex];

  return (
    <div className="category-options p-4 text-center text-white">
      <h3 className="text-2xl font-bold mb-4">Options for {category}</h3>
      {currentOption && (
        <>
          <p className="text-lg mb-4">{currentOption.name}</p>
          <div>
            <button
              onClick={() => handleAccept(currentOption.id)}
              className="bg-green-500 text-white p-3 rounded-full mx-2 hover:bg-green-600 transition-transform transform hover:scale-105"
              disabled={selectionMade}
            >
              Accept
            </button>
            <button
              onClick={handlePass}
              className="bg-red-500 text-white p-3 rounded-full mx-2 hover:bg-red-600 transition-transform transform hover:scale-105"
              disabled={selectionMade}
            >
              Pass
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default CategoryOptions; 