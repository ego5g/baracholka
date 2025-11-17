'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, database } from '../../utils/firebase';
import { ref, query, orderByChild, equalTo, onValue } from 'firebase/database';
import Link from 'next/link';
import BoardItemCard from '../components/BoardItemCard';
import { useCart, BoardItem } from '../context/CartContext';
import AuthModal from '../components/AuthModal';

const MyAdsPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [myItems, setMyItems] = useState<BoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const { toggleFavorite, isItemInFavorites } = useCart();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const productsRef = ref(database, 'products');
      const userProductsQuery = query(productsRef, orderByChild('userId'), equalTo(user.uid));
      
      const unsubscribe = onValue(userProductsQuery, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const itemsList = Object.keys(data).map(key => ({ ...data[key], id: key }));
          setMyItems(itemsList);
        } else {
          setMyItems([]);
        }
        setLoading(false);
      }, (err) => {
        console.error(err);
        setError('Не удалось загрузить ваши объявления.');
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleFavoriteToggle = (item: BoardItem) => {
    if (!user) {
        setIsAuthModalOpen(true);
        return;
    }
    toggleFavorite(item);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
        {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}

        <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-4">
                    <Link href="/" className="text-2xl font-bold text-rose-500">Helpmame</Link>
                    <Link href="/new-product" className="bg-pink-500 text-white py-2 px-6 rounded-lg hover:bg-pink-600 font-semibold">Добавить объявление</Link>
                </div>
            </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-8">Мои объявления</h1>

            {loading && <p className="text-center py-10">Загрузка...</p>}
            {error && <p className="text-center text-red-600 py-10">{error}</p>}
            
            {!loading && !error && (
                <>
                    {myItems.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {myItems.map((item) => (
                                <BoardItemCard 
                                    key={item.id}
                                    id={item.id}
                                    imageUrls={item.imageUrls}
                                    title={item.title}
                                    price={item.price}
                                    isFavorite={isItemInFavorites(item.id)}
                                    onFavoriteToggle={() => handleFavoriteToggle(item)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <p className="text-gray-500 mb-4">У вас пока нет активных объявлений.</p>
                            <Link href="/new-product" className="bg-rose-500 text-white py-3 px-8 rounded-lg hover:bg-rose-600 font-semibold">Создать первое объявление</Link>
                        </div>
                    )}
                </>
            )}
        </main>
    </div>
  );
};

export default MyAdsPage;
