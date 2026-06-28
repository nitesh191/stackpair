'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import './connections.css';

interface ConnectionWithProfile {
  id: string;
  connected_at: string;
  profile: Profile;
}

export default function ConnectionsPage() {
  const { user } = useUser();
  const [connections, setConnections] = useState<ConnectionWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchConnections = async () => {
      // Get my profile
      const { data: myProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('clerk_id', user.id)
        .single();

      if (!myProfile) return;

      // Get connections where I'm user1
      const { data: conn1 } = await supabase
        .from('connections')
        .select(`
          id,
          connected_at,
          profile:profiles!connections_user2_id_fkey(*)
        `)
        .eq('user1_id', myProfile.id);

      // Get connections where I'm user2
      const { data: conn2 } = await supabase
        .from('connections')
        .select(`
          id,
          connected_at,
          profile:profiles!connections_user1_id_fkey(*)
        `)
        .eq('user2_id', myProfile.id);

      const allConnections: ConnectionWithProfile[] = [
        ...((conn1 || []) as unknown as ConnectionWithProfile[]),
        ...((conn2 || []) as unknown as ConnectionWithProfile[]),
      ].sort((a, b) => new Date(b.connected_at).getTime() - new Date(a.connected_at).getTime());

      setConnections(allConnections);
      setLoading(false);
    };

    fetchConnections();
  }, [user]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="connections-page container">
      <div className="connections-header">
        <h1 className="gradient-text">Connections</h1>
        <p>{connections.length} developer{connections.length !== 1 ? 's' : ''} connected</p>
      </div>

      {loading ? (
        <div className="loading-screen" style={{ minHeight: '40vh' }}>
          <div className="spinner" />
        </div>
      ) : connections.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🤝</div>
          <h3>No connections yet</h3>
          <p>Start swiping on the Discover page to connect with other developers!</p>
        </div>
      ) : (
        <div className="connections-grid">
          {connections.map((conn) => {
            const profile = conn.profile;
            if (!profile) return null;
            const initials = (profile as Profile).full_name
              ?.split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2) || '??';

            return (
              <div key={conn.id} className="connection-card glass-card animate-fade-in-up">
                <div className="connection-card-top">
                  {(profile as Profile).avatar_url ? (
                    <img
                      src={(profile as Profile).avatar_url!}
                      alt={(profile as Profile).full_name}
                      className="avatar avatar-xl"
                    />
                  ) : (
                    <div className="avatar avatar-xl avatar-placeholder">{initials}</div>
                  )}
                </div>
                <div className="connection-card-body">
                  <h3>{(profile as Profile).full_name}</h3>
                  {(profile as Profile).profession && (
                    <span className="badge badge-accent">{(profile as Profile).profession}</span>
                  )}
                  {(profile as Profile).location && (
                    <p className="connection-location">📍 {(profile as Profile).location}</p>
                  )}
                  {(profile as Profile).bio && (
                    <p className="connection-bio">{(profile as Profile).bio}</p>
                  )}
                  <div className="connection-footer">
                    <span className="connection-date">Connected {formatDate(conn.connected_at)}</span>
                    <div className="connection-links">
                      {(profile as Profile).github_url && (
                        <a
                          href={(profile as Profile).github_url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost btn-sm"
                        >
                          GitHub
                        </a>
                      )}
                      {(profile as Profile).linkedin_url && (
                        <a
                          href={(profile as Profile).linkedin_url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost btn-sm"
                        >
                          LinkedIn
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
