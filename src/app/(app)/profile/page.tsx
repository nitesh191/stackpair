'use client';

import { useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import './profile.css';

export default function ProfilePage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSwipes: 0,
    rightSwipes: 0,
    connections: 0,
    pendingRequests: 0,
  });

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select(`
          *,
          skills:profile_skills(
            *,
            skill:skills(*)
          )
        `)
        .eq('clerk_id', user.id)
        .single();

      if (data) {
        setProfile(data as Profile);

        // Fetch stats
        const [swipesRes, connectionsRes1, connectionsRes2, requestsRes] = await Promise.all([
          supabase
            .from('swipes')
            .select('direction')
            .eq('swiper_id', data.id),
          supabase
            .from('connections')
            .select('id', { count: 'exact', head: true })
            .eq('user1_id', data.id),
          supabase
            .from('connections')
            .select('id', { count: 'exact', head: true })
            .eq('user2_id', data.id),
          supabase
            .from('friend_requests')
            .select('id', { count: 'exact', head: true })
            .eq('receiver_id', data.id)
            .eq('status', 'pending'),
        ]);

        const swipes = swipesRes.data || [];
        setStats({
          totalSwipes: swipes.length,
          rightSwipes: swipes.filter((s) => s.direction === 'right').length,
          connections: (connectionsRes1.count || 0) + (connectionsRes2.count || 0),
          pendingRequests: requestsRes.count || 0,
        });
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="empty-state">
        <h3>Profile not found</h3>
        <p>Complete onboarding first</p>
        <button className="btn btn-primary" onClick={() => router.push('/onboarding')}>
          Set Up Profile
        </button>
      </div>
    );
  }

  const skills = profile.skills?.map((ps) => ps.skill).filter(Boolean) || [];
  const initials = profile.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="profile-page container">
      {/* Profile Header */}
      <div className="profile-hero glass-card animate-fade-in-up">
        <div className="profile-hero-bg" />
        <div className="profile-hero-content">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.full_name} className="avatar avatar-xl" style={{ borderColor: 'var(--accent-primary)' }} />
          ) : (
            <div className="avatar avatar-xl avatar-placeholder" style={{ fontSize: '2.5rem' }}>{initials}</div>
          )}
          <h1>{profile.full_name}</h1>
          {profile.profession && (
            <span className="badge badge-accent" style={{ fontSize: '0.9rem' }}>{profile.profession}</span>
          )}
          {profile.location && (
            <p className="profile-location">📍 {profile.location}</p>
          )}
          {profile.bio && (
            <p className="profile-bio">{profile.bio}</p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="profile-stats animate-fade-in-up stagger-1">
        <div className="profile-stat glass-card">
          <div className="profile-stat-number gradient-text">{stats.totalSwipes}</div>
          <div className="profile-stat-label">Profiles Viewed</div>
        </div>
        <div className="profile-stat glass-card">
          <div className="profile-stat-number gradient-text">{stats.rightSwipes}</div>
          <div className="profile-stat-label">Right Swipes</div>
        </div>
        <div className="profile-stat glass-card">
          <div className="profile-stat-number gradient-text">{stats.connections}</div>
          <div className="profile-stat-label">Connections</div>
        </div>
        <div className="profile-stat glass-card">
          <div className="profile-stat-number gradient-text">{stats.pendingRequests}</div>
          <div className="profile-stat-label">Pending</div>
        </div>
      </div>

      {/* Skills */}
      {skills.length > 0 && (
        <div className="profile-section glass-card animate-fade-in-up stagger-2">
          <h3>Tech Stack</h3>
          <div className="profile-skills-grid">
            {skills.map((skill) => (
              <span key={skill!.id} className="skill-tag">
                <span>{skill!.icon}</span>
                <span>{skill!.name}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Links */}
      {(profile.github_url || profile.linkedin_url || profile.portfolio_url) && (
        <div className="profile-section glass-card animate-fade-in-up stagger-3">
          <h3>Links</h3>
          <div className="profile-links">
            {profile.github_url && (
              <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="profile-link">
                <span>🔗</span> GitHub
              </a>
            )}
            {profile.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="profile-link">
                <span>💼</span> LinkedIn
              </a>
            )}
            {profile.portfolio_url && (
              <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="profile-link">
                <span>🌐</span> Portfolio
              </a>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="profile-actions animate-fade-in-up stagger-4">
        <button className="btn btn-secondary" onClick={() => router.push('/onboarding')}>
          ✏️ Edit Profile
        </button>
        <button className="btn btn-danger" onClick={() => signOut({ redirectUrl: '/' })}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
