import React from 'react';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  position?: TooltipPosition;
  delay?: number;
  persist?: boolean;
}

/**
 * Tooltip — stub component (not yet implemented).
 * Tests are written first (TDD red phase).
 */
export const Tooltip: React.FC<TooltipProps> = ({ children }) => {
  return <>{children}</>;
};
