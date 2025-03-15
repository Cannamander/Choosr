import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const categories = [
  'Food & Drink',
  'Entertainment',
  'Productivity',
  'Fitness & Movement',
  'Social & Communication',
  'Self-Care & Mental Wellness',
  // 'Yes/No Randomizer', // Exclude this from roulette
];

function CategorySelection({ onSelectCategory }) {
  const [rouletteResults, setRouletteResults] = useState([]);

  const handleRoulette = async () => {
    const results = [];

    // Fetch the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      return;
    }

    for (const category of categories) {
      const { data: options, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

      if (error) {
        console.error(`Error fetching options for ${category}:`, error);
        continue;
      }

      if (options.length > 0) {
        const randomIndex = Math.floor(Math.random() * options.length);
        const selectedOption = options[randomIndex];

        // Check if a selection for this category already exists
        const { data: existingSelections, error: fetchError } = await supabase
          .from('user_selections')
          .select('*')
          .eq('user_id', user.id)
          .eq('category', category);

        if (fetchError) {
          console.error('Error checking existing selections:', fetchError);
          continue;
        }

        if (existingSelections.length === 0) {
          // Insert the selected option into user_selections
          const { error: insertError } = await supabase
            .from('user_selections')
            .insert([{ user_id: user.id, category, option_id: selectedOption.id, created_at: new Date().toISOString() }]);

          if (insertError) {
            console.error('Error saving selection:', insertError);
          } else {
            results.push({ category, option: selectedOption.name });
          }
        }
      }
    }

    setRouletteResults(results);
  };

  return (
    <div className="category-selection p-4">
      <h2 className="text-xl font-bold mb-4">Select a Category</h2>
      <ul className="space-y-2">
        {categories.map((category) => (
          <li
            key={category}
            className="cursor-pointer p-2 bg-blue-100 hover:bg-blue-200 rounded"
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </li>
        ))}
      </ul>
      <button
        className="bg-green-500 text-white p-2 rounded mt-4 hover:bg-green-600"
        onClick={handleRoulette}
      >
        Spin the Roulette
      </button>
      {rouletteResults.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-bold mb-2">Roulette Results</h3>
          <ul className="list-disc pl-5">
            {rouletteResults.map((result, index) => (
              <li key={index}>
                {result.category}: {result.option}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default CategorySelection; 