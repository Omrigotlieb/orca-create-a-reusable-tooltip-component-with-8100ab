import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import './Tooltip.css';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** Trigger element(s) that the tooltip wraps */
  children: React.ReactNode;
  /** Content displayed inside the tooltip (string or ReactNode) */
  content: React.ReactNode;
  /** Position of the tooltip relative to the trigger */
  position?: TooltipPosition;
  /** Delay in milliseconds before the tooltip appears */
  delay?: number;
  /** When true, the tooltip will not auto-dismiss after 3 seconds */
  persist?: boolean;
}

/** Duration in milliseconds before a non-persistent tooltip auto-dismisses */
const AUTO_DISMISS_MS = 3000;

/** Default delay before showing the tooltip */
const DEFAULT_DELAY_MS = 0;

/**
 * Tooltip — A reusable tooltip component with configurable positioning,
 * delay, auto-dismiss, and full accessibility support.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  position = 'top',
  delay = DEFAULT_DELAY_MS,
  persist = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uniqueId = useId();
  const tooltipId = `tooltip-${uniqueId}`;

  const clearAllTimers = useCallback(() => {
    if (delayTimerRef.current !== null) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (dismissTimerRef.current !== null) {
      clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  const startAutoDismiss = useCallback(() => {
    if (!persist) {
      dismissTimerRef.current = setTimeout(() => {
        setIsVisible(false);
      }, AUTO_DISMISS_MS);
    }
  }, [persist]);

  const showTooltip = useCallback(() => {
    setIsVisible(true);
    startAutoDismiss();
  }, [startAutoDismiss]);

  const handleMouseEnter = useCallback(() => {
    clearAllTimers();

    if (delay > 0) {
      delayTimerRef.current = setTimeout(() => {
        showTooltip();
      }, delay);
    } else {
      showTooltip();
    }
  }, [clearAllTimers, delay, showTooltip]);

  const handleMouseLeave = useCallback(() => {
    clearAllTimers();
    setIsVisible(false);
  }, [clearAllTimers]);

  /* Clean up all timers on unmount */
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  return (
    <div
      className="tooltip"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...(isVisible ? { 'aria-describedby': tooltipId } : {})}
    >
      {children}
      {isVisible && (
        <div
          className={`tooltip__content tooltip__content--${position}`}
          role="tooltip"
          id={tooltipId}
        >
          {content}
        </div>
      )}
    </div>
  );
};
