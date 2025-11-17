'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { database } from '../../utils/firebase';
import { ref, query, orderByChild, equalTo, onValue } from 'firebase/database';
import { useRouter } from 'next/navigation';
import BoardItemCard from '../components/BoardItemCard';
import { useCart } from '../context/CartContext';
import { BoardItem } from '../context/CartContext';

interface Product extends BoardItem {
  // Добавьте другие поля, если они есть
}

const ProfilePage = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [userProducts, setUserProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const { isItemInFavorites, toggleFavorite } = useCart();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const productsRef = ref(database, 'products');
    const userProductsQuery = query(productsRef, orderByChild('userId'), equalTo(user.uid));

    const unsubscribe = onValue(userProductsQuery, (snapshot) => {
      const products: Product[] = [];
      snapshot.forEach((childSnapshot) => {
        products.push({ id: childSnapshot.key!, ...childSnapshot.val() });
      });
      setUserProducts(products.reverse()); // Показываем сначала новые
      setProductsLoading(false);
    });

    return () => unsubscribe();
  }, [user, loading, router]);

  if (loading || productsLoading) {
    return <p className="text-center py-20">Загрузка...</p>;
  }

  if (!user) {
    return null; // или другой UI для неавторизованных пользователей
  }
  
  const handleFavoriteToggle = (product: Product) => {
      const item: BoardItem = {
          id: product.id,
          title: product.title,
          price: product.price,
          imageUrls: product.imageUrls
      }
      toggleFavorite(item);
  }

  return (
    <div className="bg-yellow-50 min-h-screen">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-8">
          {/* User Info */}
          <div className="flex-shrink-0">
            {user.photoURL ? (
              <img className="h-24 w-24 rounded-full" src={user.photoURL} alt="" />
            ) : (
              <div className="h-24 w-24 rounded-full bg-yellow-400 flex items-center justify-center text-black font-bold text-4xl">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'П'}
              </div>
            )}
          </div>
          <div className="ml-6">
            <h1 className="text-3xl font-bold text-gray-900">{user.displayName || 'Пользователь'}</h1>
            <p className="text-lg text-gray-600">{user.email}</p>
          </div>
        </div>
        
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Мои объявления</h2>
          {userProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {userProducts.map((product) => (
                <BoardItemCard 
                  key={product.id} 
                  id={product.id}
                  title={product.title}
                  price={product.price}
                  imageUrls={product.imageUrls}
                  isFavorite={isItemInFavorites(product.id)}
                  onFavoriteToggle={() => handleFavoriteToggle(product)}
                />
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-12">У вас пока нет активных объявлений.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
