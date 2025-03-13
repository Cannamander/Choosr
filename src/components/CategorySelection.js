import React from 'react';

const categories = [
  'Food & Drink',
  'Entertainment',
  'Productivity',
  'Fitness & Movement',
  'Yes/No Randomizer',
  'Social & Communication',
  'Self-Care & Mental Wellness',
];

function CategorySelection({ onSelectCategory }) {
  return (
    <div className="category-selection">
      <h2>Select a Category</h2>
      <ul>
        {categories.map((category) => (
          <li key={category} onClick={() => onSelectCategory(category)}>
            {category}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CategorySelection; 