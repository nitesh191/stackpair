'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface SwipeState {
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  isDragging: boolean;
  direction: 'left' | 'right' | null;
}

interface UseSwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
}

export function useSwipe({ onSwipeLeft, onSwipeRight, threshold = 120 }: UseSwipeOptions) {
  const [state, setState] = useState<SwipeState>({
    x: 0,
    y: 0,
    rotation: 0,
    opacity: 1,
    isDragging: false,
    direction: null,
  });

  const startPos = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const animatingRef = useRef(false);

  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (animatingRef.current) return;
    startPos.current = { x: clientX, y: clientY };
    setState((s) => ({ ...s, isDragging: true }));
  }, []);

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!state.isDragging || animatingRef.current) return;

      const dx = clientX - startPos.current.x;
      const dy = clientY - startPos.current.y;
      const rotation = dx * 0.08;
      const progress = Math.min(Math.abs(dx) / threshold, 1);
      const direction: 'left' | 'right' | null =
        dx > 30 ? 'right' : dx < -30 ? 'left' : null;

      setState({
        x: dx,
        y: dy * 0.4,
        rotation,
        opacity: 1 - progress * 0.15,
        isDragging: true,
        direction,
      });
    },
    [state.isDragging, threshold]
  );

  const handleEnd = useCallback(() => {
    if (!state.isDragging || animatingRef.current) return;

    if (Math.abs(state.x) >= threshold) {
      animatingRef.current = true;
      const flyX = state.x > 0 ? window.innerWidth : -window.innerWidth;

      setState((s) => ({
        ...s,
        x: flyX,
        y: s.y,
        rotation: s.rotation * 2,
        opacity: 0,
        isDragging: false,
      }));

      setTimeout(() => {
        if (state.x > 0) {
          onSwipeRight?.();
        } else {
          onSwipeLeft?.();
        }
        setState({ x: 0, y: 0, rotation: 0, opacity: 1, isDragging: false, direction: null });
        animatingRef.current = false;
      }, 300);
    } else {
      setState({ x: 0, y: 0, rotation: 0, opacity: 1, isDragging: false, direction: null });
    }
  }, [state.isDragging, state.x, state.y, threshold, onSwipeLeft, onSwipeRight]);

  // Programmatic swipe
  const swipe = useCallback(
    (direction: 'left' | 'right') => {
      if (animatingRef.current) return;
      animatingRef.current = true;

      const flyX = direction === 'right' ? window.innerWidth : -window.innerWidth;

      setState({
        x: flyX,
        y: 0,
        rotation: direction === 'right' ? 15 : -15,
        opacity: 0,
        isDragging: false,
        direction,
      });

      setTimeout(() => {
        if (direction === 'right') {
          onSwipeRight?.();
        } else {
          onSwipeLeft?.();
        }
        setState({ x: 0, y: 0, rotation: 0, opacity: 1, isDragging: false, direction: null });
        animatingRef.current = false;
      }, 350);
    },
    [onSwipeLeft, onSwipeRight]
  );

  // Mouse events
  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      handleStart(e.clientX, e.clientY);
    },
    [handleStart]
  );

  // Touch events
  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      handleStart(touch.clientX, touch.clientY);
    },
    [handleStart]
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleMouseUp = () => handleEnd();
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    };
    const handleTouchEnd = () => handleEnd();

    if (state.isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: true });
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [state.isDragging, handleMove, handleEnd]);

  const style: React.CSSProperties = {
    transform: `translate(${state.x}px, ${state.y}px) rotate(${state.rotation}deg)`,
    opacity: state.opacity,
    transition: state.isDragging ? 'none' : 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
    cursor: state.isDragging ? 'grabbing' : 'grab',
    userSelect: 'none',
    touchAction: 'none',
  };

  return {
    state,
    style,
    cardRef,
    swipe,
    handlers: {
      onMouseDown,
      onTouchStart,
    },
  };
}
