
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/authStore';

export function useRedirectIfLoggedOut() {
  const router = useRouter();
  const { isLoggedIn } = useAuthStore();

  useEffect(() => {
    // This runs only on the client side
    if (!isLoggedIn) {
      router.push('/login');
    }
  }, [isLoggedIn, router]);
}
