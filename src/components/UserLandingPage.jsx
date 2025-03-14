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

  return (
    <div className="user-landing-page p-4">
      <h3 className="text-lg font-bold mb-4">Your Selections</h3>
      {selections.length > 0 ? (
        <ul className="list-disc pl-5">
          {selections.map((selection) => (
            <li key={selection.id} className="flex justify-between items-center">
              <span>{selection.category_options.name} ({selection.category})</span>
              <button
                onClick={() => handleRemoveSelection(selection.id)}
                className="bg-red-500 text-white p-1 rounded hover:bg-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No selections made yet.</p>
      )}
    </div>
  );
}

export default UserLandingPage; 