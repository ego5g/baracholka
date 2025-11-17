'use client';

import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import Link from 'next/link';
import BoardItemCard from '../components/BoardItemCard';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../../utils/firebase';

const FavoritesPage = () => {
  const { favoriteItems, toggleFavorite } = useCart();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <p className="text-center py-20">Загрузка...</p>;
  }

  if (!user) {
    return (
        <div className="text-center py-20">
            <p className="text-gray-500 mb-4">Войдите, чтобы просмотреть избранное.</p>
        </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
        <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-4">
                    <Link href="/" className="text-2xl font-bold text-rose-500">Helpmame</Link>
                    <Link href="/new-product" className="bg-pink-500 text-white py-2 px-6 rounded-lg hover:bg-pink-600 font-semibold">Добавить объявление</Link>
                </div>
            </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-8">Избранное</h1>
            
            {favoriteItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {favoriteItems.map((item) => (
                        <BoardItemCard 
                        key={item.id}
                        id={item.id}
                        imageUrls={item.imageUrls}
                        title={item.title}
                        price={item.price}
                        isFavorite={true}
                        onFavoriteToggle={() => toggleFavorite(item)}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20">
                    <p className="text-gray-500 mb-4">Вы еще ничего не добавили в избранное.</p>
                    <Link href="/" className="text-rose-500 hover:underline font-semibold">На главную</Link>
                </div>
            )}
        </main>
    </div>
  );
};

export default FavoritesPage;
