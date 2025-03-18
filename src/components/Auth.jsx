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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      console.error('Error during signup:', error.message);
      setError(error.message);
    } else {
      console.log('User signed up successfully:', data.user);
      alert('Check your email for the confirmation link!');
      // Insert user data into the users table
      if (data.user) {
        const { error: insertError } = await supabase
          .from('users')
          .insert([{ id: data.user.id, email: data.user.email, created_at: new Date().toISOString() }]);

        if (insertError) {
          console.error('Error inserting user into user table:', insertError);
        } else {
          console.log('User inserted into user table:', data.user.id);
        }
      } else {
        console.error('No user data returned from signup.');
      }
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log('Attempting to log in user:', email);
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('Supabase login response:', data);

      if (loginError) {
        console.error('Login error:', loginError);
        throw loginError;
      }

      const user = data.user;
      console.log('Logged in user:', user);

      if (user) {
        // Check if user exists in the 'user' table
        const { data: existingUser, error: fetchError } = await supabase
          .from('users')
          .select('id')
          .eq('id', user.id)
          .single();

        console.log('Existing user fetch response:', existingUser);

        if (fetchError && fetchError.code !== 'PGRST116') { // Handle case where no rows are returned
          console.error('Error fetching user:', fetchError);
        }

        if (!existingUser) {
          console.log('User does not exist in the user table, inserting...');
          // Insert new user into the 'user' table
          const { error: insertError } = await supabase
            .from('users')
            .insert([{ id: user.id, email: user.email, created_at: new Date().toISOString() }]);

          if (insertError) {
            console.error('Error inserting new user:', insertError);
          } else {
            console.log('New user inserted into the user table.');
          }
        } else {
          console.log('User already exists in the user table.');
        }
      }

      navigate('/start');
    } catch (error) {
      console.error('Error during login:', error);
      setError('Failed to log in. Please check your credentials and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">Login or Sign Up</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={handleSignUp}
              className="bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 transition-transform transform hover:scale-105"
            >
              Sign Up
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-transform transform hover:scale-105"
            >
              Login
            </button>
          </div>
          {error && <p className="text-red-500 mt-4">{error}</p>}
        </form>
      </div>
    </div>
  );
}

export default Auth; 