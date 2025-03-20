import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const PreferencesContext = createContext();

export const PreferencesProvider = ({ children }) => {
  const [preferences, setPreferences] = useState({});

  useEffect(() => {
    const fetchPreferences = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error fetching user:', error);
        return;
      }

      const { data: optionsData, error: optionsError } = await supabase
        .from('category_options')
        .select('category, name');

      if (optionsError) {
        console.error('Error fetching category options:', optionsError);
      } else {
        const initialPreferences = {};
        optionsData.forEach(option => {
          if (!initialPreferences[option.category]) {
            initialPreferences[option.category] = new Set();
          }
          initialPreferences[option.category].add(option.name);
        });

        const { data: preferencesData, error: preferencesError } = await supabase
          .from('user_preferences')
          .select('category, option, is_selected')
          .eq('user_id', user.id);

        if (preferencesError) {
          console.error('Error fetching preferences:', preferencesError);
        } else {
          preferencesData.forEach(pref => {
            if (!pref.is_selected) {
              initialPreferences[pref.category].delete(pref.option);
            }
          });
        }

        console.log('Initialized Preferences:', initialPreferences);
        setPreferences(initialPreferences);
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