import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Auth from './components/Auth.jsx';
import CategorySelection from './components/CategorySelection.jsx';
import CategoryOptions from './components/CategoryOptions.jsx';
import UserLandingPage from './components/UserLandingPage.jsx';
import StartPage from './components/StartPage.jsx';
import HomePage from './components/HomePage.jsx';

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);

  return (
    <Router>
      <div className="App">
        <nav className="p-4 bg-gray-200">
          <Link to="/auth" className="mr-4">Sign In/Up</Link>
          <Link to="/start" className="mr-4">Start Page</Link>
          <Link to="/" className="mr-4">Choosr</Link>
          <Link to="/user-landing" className="mr-4">Your Selections</Link>
        </nav>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <CategorySelection onSelectCategory={setSelectedCategory} />
                {selectedCategory && <CategoryOptions category={selectedCategory} />}
              </>
            }
          />
          <Route path="/start" element={<StartPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/user-landing" element={<UserLandingPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 