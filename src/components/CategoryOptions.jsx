import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

function CategoryOptions({ category, onClose, lockSelection, onSave, unlockSelection }) {
  const [options, setOptions] = useState([]);
  const [existingSelections, setExistingSelections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOptions = async () => {
      console.log(`Fetching options for category: ${category}`);
      const { data: options, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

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
      const { error: insertError } = await supabase
        .from('user_selections')
        .insert([{ user_id: user.id, category, option_id: optionId, created_at: new Date().toISOString() }]);

      if (insertError) {
        throw insertError;
      } else {
        console.log(`Selection saved for category: ${category}, option: ${optionId}`);
        lockSelection(category, optionId);
        onSave(category, optionId);
      }
    } catch (error) {
      console.error('Error saving selection:', error);
    }
  };

  const handlePass = (optionId) => {
    console.log(`Passing on option: ${optionId}`);
    unlockSelection(category, optionId);
  };

  if (loading) {
    return <p>Loading options...</p>;
  }

  return (
    <div className="category-options">
      <h3 className="text-lg font-bold mb-4">{category}</h3>
      <ul>
        {options.map((option) => (
          <li key={option.id} className="flex justify-between items-center">
            <span>{option.name}</span>
            <div>
              <button
                onClick={() => handleAccept(option.id)}
                className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition-transform transform hover:scale-105"
                disabled={existingSelections.some(sel => sel.option_id === option.id)}
              >
                Accept
              </button>
              <button
                onClick={() => handlePass(option.id)}
                className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-transform transform hover:scale-105"
              >
                Pass
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button onClick={onClose} className="mt-4 bg-gray-500 text-white p-2 rounded-full hover:bg-gray-600">
        Close
      </button>
    </div>
  );
}

export default CategoryOptions; 