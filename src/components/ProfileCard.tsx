'use client';

import type { Profile } from '@/lib/types';
import './ProfileCard.css';

interface ProfileCardProps {
  profile: Profile;
  style?: React.CSSProperties;
  onMouseDown?: (e: React.MouseEvent) => void;
  onTouchStart?: (e: React.TouchEvent) => void;
  direction?: 'left' | 'right' | null;
  isTop?: boolean;
  stackIndex?: number;
}

export default function ProfileCard({
  profile,
  style,
  onMouseDown,
  onTouchStart,
  direction,
  isTop = false,
  stackIndex = 0,
}: ProfileCardProps) {
  const skills = profile.skills?.map((ps) => ps.skill).filter(Boolean) || [];
  const initials = profile.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const stackStyle: React.CSSProperties = !isTop
    ? {
        transform: `scale(${1 - stackIndex * 0.04}) translateY(${stackIndex * 8}px)`,
        zIndex: 10 - stackIndex,
        opacity: 1 - stackIndex * 0.15,
        pointerEvents: 'none' as const,
      }
    : {};

  return (
    <div
      className={`profile-card ${isTop ? 'profile-card-top' : ''}`}
      style={{ ...stackStyle, ...style }}
      onMouseDown={isTop ? onMouseDown : undefined}
      onTouchStart={isTop ? onTouchStart : undefined}
    >
      {/* Swipe overlays */}
      {isTop && (
        <>
          <div
            className="swipe-overlay swipe-overlay-right"
            style={{ opacity: direction === 'right' ? 0.9 : 0 }}
          >
            <span className="swipe-label swipe-connect">CONNECT ⚡</span>
          </div>
          <div
            className="swipe-overlay swipe-overlay-left"
            style={{ opacity: direction === 'left' ? 0.9 : 0 }}
          >
            <span className="swipe-label swipe-pass">PASS ✕</span>
          </div>
        </>
      )}

      {/* Card content */}
      <div className="profile-card-image">
        {profile.avatar_url ? (
          <img src={profile.avatar_url} alt={profile.full_name} />
        ) : (
          <div className="profile-card-avatar-placeholder">
            <span>{initials}</span>
          </div>
        )}
        <div className="profile-card-gradient" />
      </div>

      <div className="profile-card-info">
        <div className="profile-card-header">
          <h2 className="profile-card-name">
            {profile.full_name}
            {profile.age && <span className="profile-card-age">, {profile.age}</span>}
          </h2>
          {profile.location && (
            <span className="profile-card-location">📍 {profile.location}</span>
          )}
        </div>

        {profile.profession && (
          <div className="profile-card-profession badge badge-accent">
            {profile.profession}
          </div>
        )}

        {profile.bio && (
          <p className="profile-card-bio">{profile.bio}</p>
        )}

        {profile.experience_years > 0 && (
          <div className="profile-card-exp">
            <span className="exp-badge">{profile.experience_years}+ yrs exp</span>
          </div>
        )}

        {skills.length > 0 && (
          <div className="profile-card-skills">
            {skills.slice(0, 8).map((skill) => (
              <span key={skill!.id} className="skill-tag">
                <span>{skill!.icon}</span>
                <span>{skill!.name}</span>
              </span>
            ))}
            {skills.length > 8 && (
              <span className="skill-tag">+{skills.length - 8} more</span>
            )}
          </div>
        )}

        {profile.looking_for && (
          <div className="profile-card-looking">
            Looking for: <span>{profile.looking_for.replace('-', ' ')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
