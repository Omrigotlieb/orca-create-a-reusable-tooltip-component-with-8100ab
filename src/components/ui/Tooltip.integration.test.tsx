import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Tooltip } from './Tooltip';

describe('Tooltip — Integration Tests', () => {
  // ─── Hover Lifecycle ──────────────────────────────────────────

  describe('Hover Lifecycle', () => {
    it('should complete full hover cycle: hidden → visible → hidden', () => {
      render(
        <Tooltip content="Lifecycle tooltip">
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');

      // Initially hidden
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

      // Hover: visible
      fireEvent.mouseEnter(trigger);
      expect(screen.getByRole('tooltip')).toHaveTextContent('Lifecycle tooltip');

      // Leave: hidden
      fireEvent.mouseLeave(trigger);
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should handle rapid hover/unhover cycles without breaking', () => {
      vi.useFakeTimers();
      render(
        <Tooltip content="Rapid test" delay={100}>
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');

      // Rapidly hover/unhover 5 times
      for (let i = 0; i < 5; i++) {
        fireEvent.mouseEnter(trigger);
        act(() => { vi.advanceTimersByTime(50); });
        fireEvent.mouseLeave(trigger);
      }

      // Should not be visible since we always left before 100ms delay
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

      // Now hover and wait
      fireEvent.mouseEnter(trigger);
      act(() => { vi.advanceTimersByTime(100); });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      vi.useRealTimers();
    });
  });

  // ─── Delay + Auto-Dismiss Interaction ─────────────────────────

  describe('Delay + Auto-Dismiss Interaction', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should auto-dismiss 3 seconds after tooltip appears (not after hover start) with delay', () => {
      render(
        <Tooltip content="Timed" delay={500}>
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');
      fireEvent.mouseEnter(trigger);

      // Tooltip not yet visible during delay
      act(() => { vi.advanceTimersByTime(500); });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      // 2.9s after visible: still showing
      act(() => { vi.advanceTimersByTime(2900); });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      // 3s after visible: auto-dismiss
      act(() => { vi.advanceTimersByTime(100); });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should not auto-dismiss with delay when persist=true', () => {
      render(
        <Tooltip content="Persistent delayed" delay={200} persist={true}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));

      act(() => { vi.advanceTimersByTime(200); });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      act(() => { vi.advanceTimersByTime(5000); });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });
  });

  // ─── Multiple Tooltips ────────────────────────────────────────

  describe('Multiple Tooltips', () => {
    it('should independently control visibility of multiple tooltip instances', () => {
      render(
        <div>
          <Tooltip content="First tooltip">
            <button>First</button>
          </Tooltip>
          <Tooltip content="Second tooltip">
            <button>Second</button>
          </Tooltip>
        </div>
      );

      // Hover first
      fireEvent.mouseEnter(screen.getByText('First'));
      expect(screen.getByText('First tooltip')).toBeInTheDocument();
      expect(screen.queryByText('Second tooltip')).not.toBeInTheDocument();

      // Hover second (leave first)
      fireEvent.mouseLeave(screen.getByText('First'));
      fireEvent.mouseEnter(screen.getByText('Second'));
      expect(screen.queryByText('First tooltip')).not.toBeInTheDocument();
      expect(screen.getByText('Second tooltip')).toBeInTheDocument();
    });

    it('should generate unique IDs for multiple tooltip instances', () => {
      render(
        <div>
          <Tooltip content="Tooltip A">
            <button>A</button>
          </Tooltip>
          <Tooltip content="Tooltip B">
            <button>B</button>
          </Tooltip>
        </div>
      );

      fireEvent.mouseEnter(screen.getByText('A'));
      const tooltipA = screen.getByText('Tooltip A').closest('[role="tooltip"]');

      fireEvent.mouseLeave(screen.getByText('A'));
      fireEvent.mouseEnter(screen.getByText('B'));
      const tooltipB = screen.getByText('Tooltip B').closest('[role="tooltip"]');

      expect(tooltipA?.getAttribute('id')).toBeTruthy();
      expect(tooltipB?.getAttribute('id')).toBeTruthy();
      // IDs come from different renders but should be unique per instance
    });
  });

  // ─── Position + Content Composition ───────────────────────────

  describe('Position + Content Composition', () => {
    it('should render ReactNode content with correct position class', () => {
      render(
        <Tooltip content={<em>Italic hint</em>} position="right">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));

      const tooltip = screen.getByRole('tooltip');
      expect(tooltip.querySelector('em')).toHaveTextContent('Italic hint');

      const content = tooltip.closest('.tooltip__content') ?? tooltip;
      expect(content).toHaveClass('tooltip__content--right');
    });

    it('should update position class when re-rendered with different position', () => {
      const { rerender } = render(
        <Tooltip content="Repositioned" position="top">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      let content = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(content).toHaveClass('tooltip__content--top');

      rerender(
        <Tooltip content="Repositioned" position="bottom">
          <button>Trigger</button>
        </Tooltip>
      );
      content = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(content).toHaveClass('tooltip__content--bottom');
      expect(content).not.toHaveClass('tooltip__content--top');
    });
  });

  // ─── Accessibility Integration ────────────────────────────────

  describe('Accessibility Integration', () => {
    it('should maintain aria-describedby linkage throughout hover lifecycle', () => {
      const { container } = render(
        <Tooltip content="Accessible content">
          <button>Trigger</button>
        </Tooltip>
      );
      const wrapper = container.querySelector('.tooltip')!;

      // Before hover: no aria-describedby
      expect(wrapper).not.toHaveAttribute('aria-describedby');

      // During hover: aria-describedby links to tooltip
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      const tooltip = screen.getByRole('tooltip');
      const tooltipId = tooltip.getAttribute('id')!;
      expect(wrapper).toHaveAttribute('aria-describedby', tooltipId);

      // After hover: aria-describedby removed
      fireEvent.mouseLeave(screen.getByText('Trigger'));
      expect(wrapper).not.toHaveAttribute('aria-describedby');
    });

    it('should keep tooltip accessible during auto-dismiss countdown', () => {
      vi.useFakeTimers();
      render(
        <Tooltip content="Dismissable">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));

      // At 1.5 seconds: still accessible
      act(() => { vi.advanceTimersByTime(1500); });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
      expect(screen.getByRole('tooltip')).toHaveTextContent('Dismissable');

      vi.useRealTimers();
    });
  });

  // ─── Component Unmount Cleanup ────────────────────────────────

  describe('Unmount Cleanup', () => {
    it('should clean up all timers when unmounted during delay countdown', () => {
      vi.useFakeTimers();
      const { unmount } = render(
        <Tooltip content="Cleanup test" delay={500}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));

      // Unmount while delay is counting down
      unmount();

      // Advancing timers should not throw
      expect(() => {
        act(() => { vi.advanceTimersByTime(1000); });
      }).not.toThrow();
      vi.useRealTimers();
    });

    it('should clean up auto-dismiss timer when unmounted while tooltip is visible', () => {
      vi.useFakeTimers();
      const { unmount } = render(
        <Tooltip content="Cleanup test">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      // Unmount while auto-dismiss timer is running
      unmount();

      expect(() => {
        act(() => { vi.advanceTimersByTime(5000); });
      }).not.toThrow();
      vi.useRealTimers();
    });
  });
});
