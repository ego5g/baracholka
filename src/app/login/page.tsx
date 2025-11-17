'use client';

import { useRouter } from 'next/navigation';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { app } from '../../utils/firebase';
import { useAuth } from '../context/AuthContext';
import Image from 'next/image';

const LoginPage = () => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, provider);
      router.push('/'); // Перенаправляем на главную после входа
    } catch (error) {
      console.error("Ошибка входа:", error);
    }
  };

  if (loading) {
    return <p className="text-center py-20">Загрузка...</p>;
  }

  if (user) {
    router.push('/'); // Если пользователь уже вошел, перенаправляем его
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md text-center">
        <h1 className="text-2xl font-bold mb-6">Вход / Регистрация</h1>
        <p className="text-gray-600 mb-8">Добро пожаловать! Войдите, чтобы получить доступ ко всем возможностям.</p>
        <button 
          onClick={handleSignIn}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
        >
          <Image src="/icons/google.svg" alt="Google" width={20} height={20} />
          Войти через Google
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
