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
    <div className="category-selection p-4">
      <h2 className="text-xl font-bold mb-4">Select a Category</h2>
      <ul className="space-y-2">
        {categories.map((category) => (
          <li
            key={category}
            className="cursor-pointer p-2 bg-blue-100 hover:bg-blue-200 rounded"
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CategorySelection; 