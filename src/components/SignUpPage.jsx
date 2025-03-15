import React from 'react';

function SignUpPage() {
  return (
    <div className="sign-up-page p-4">
      <h3 className="text-lg font-bold mb-4">Sign Up</h3>
      <form className="w-full max-w-sm">
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2" htmlFor="username">
            Username
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="username"
            type="text"
            placeholder="Username"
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
          />
        </div>
        <div className="flex items-center justify-between">
          <button
            className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
            type="button"
          >
            Sign Up
          </button>
        </div>
      </form>
    </div>
  );
}

export default SignUpPage; 