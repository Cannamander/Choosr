import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function HomePage() {
  const [options, setOptions] = useState([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [hasSelected, setHasSelected] = useState({});

  useEffect(() => {
    const fetchOptions = async () => {
      const { data, error } = await supabase
        .from('category_options')
        .select('*');

      if (error) {
        console.error('Error fetching options:', error);
      } else {
        setOptions(data);
      }
    };

    fetchOptions();
  }, []);

  return (
    <div className="home-page p-4">
      <h3 className="text-lg font-bold mb-4">Welcome to the Decision Maker</h3>
      {/* Add selection UI here */}
    </div>
  );
}

export default HomePage; 