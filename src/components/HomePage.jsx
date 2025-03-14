import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

function HomePage() {
  const [rouletteResults, setRouletteResults] = useState([]);

  const handleRoulette = async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User not authenticated', userError);
      return;
    }

    const categories = ['Food & Drink', 'Entertainment', 'Social & Communication', 'Self-Care & Mental Wellness', 'Fitness & Movement', 'Productivity'];
    const results = [];

    for (const category of categories) {
      const { data, error } = await supabase
        .from('category_options')
        .select('*')
        .eq('category', category);

      if (error) {
        console.error(`Error fetching options for ${category}:`, error);
        continue;
      }

      if (data.length > 0) {
        const randomIndex = Math.floor(Math.random() * data.length);
        const selectedOption = data[randomIndex];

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

        if (existingSelections.length > 0) {
          console.log(`A selection for ${category} already exists.`);
          continue;
        }

        // Insert the selection into user_selections
        const { error: insertError } = await supabase
          .from('user_selections')
          .insert([{ user_id: user.id, category, option_id: selectedOption.id, created_at: new Date().toISOString() }]);

        if (insertError) {
          console.error('Error saving selection:', insertError);
          continue;
        }

        // Increment the weight of the selected option
        const { error: updateError } = await supabase
          .from('category_options')
          .update({ weight: selectedOption.weight + 1 })
          .eq('id', selectedOption.id);

        if (updateError) {
          console.error('Error updating weight:', updateError);
          continue;
        }

        results.push({ category, option: selectedOption.name });
      }
    }

    setRouletteResults(results);
  };

  return (
    <div className="home-page p-4">
      <h3 className="text-lg font-bold mb-4">Welcome to the Decision Maker</h3>
      <button
        onClick={handleRoulette}
        className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 mb-4"
      >
        Spin the Roulette
      </button>
      {rouletteResults.length > 0 && (
        <div className="mb-6">
          <h4 className="text-md font-semibold mb-2">Roulette Results</h4>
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

export default HomePage; 