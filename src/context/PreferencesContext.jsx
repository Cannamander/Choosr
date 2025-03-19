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

      const { data: preferencesData, error: preferencesError } = await supabase
        .from('user_preferences')
        .select('category, option, is_selected')
        .eq('user_id', user.id);

      if (preferencesError) {
        console.error('Error fetching preferences:', preferencesError);
      } else {
        const newPreferences = {};
        preferencesData.forEach(pref => {
          if (!newPreferences[pref.category]) {
            newPreferences[pref.category] = new Set();
          }
          if (pref.is_selected) {
            newPreferences[pref.category].add(pref.option);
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