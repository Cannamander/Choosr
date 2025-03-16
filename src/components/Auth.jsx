import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSignUp = async () => {
    console.log('Attempting to sign up user:', email);
    const { user, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      console.error('Error during signup:', error.message);
      setError(error.message);
    } else {
      console.log('User signed up successfully:', user);
      alert('Check your email for the confirmation link!');
      // Insert user data into the users table
      const { error: insertError } = await supabase
        .from('users')
        .insert([{ id: user.id, email: user.email }]);

      if (insertError) {
        console.error('Error inserting user into users table:', insertError);
      } else {
        console.log('User inserted into users table:', user.id);
      }
    }
  };

  const handleSignIn = async () => {
    console.log('Attempting to sign in user:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Error during sign in:', error.message);
      setError(error.message);
    } else {
      const user = data.user;
      console.log('Successfully signed in!');

      // Check if user exists in the users table
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (fetchError) {
        console.error('Error fetching user from users table:', fetchError);
      } else if (!existingUser) {
        // Insert user data into the users table if not exists
        const { error: insertError } = await supabase
          .from('users')
          .insert([{ id: user.id, email: user.email }]);

        if (insertError) {
          console.error('Error inserting user into users table:', insertError);
        } else {
          console.log('User inserted into users table:', user.id);
        }
      } else {
        console.log('User already exists in users table:', existingUser);
      }

      navigate('/start');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center">
      <main className="flex-grow flex flex-col justify-center items-center">
        <h2 className="text-4xl font-bold mb-6">Login or Sign Up</h2>
        <form className="w-full max-w-sm">
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="password"
              type="password"
              placeholder="******************"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              onClick={handleSignUp}
              className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-transform transform hover:scale-105"
              type="button"
            >
              Sign Up
            </button>
            <button
              onClick={handleSignIn}
              className="bg-green-600 text-white p-3 rounded-full hover:bg-green-700 transition-transform transform hover:scale-105"
              type="button"
            >
              Sign In
            </button>
          </div>
          {error && <p className="text-red-500 mt-4">{error}</p>}
        </form>
      </main>
    </div>
  );
}

export default Auth; 