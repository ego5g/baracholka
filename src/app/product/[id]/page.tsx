'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { database } from '../../../utils/firebase';
import { ref, onValue } from 'firebase/database';

interface ProductData {
  title: string;
  description: string;
  price: number;
  category: string;
  address: string;
  imageUrls: string[];
  createdAt: string;
}

const ProductDetailPage = () => {
  const params = useParams();
  const { id } = params;

  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    if (id) {
      const productRef = ref(database, `products/${id}`);
      const unsubscribe = onValue(productRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setProduct(data);
          setSelectedImage(data.imageUrls[0]);
        } else {
          setError('Товар не найден.');
        }
        setLoading(false);
      }, (err) => {
        console.error(err);
        setError('Ошибка при загрузке данных о товаре.');
        setLoading(false);
      });

      return () => unsubscribe();
    }
  }, [id]);

  if (loading) return <p className="text-center py-20">Загрузка...</p>;
  if (error) return <p className="text-center text-red-600 py-20">{error}</p>;
  if (!product) return <p className="text-center py-20">Товар не найден.</p>;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Image Gallery */}
            <div className="p-4">
              <div className="relative mb-4 h-96">
                <Image
                  src={selectedImage}
                  alt={product.title}
                  layout="fill"
                  className="object-contain rounded-lg"
                />
              </div>
              <div className="flex space-x-2 overflow-x-auto">
                {product.imageUrls.map((url, index) => (
                  <div key={index} className="relative w-20 h-20 flex-shrink-0 cursor-pointer border-2 rounded-lg" onClick={() => setSelectedImage(url)}>
                    <Image
                      src={url}
                      alt={`${product.title} thumbnail ${index + 1}`}
                      layout="fill"
                      className={`object-cover rounded-md ${selectedImage === url ? 'ring-2 ring-rose-500' : ''}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="p-6 flex flex-col justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
                <p className="text-gray-600 text-sm mb-4">Категория: {product.category}</p>
                <p className="text-3xl font-bold text-rose-600 mb-4">{product.price.toLocaleString('ru-RU')} ₽</p>
                <div className="mb-6">
                    <h3 className="font-semibold text-lg mb-2">Описание</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{product.description}</p>
                </div>
                <div className="text-sm text-gray-500">
                    <p><strong>Адрес:</strong> {product.address}</p>
                    <p>Опубликовано: {new Date(product.createdAt).toLocaleDateString('ru-RU')}</p>
                </div>
              </div>
              <div className="mt-6">
                <button className="w-full bg-pink-500 text-white py-3 rounded-lg hover:bg-pink-600 font-semibold mb-2">Написать продавцу</button>
                <button className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 font-semibold">Добавить в избранное</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
