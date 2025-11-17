'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from '../utils/firebase';

import BoardItemCard from './components/BoardItemCard';
import CategoryPicker from './components/CategoryPicker';
import AuthModal from './components/AuthModal';
import { useCart, BoardItem } from './context/CartContext';
import { database } from '../utils/firebase';
import { ref, onValue } from 'firebase/database';

interface LocalBoardItem extends BoardItem {
    userId?: string;
    category?: string;
}

export default function HomePage() {
  const [allItems, setAllItems] = useState<LocalBoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const { favoriteItems, toggleFavorite, isItemInFavorites } = useCart();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const productsRef = ref(database, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const itemsList = Object.keys(data).map(key => ({ ...data[key], id: key }));
        setAllItems(itemsList);
      } else {
        setAllItems([]);
      }
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError('Не удалось загрузить объявления. Попробуйте обновить страницу.');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSelectCategory = (category: string | null) => {
    setSelectedCategory(category);
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleFavoriteToggle = (item: BoardItem) => {
    if (!user) {
        setIsAuthModalOpen(true);
        return;
    }
    toggleFavorite(item);
  };

  const getDisplayedItems = () => {
    let itemsToDisplay = allItems;

    if (selectedCategory) {
        itemsToDisplay = itemsToDisplay.filter(item => item.category === selectedCategory);
    }

    return itemsToDisplay;
  };

  const displayedItems = getDisplayedItems();

  return (
    <div className="bg-yellow-50 min-h-screen">
        {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}

        <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-4">
                    <div className="text-2xl font-bold text-yellow-600">Baracholka.GE</div>
                    <div className="flex items-center space-x-4">
                        <Link href="/new-product" className="bg-yellow-400 text-black py-2 px-6 rounded-lg hover:bg-yellow-500 font-semibold hidden sm:block">Добавить объявление</Link>
                        {user ? (
                            <>
                                <Link href="/favorites" className="p-2 rounded-full hover:bg-gray-100">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                                </Link>
                                <button onClick={handleLogout} className="p-2 rounded-full hover:bg-gray-100">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setIsAuthModalOpen(true)} className="p-2 rounded-full hover:bg-gray-100">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1">
                    <CategoryPicker onSelectCategory={handleSelectCategory} selectedCategory={selectedCategory} />
                </div>

                <div className="lg:col-span-3">
                    <div className="flex justify-end mb-4">
                         <Link href="/new-product" className="bg-yellow-400 text-black py-2 px-6 rounded-lg hover:bg-yellow-500 font-semibold sm:hidden">Добавить +</Link>
                    </div>

                    <div className="bg-white p-4 rounded-lg shadow-md">
                         <div className="flex space-x-8 mb-4 border-b border-gray-200">
                            <p className="pb-2 border-b-2 border-yellow-600 font-semibold text-yellow-700">Все</p>
                            {user && (
                                <>
                                    <Link href="/favorites" className="pb-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700">Избранное ({favoriteItems.length})</Link>
                                    <Link href="/my-ads" className="pb-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700">Мои</Link>
                                </>
                            )}
                        </div>

                        {loading && <p className="text-center py-10">Загрузка объявлений...</p>}
                        {error && <p className="text-center text-red-600 py-10">{error}</p>}
                        
                        {!loading && !error && (
                            <>
                                {displayedItems.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                        {displayedItems.map((item) => (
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
                                    <p className="text-center text-gray-500 py-10">Объявлений в этой категории пока нет.</p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </main>
    </div>
  );
}
