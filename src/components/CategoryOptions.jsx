import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function CategoryOptions({ category }) {
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);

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
        setOptions(data);
      }
    };

    fetchOptions();
  }, [category]);

  const handleSelectOption = (option) => {
    setSelectedOption(option);
    // Save the selection to Supabase or handle it as needed
    console.log('Selected option:', option);
  };

  return (
    <div className="category-options p-4">
      <h3 className="text-lg font-bold mb-4">Options for {category}</h3>
      <ul className="space-y-2">
        {options.map((option) => (
          <li
            key={option.id}
            className={`cursor-pointer p-2 rounded ${
              selectedOption === option ? 'bg-green-200' : 'bg-gray-100'
            } hover:bg-gray-200`}
            onClick={() => handleSelectOption(option)}
          >
            {option.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CategoryOptions; 