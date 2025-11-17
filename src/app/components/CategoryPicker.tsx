'use client';

import React from 'react';

const categories = [
  'Вещи, электроника и прочее',
  'Женский гардероб',
  'Мужской гардероб',
  'Детский гардероб',
  'Детские товары',
  'Хэндмейд',
  'Телефоны и планшеты',
  'Фото- и видеокамеры',
  'Компьютерная техника',
  'ТВ, аудио, видео',
  'Бытовая техника',
  'Для дома и дачи',
  'Стройматериалы и инструменты',
  'Красота и здоровье',
  'Спорт и отдых',
  'Хобби и развлечения',
  'Прочее',
];

interface CategoryPickerProps {
  onSelectCategory: (category: string | null) => void;
  selectedCategory: string | null;
}

const CategoryPicker: React.FC<CategoryPickerProps> = ({ onSelectCategory, selectedCategory }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-8">
      <h2 className="text-xl font-bold mb-4">Категории</h2>
      <ul>
        <li 
          key="all"
          className={`cursor-pointer p-2 rounded-md ${!selectedCategory ? 'bg-yellow-100 text-yellow-800 font-semibold' : 'hover:bg-gray-100'}`}
          onClick={() => onSelectCategory(null)}
        >
          Все категории
        </li>
        {categories.map((category) => (
          <li 
            key={category}
            className={`cursor-pointer p-2 rounded-md ${selectedCategory === category ? 'bg-yellow-100 text-yellow-800 font-semibold' : 'hover:bg-gray-100'}`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryPicker;
