'use client';

import { useUser, useClerk } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import './Navbar.css';

export default function Navbar() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const pathname = usePathname();
  const [pendingCount, setPendingCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  // Get profile ID for realtime subscription
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('clerk_id', user.id)
        .single();
      if (data) setProfileId(data.id);
    };
    fetchProfile();
  }, [user]);

  // Fetch pending friend request count
  useEffect(() => {
    if (!profileId) return;

    const fetchPending = async () => {
      const { count } = await supabase
        .from('friend_requests')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', profileId)
        .eq('status', 'pending');
      setPendingCount(count || 0);
    };

    fetchPending();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('friend_requests_notifications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'friend_requests',
          filter: `receiver_id=eq.${profileId}`,
        },
        () => {
          fetchPending();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profileId]);

  const navLinks = [
    { href: '/discover', label: 'Discover', icon: '🔍' },
    { href: '/requests', label: 'Requests', icon: '💌', badge: pendingCount },
    { href: '/connections', label: 'Connections', icon: '🤝' },
    { href: '/profile', label: 'Profile', icon: '👤' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link href="/" className="navbar-brand">
          <span className="navbar-logo">⚡</span>
          <span className="navbar-title">Stack<span className="gradient-text">Pair</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`navbar-link ${pathname === link.href ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span className="navbar-link-icon">{link.icon}</span>
              <span className="navbar-link-label">{link.label}</span>
              {link.badge ? (
                <span className="navbar-badge">{link.badge}</span>
              ) : null}
            </Link>
          ))}
        </div>

        <div className="navbar-actions">
          {user && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => signOut({ redirectUrl: '/' })}
            >
              Sign Out
            </button>
          )}
          <button
            className="navbar-hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
            <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
            <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
          </button>
        </div>
      </div>
    </nav>
  );
}
