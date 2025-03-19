import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const PreferencesContext = createContext();

export const PreferencesProvider = ({ children }) => {
  const [preferences, setPreferences] = useState(() => {
    const initialPreferences = {};
    const categories = [
      { name: 'Food & Drink', options: ['Pizza', 'Sushi', 'Burgers'] },
      { name: 'Entertainment', options: ['Movies', 'Games', 'Music'] },
      { name: 'Productivity', options: ['Pomodoro', 'To-Do List', 'Calendar'] },
      { name: 'Fitness & Movement', options: ['Yoga', 'Running', 'Gym'] },
      { name: 'Social & Communication', options: ['Chat', 'Video Call', 'Email'] },
      { name: 'Self-Care & Mental Wellness', options: ['Meditation', 'Reading', 'Journaling'] },
    ];

    categories.forEach(category => {
      initialPreferences[category.name] = new Set(category.options);
    });

    return initialPreferences;
  });

  useEffect(() => {
    const fetchPreferences = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error fetching user:', error);
        return;
      }

      const { data: preferencesData, error: preferencesError } = await supabase
        .from('user_preferences')
        .select('category, option, is_selected')
        .eq('user_id', user.id);

      if (preferencesError) {
        console.error('Error fetching preferences:', preferencesError);
      } else {
        const newPreferences = { ...preferences }; // Start with the current state

        preferencesData.forEach(pref => {
          if (pref.is_selected) {
            newPreferences[pref.category].add(pref.option);
          } else {
            newPreferences[pref.category].delete(pref.option);
          }
        });

        setPreferences(newPreferences);
      }
    };

    fetchPreferences();
  }, []);

  return (
    <PreferencesContext.Provider value={{ preferences, setPreferences }}>
      {children}
    </PreferencesContext.Provider>
  );
}; 