import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function UserLandingPage() {
  const [selections, setSelections] = useState([]);

  useEffect(() => {
    const fetchSelections = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated', userError);
        return;
      }

      const { data, error } = await supabase
        .from('user_selections')
        .select('id, category, category_options(name)')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching selections:', error);
      } else {
        console.log('Fetched selections:', data);
        setSelections(data);
      }
    };

    fetchSelections();
  }, []);

  const handleRemoveSelection = async (selectionId) => {
    const { error } = await supabase
      .from('user_selections')
      .delete()
      .eq('id', selectionId);

    if (error) {
      console.error('Error removing selection:', error);
    } else {
      setSelections(selections.filter((selection) => selection.id !== selectionId));
    }
  };

  // Group selections by category
  const groupedSelections = selections.reduce((acc, selection) => {
    if (!acc[selection.category]) {
      acc[selection.category] = [];
    }
    acc[selection.category].push(selection);
    return acc;
  }, {});

  // Mapping of category names to more engaging titles
  const categoryTitles = {
    'Food & Drink': 'What are we eating?',
    'Entertainment': 'How are we having fun?',
    'Social & Communication': 'Who are we connecting with?',
    'Self-Care & Mental Wellness': 'How are we taking care of ourselves?',
    'Fitness & Movement': 'How are we staying active?',
    'Productivity': 'How are we getting things done?',
  };

  return (
    <div className="user-landing-page p-4">
      <h3 className="text-lg font-bold mb-4">Your Selections</h3>
      {Object.keys(groupedSelections).length > 0 ? (
        Object.entries(groupedSelections).map(([category, selections]) => (
          <div key={category} className="mb-6">
            <h4 className="text-md font-semibold mb-2">
              {categoryTitles[category] || category}
            </h4>
            <ul className="list-disc pl-5">
              {selections.map((selection) => (
                <li key={selection.id} className="flex justify-between items-center">
                  <span>{selection.category_options.name}</span>
                  <button
                    onClick={() => handleRemoveSelection(selection.id)}
                    className="bg-red-500 text-white p-1 rounded hover:bg-red-600"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <p>No selections made yet.</p>
      )}
    </div>
  );
}

export default UserLandingPage; 