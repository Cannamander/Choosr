import React, { useState, useEffect, useContext } from 'react';
import { supabase } from '../lib/supabaseClient';
import { PreferencesContext } from '../context/PreferencesContext';

function CategoryOptions({ category, onClose, lockSelection, onSave, unlockSelection }) {
  const [options, setOptions] = useState([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [existingSelections, setExistingSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectionMade, setSelectionMade] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // Flag to prevent duplicate saves
  const { preferences } = useContext(PreferencesContext);

  useEffect(() => {
    const fetchOptions = async () => {
      console.log(`Fetching options for category: ${category}`);
      const { data: optionsData, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

      if (error) {
        console.error('Error fetching options:', error);
      } else {
        console.log('Fetched options:', optionsData);
        // Filter options based on preferences
        const filteredOptions = optionsData.filter(option => preferences[category]?.has(option.name));
        console.log(`Filtered options for ${category}:`, filteredOptions);
        setOptions(filteredOptions);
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
  }, [category, preferences]);

  const handleSave = async (optionId) => {
    if (isSaving) return; // Prevent duplicate saves
    setIsSaving(true);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        setIsSaving(false);
        return;
      }

      // Check for existing selections
      console.log(`Checking existing selections for user: ${user.id}`);
      const { data: existingSelections, error: existingError } = await supabase
        .from('user_selections')
        .select('id')
        .eq('user_id', user.id)
        .eq('category', category)
        .eq('active', true);

      if (existingError) {
        console.error('Error checking existing selections:', existingError);
        setIsSaving(false);
        return;
      }

      console.log('Existing selections:', existingSelections);

      if (existingSelections.length > 0) {
        console.log(`Category ${category} already has an active selection.`);
        setIsSaving(false);
        return;
      }

      // Save the new selection
      await onSave(category, optionId);
      lockSelection(category, optionId);
      onClose();
    } catch (error) {
      console.error('Error saving selection:', error);
    } finally {
      setIsSaving(false);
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
              onClick={() => handleSave(currentOption.id)}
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