'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { database, storage } from '../../utils/firebase';
import { ref, push, set } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../context/AuthContext'; // Используем наш хук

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

const NewProductPage = () => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth(); // Получаем пользователя из контекста
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [address, setAddress] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Если аутентификация еще не завершена, ничего не делаем
    if (authLoading) return; 
    // Если пользователя нет, перенаправляем на страницу входа
    if (!user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).slice(0, 5 - images.length); // Ограничение на 5 фото
      setImages(prevImages => [...prevImages, ...newFiles]);
    }
  };
  
  const handleRemoveImage = (indexToRemove: number) => {
    setImages(prevImages => prevImages.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !address || !category || images.length === 0) {
        setError('Пожалуйста, заполните все обязательные поля и загрузите хотя бы одно фото.');
        return;
    }
    if (!user) {
        setError('Вы должны быть авторизованы, чтобы создать объявление.');
        return;
    }
    setLoading(true);
    setError('');

    try {
        const imageUrls = await Promise.all(
            images.map(async (image) => {
                const imageRef = storageRef(storage, `images/${user.uid}/${Date.now()}_${image.name}`);
                await uploadBytes(imageRef, image);
                return await getDownloadURL(imageRef);
            })
        );

        const newProductRef = push(ref(database, 'products'));
        await set(newProductRef, {
            title,
            description,
            price: parseFloat(price),
            category,
            address,
            imageUrls,
            createdAt: new Date().toISOString(),
            userId: user.uid, // Сохраняем ID пользователя
        });

        setLoading(false);
        router.push('/');

    } catch (e) {
        console.error("Error adding document: ", e);
        setError(e instanceof Error ? e.message : 'Произошла ошибка при создании объявления.');
        setLoading(false);
    }
  };
  
  // Показываем загрузку, пока проверяется статус аутентификации
  if (authLoading || !user) {
    return <p className="text-center py-20">Загрузка...</p>; 
  }

  return (
    <div className="bg-white py-10 px-4 sm:px-10">
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Новый товар</h1>
            
            {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-gray-700 mb-2 font-semibold" htmlFor="title">Название товара</label>
                    <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-pink-200" placeholder="Например, Молокоотсос ручной" required />
                </div>

                <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Фото (до 5 шт., первая будет главной)</label>
                    <input type="file" onChange={handleImageChange} multiple accept="image/*" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"/>
                    <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                        {images.map((file, index) => (
                            <div key={index} className="relative group">
                                <Image
                                    src={URL.createObjectURL(file)}
                                    alt={`Preview ${index + 1}`}
                                    width={100}
                                    height={100}
                                    className="w-full h-24 object-cover rounded-md"
                                />
                                <button 
                                    type="button" 
                                    onClick={() => handleRemoveImage(index)} 
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-lg hover:bg-red-600 transition-all"
                                >
                                    ✕
                                </button>
                                {index === 0 && <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs text-center py-0.5 rounded-b-md">Главное</div>}
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-gray-700 mb-2 font-semibold" htmlFor="category">Категория</label>
                    <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring focus:ring-pink-200">
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>

                <div>
                    <label className="block text-gray-700 mb-2 font-semibold" htmlFor="description">Описание</label>
                    <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-pink-200" rows={4} placeholder="Расскажите подробнее о товаре..."></textarea>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-gray-700 mb-2 font-semibold" htmlFor="price">Цена (руб.)</label>
                        <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-pink-200" placeholder="Например, 1500" required />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2 font-semibold" htmlFor="address">Адрес</label>
                        <input type="text" id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-pink-200" placeholder="Город, район или метро" required />
                    </div>
                </div>

                <button type="submit" className="w-full bg-pink-500 text-white py-3 rounded-lg hover:bg-pink-600 disabled:bg-gray-400 font-semibold transition-all" disabled={loading || authLoading}>{loading ? 'Публикация...' : 'Опубликовать'}</button>
            </form>
        </div>
    </div>
  );
};

export default NewProductPage;
