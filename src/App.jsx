import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Auth from './components/Auth.jsx';
import CategorySelection from './components/CategorySelection.jsx';
import CategoryOptions from './components/CategoryOptions.jsx';
import UserLandingPage from './components/UserLandingPage.jsx';
import StartPage from './components/StartPage.jsx';
import HomePage from './components/HomePage.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import Header from './components/Header';

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);

  const handleSelectionUnlock = (category) => {
    console.log(`Unlocking category: ${category}`);
    // Implement any additional logic needed to handle unlocking
  };

  const handleSaveSelection = (category, optionId) => {
    console.log(`Saving selection for category: ${category}, optionId: ${optionId}`);
    // Additional logic to handle saving can be added here
  };

  return (
    <Router>
      <Header />
      <div className="App">
        <nav className="p-4 bg-gray-800 text-white">
          <Link to="/auth" className="mr-4 hover:underline">Sign In/Up</Link>
          <Link to="/start" className="mr-4 hover:underline">Start Page</Link>
          <Link to="/" className="mr-4 hover:underline">Choosr</Link>
          <Link to="/user-landing" className="mr-4 hover:underline">Your Selections</Link>
          {/* <Link to="/settings" className="mr-4 hover:underline">Settings</Link> */}
        </nav>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <CategorySelection onSelectCategory={setSelectedCategory} onSelectionUnlock={handleSelectionUnlock} />
                {selectedCategory && <CategoryOptions category={selectedCategory} onSave={handleSaveSelection} />}
              </>
            }
          />
          <Route path="/start" element={<StartPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/user-landing" element={<UserLandingPage onSelectionUnlock={handleSelectionUnlock} />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 