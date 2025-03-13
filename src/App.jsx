import React, { useState } from 'react';
import Auth from './components/Auth.jsx';
import CategorySelection from './components/CategorySelection.jsx';
import CategoryOptions from './components/CategoryOptions.jsx';

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);

  return (
    <div className="App">
      <Auth />
      <CategorySelection onSelectCategory={setSelectedCategory} />
      {selectedCategory && <CategoryOptions category={selectedCategory} />}
    </div>
  );
}

export default App; 