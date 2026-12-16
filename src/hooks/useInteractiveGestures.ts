import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface SwipeNavOptions {
  onSwipeNext?: () => void;
  onSwipePrev?: () => void;
  canSwipeNext: boolean;
  canSwipePrev: boolean;
  thresholdPx?: number;
}

/**
 * Horizontal swipe gesture hook for switching workspace sections via touch or pointer drag.
 * Only claims horizontal swipes when dx significantly exceeds dy, preserving vertical scroll.
 */
export function useSwipeNavigation({
  onSwipeNext,
  onSwipePrev,
  canSwipeNext,
  canSwipePrev,
  thresholdPx = 72,
}: SwipeNavOptions) {
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const trackingRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lockedAxis: 'none' | 'x' | 'y';
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lockedAxis: 'none',
  });

  const reset = useCallback(() => {
    trackingRef.current.active = false;
    trackingRef.current.lockedAxis = 'none';
    setIsSwiping(false);
    setDragOffsetX(0);
  }, []);

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    // Only engage touch/pen swipes automatically so desktop text selection stays natural
    if (e.pointerType === 'mouse') return;
    if (document.querySelector('[role="dialog"]')) return;

    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest('input, textarea, select, [contenteditable="true"], [data-swipe-ignore="true"]')
    ) {
      return;
    }

    trackingRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lockedAxis: 'none',
    };
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const state = trackingRef.current;
      if (!state.active || state.pointerId !== e.pointerId) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (state.lockedAxis === 'none') {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.35) {
          state.lockedAxis = 'x';
          setIsSwiping(true);
        } else {
          state.lockedAxis = 'y';
          return;
        }
      }

      if (state.lockedAxis !== 'x') return;

      // Apply elastic resistance if at boundary
      const movingLeft = dx < 0;
      const canMove = movingLeft ? canSwipeNext : canSwipePrev;
      const clamped = canMove ? Math.max(-110, Math.min(110, dx * 0.55)) : dx * 0.16;
      setDragOffsetX(clamped);
    },
    [canSwipeNext, canSwipePrev],
  );

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const state = trackingRef.current;
      if (!state.active || state.pointerId !== e.pointerId) return;

      const dx = e.clientX - state.startX;
      const wasHorizontal = state.lockedAxis === 'x';
      reset();

      if (!wasHorizontal) return;
      if (dx <= -thresholdPx && canSwipeNext && onSwipeNext) {
        onSwipeNext();
      } else if (dx >= thresholdPx && canSwipePrev && onSwipePrev) {
        onSwipePrev();
      }
    },
    [canSwipeNext, canSwipePrev, onSwipeNext, onSwipePrev, reset, thresholdPx],
  );

  return {
    dragOffsetX,
    isSwiping,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: reset,
    },
  };
}

/**
 * Pull-down-to-dismiss gesture for modals and sheets.
 */
export function useSheetDragDismiss(isOpen: boolean, onDismiss: () => void, thresholdPx = 88) {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{ active: boolean; pointerId: number; startY: number }>({
    active: false,
    pointerId: -1,
    startY: 0,
  });

  useEffect(() => {
    if (!isOpen) {
      setDragY(0);
      setIsDragging(false);
      dragRef.current.active = false;
    }
  }, [isOpen]);

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, a, input, select, textarea')) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unsupported
    }
  }, []);

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const rawDy = e.clientY - dragRef.current.startY;
    // Slight upward resistance, smooth downward drag
    const nextY = rawDy < 0 ? rawDy * 0.14 : Math.min(220, rawDy * 0.9);
    setDragY(nextY);
  }, []);

  const finishDrag = useCallback(
    (e: ReactPointerEvent<HTMLElement>, shouldEvaluateDismiss: boolean) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
      const dy = e.clientY - dragRef.current.startY;
      dragRef.current.active = false;
      setIsDragging(false);
      setDragY(0);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      if (shouldEvaluateDismiss && dy >= thresholdPx) {
        onDismiss();
      }
    },
    [onDismiss, thresholdPx],
  );

  const dragOpacity = dragY > 0 ? Math.max(0.45, 1 - dragY / 280) : 1;

  return {
    dragY,
    dragOpacity,
    isDragging,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: ReactPointerEvent<HTMLElement>) => finishDrag(e, true),
      onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => finishDrag(e, false),
    },
  };
}

/**
 * Interactive 2.5D perspective tilt for showcase cards and icons.
 */
export function use25DTilt(maxTiltDeg = 9) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (prefersReducedMotion()) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({
        rotateX: Number((-py * maxTiltDeg * 2).toFixed(2)),
        rotateY: Number((px * maxTiltDeg * 2).toFixed(2)),
        scale: 1.03,
      });
    },
    [maxTiltDeg],
  );

  const handlePointerLeave = useCallback(() => {
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  }, []);

  const style = {
    transform: `perspective(720px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
    transition:
      tilt.scale === 1
        ? 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
        : 'transform 0.1s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  return {
    style,
    handlers: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
      onPointerCancel: handlePointerLeave,
    },
  };
}
