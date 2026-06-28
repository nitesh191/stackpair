'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useSwipe } from '@/hooks/useSwipe';
import ProfileCard from '@/components/ProfileCard';
import SwipeButtons from '@/components/SwipeButtons';
import type { Profile } from '@/lib/types';
import './discover.css';

export default function DiscoverPage() {
  const { user } = useUser();
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [myProfileId, setMyProfileId] = useState<string | null>(null);

  // Fetch user profile
  useEffect(() => {
    if (!user) return;

    const fetchMyProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, is_onboarded')
        .eq('clerk_id', user.id)
        .single();

      if (!data || !data.is_onboarded) {
        router.push('/onboarding');
        return;
      }
      setMyProfileId(data.id);
    };

    fetchMyProfile();
  }, [user, router]);

  // Fetch profiles to swipe
  useEffect(() => {
    if (!myProfileId) return;

    const fetchProfiles = async () => {
      setLoading(true);

      // Get already swiped profile IDs
      const { data: swipedData } = await supabase
        .from('swipes')
        .select('swiped_id')
        .eq('swiper_id', myProfileId);

      const swipedIds = swipedData?.map((s) => s.swiped_id) || [];
      const excludeIds = [myProfileId, ...swipedIds];

      // Fetch unswiped profiles with skills
      let query = supabase
        .from('profiles')
        .select(`
          *,
          skills:profile_skills(
            *,
            skill:skills(*)
          )
        `)
        .eq('is_onboarded', true)
        .order('created_at', { ascending: false })
        .limit(20);

      if (excludeIds.length > 0) {
        query = query.not('id', 'in', `(${excludeIds.join(',')})`);
      }

      const { data, error } = await query;

      if (!error && data) {
        setProfiles(data as Profile[]);
        setCurrentIndex(0);
      }
      setLoading(false);
    };

    fetchProfiles();
  }, [myProfileId]);

  const handleSwipe = useCallback(
    async (direction: 'left' | 'right') => {
      if (!myProfileId || currentIndex >= profiles.length) return;

      const targetProfile = profiles[currentIndex];

      // Record swipe
      await supabase.from('swipes').insert({
        swiper_id: myProfileId,
        swiped_id: targetProfile.id,
        direction,
      });

      // If right swipe, send friend request
      if (direction === 'right') {
        await supabase.from('friend_requests').insert({
          sender_id: myProfileId,
          receiver_id: targetProfile.id,
          status: 'pending',
        });
      }

      setCurrentIndex((prev) => prev + 1);
    },
    [myProfileId, currentIndex, profiles]
  );

  const { style, handlers, swipe, state } = useSwipe({
    onSwipeLeft: () => handleSwipe('left'),
    onSwipeRight: () => handleSwipe('right'),
  });

  const currentProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];
  const thirdProfile = profiles[currentIndex + 2];

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Finding developers near you...</p>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="discover-page">
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No more profiles</h3>
          <p>You&apos;ve seen all available developers. Check back later for new profiles!</p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
            style={{ marginTop: 'var(--space-xl)' }}
          >
            Refresh ↻
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="discover-page">
      <div className="discover-header container">
        <h1 className="gradient-text">Discover</h1>
        <p>Swipe right to connect, left to pass</p>
      </div>

      <div className="card-stack">
        {/* Third card (back) */}
        {thirdProfile && (
          <ProfileCard profile={thirdProfile} stackIndex={2} />
        )}

        {/* Second card (middle) */}
        {nextProfile && (
          <ProfileCard profile={nextProfile} stackIndex={1} />
        )}

        {/* Top card (interactive) */}
        <ProfileCard
          profile={currentProfile}
          style={style}
          onMouseDown={handlers.onMouseDown}
          onTouchStart={handlers.onTouchStart}
          direction={state.direction}
          isTop
          stackIndex={0}
        />
      </div>

      <SwipeButtons
        onPass={() => swipe('left')}
        onConnect={() => swipe('right')}
      />

      <div className="discover-counter">
        <span className="badge">{profiles.length - currentIndex} profiles remaining</span>
      </div>
    </div>
  );
}
