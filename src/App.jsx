import React from 'react';
import Auth from './components/Auth.jsx';
import CategorySelection from './components/CategorySelection.jsx';

function App() {
  return (
    <div className="App">
      <Auth />
      <CategorySelection onSelectCategory={(category) => console.log(category)} />
    </div>
  );
}

export default App; 