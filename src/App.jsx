import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Auth from './components/Auth.jsx';
import CategorySelection from './components/CategorySelection.jsx';
import CategoryOptions from './components/CategoryOptions.jsx';
import UserLandingPage from './components/UserLandingPage.jsx';

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);

  return (
    <Router>
      <div className="App">
        <nav className="p-4 bg-gray-200">
          <Link to="/" className="mr-4">Home</Link>
          <Link to="/auth" className="mr-4">Sign In/Up</Link>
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
          <Route path="/auth" element={<Auth />} />
          <Route path="/user-landing" element={<UserLandingPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 