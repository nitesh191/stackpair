'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { supabase } from '@/lib/supabase';
import type { FriendRequest } from '@/lib/types';
import './requests.css';

export default function RequestsPage() {
  const { user } = useUser();
  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [myProfileId, setMyProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('clerk_id', user.id)
        .single();
      if (data) setMyProfileId(data.id);
    };
    fetchProfile();
  }, [user]);

  useEffect(() => {
    if (!myProfileId) return;

    const fetchRequests = async () => {
      setLoading(true);

      const column = tab === 'received' ? 'receiver_id' : 'sender_id';
      const joinColumn = tab === 'received' ? 'sender_id' : 'receiver_id';

      const { data } = await supabase
        .from('friend_requests')
        .select(`
          *,
          sender:profiles!friend_requests_sender_id_fkey(*),
          receiver:profiles!friend_requests_receiver_id_fkey(*)
        `)
        .eq(column, myProfileId)
        .order('created_at', { ascending: false });

      setRequests((data as FriendRequest[]) || []);
      setLoading(false);
    };

    fetchRequests();

    // Realtime subscription for received requests
    if (tab === 'received') {
      const channel = supabase
        .channel('requests_page')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'friend_requests',
            filter: `receiver_id=eq.${myProfileId}`,
          },
          () => fetchRequests()
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [myProfileId, tab]);

  const handleAction = async (requestId: string, action: 'accepted' | 'rejected') => {
    const { error } = await supabase
      .from('friend_requests')
      .update({ status: action })
      .eq('id', requestId);

    if (!error) {
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: action } : r))
      );
    }
  };

  const getOtherProfile = (request: FriendRequest) => {
    return tab === 'received' ? request.sender : request.receiver;
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const otherRequests = requests.filter((r) => r.status !== 'pending');

  return (
    <div className="requests-page container">
      <div className="requests-header">
        <h1 className="gradient-text">Requests</h1>
      </div>

      <div className="tab-bar" style={{ maxWidth: 400, margin: '0 auto var(--space-2xl)' }}>
        <button
          className={`tab-item ${tab === 'received' ? 'active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received {pendingRequests.length > 0 && tab === 'received' ? `(${pendingRequests.length})` : ''}
        </button>
        <button
          className={`tab-item ${tab === 'sent' ? 'active' : ''}`}
          onClick={() => setTab('sent')}
        >
          Sent
        </button>
      </div>

      {loading ? (
        <div className="loading-screen" style={{ minHeight: '40vh' }}>
          <div className="spinner" />
        </div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{tab === 'received' ? '💌' : '📤'}</div>
          <h3>No {tab} requests</h3>
          <p>
            {tab === 'received'
              ? 'When someone swipes right on you, their request will appear here.'
              : "Requests you've sent will show up here."}
          </p>
        </div>
      ) : (
        <div className="requests-list">
          {pendingRequests.length > 0 && (
            <div className="requests-section">
              <h3 className="requests-section-title">
                Pending ({pendingRequests.length})
              </h3>
              {pendingRequests.map((request) => {
                const profile = getOtherProfile(request);
                if (!profile) return null;
                const initials = profile.full_name
                  .split(' ')
                  .map((n: string) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2);

                return (
                  <div key={request.id} className="request-card glass-card animate-fade-in-up">
                    <div className="request-card-left">
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="avatar avatar-lg" />
                      ) : (
                        <div className="avatar avatar-lg avatar-placeholder">{initials}</div>
                      )}
                      <div className="request-card-info">
                        <h4>{profile.full_name}</h4>
                        {profile.profession && (
                          <span className="badge badge-accent" style={{ fontSize: '0.75rem' }}>
                            {profile.profession}
                          </span>
                        )}
                        {profile.location && (
                          <span className="request-location">📍 {profile.location}</span>
                        )}
                      </div>
                    </div>
                    {tab === 'received' && (
                      <div className="request-card-actions">
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleAction(request.id, 'accepted')}
                        >
                          Accept ✓
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleAction(request.id, 'rejected')}
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    {tab === 'sent' && (
                      <span className="badge badge-warning">Pending</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {otherRequests.length > 0 && (
            <div className="requests-section">
              <h3 className="requests-section-title">
                {tab === 'received' ? 'Past' : 'Responded'}
              </h3>
              {otherRequests.map((request) => {
                const profile = getOtherProfile(request);
                if (!profile) return null;
                const initials = profile.full_name
                  .split(' ')
                  .map((n: string) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2);

                return (
                  <div key={request.id} className="request-card glass-card" style={{ opacity: 0.7 }}>
                    <div className="request-card-left">
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="avatar avatar-lg" />
                      ) : (
                        <div className="avatar avatar-lg avatar-placeholder">{initials}</div>
                      )}
                      <div className="request-card-info">
                        <h4>{profile.full_name}</h4>
                        {profile.profession && (
                          <span className="badge" style={{ fontSize: '0.75rem' }}>
                            {profile.profession}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`badge ${request.status === 'accepted' ? 'badge-success' : ''}`}>
                      {request.status === 'accepted' ? 'Connected ✓' : 'Declined'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
