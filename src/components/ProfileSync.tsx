'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter, usePathname } from 'next/navigation';

export default function ProfileSync({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [syncing, setSyncing] = useState(true);

  useEffect(() => {
    console.log('[ProfileSync] isLoaded:', isLoaded, 'user:', user?.id);

    if (!isLoaded) {
      return;
    }

    if (!user) {
      console.log('[ProfileSync] No user, skipping sync');
      setSyncing(false);
      return;
    }

    const syncProfile = async () => {
      console.log('[ProfileSync] Starting sync for user:', user.id);
      try {
        const res = await fetch('/api/auth/sync', {
          method: 'POST',
        });

        console.log('[ProfileSync] Sync response status:', res.status);
        const data = await res.json();
        console.log('[ProfileSync] Sync response data:', data);

        if (res.ok) {
          // If new user or not onboarded, redirect to onboarding
          if ((data.isNew || !data.profile?.is_onboarded) && pathname !== '/onboarding') {
            console.log('[ProfileSync] Redirecting to onboarding');
            router.push('/onboarding');
          }
        } else {
          console.error('[ProfileSync] Sync failed:', data.error);
        }
      } catch (error) {
        console.error('[ProfileSync] Network error:', error);
      } finally {
        setSyncing(false);
      }
    };

    syncProfile();
  }, [isLoaded, user, router, pathname]);

  // Show loading while syncing
  if (syncing && isLoaded && user) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Setting up your profile...</p>
      </div>
    );
  }

  return <>{children}</>;
}
