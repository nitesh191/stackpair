'use client';

import './SwipeButtons.css';

interface SwipeButtonsProps {
  onPass: () => void;
  onConnect: () => void;
  disabled?: boolean;
}

export default function SwipeButtons({ onPass, onConnect, disabled }: SwipeButtonsProps) {
  return (
    <div className="swipe-buttons">
      <button
        className="swipe-btn swipe-btn-pass"
        onClick={onPass}
        disabled={disabled}
        aria-label="Pass"
      >
        <span className="swipe-btn-icon">✕</span>
        <span className="swipe-btn-label">Pass</span>
      </button>

      <button
        className="swipe-btn swipe-btn-connect"
        onClick={onConnect}
        disabled={disabled}
        aria-label="Connect"
      >
        <span className="swipe-btn-icon">⚡</span>
        <span className="swipe-btn-label">Connect</span>
      </button>
    </div>
  );
}
