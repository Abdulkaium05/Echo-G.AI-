// src/app/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';

const USER_PROFILE_CACHE_KEY = 'echo_user_profile_cache';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (!user.emailVerified) {
        router.replace('/verify-email');
      } else {
        router.replace('/chat');
      }
      return;
    }

    // Redirect immediately on mount without showing a blocking splash screen.
    // Returning users go straight to /chat (AppLayout verifies auth in background);
    // uncached visitors go straight to /login (LoginPage redirects to /chat if signed in).
    try {
      const hasCachedProfile = Boolean(localStorage.getItem(USER_PROFILE_CACHE_KEY));
      router.replace(hasCachedProfile ? '/chat' : '/login');
    } catch (error) {
      console.error('Error reading cached session on home redirect:', error);
      router.replace('/login');
    }
  }, [user, loading, router]);

  return <div className="min-h-screen w-full bg-background" />;
}
