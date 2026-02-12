import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Tooltip } from './Tooltip';
import type { TooltipProps } from './Tooltip';

describe('Tooltip — Unit Tests', () => {
  // ─── Rendering & Default Behavior ──────────────────────────────

  describe('Rendering', () => {
    it('should render children content', () => {
      render(
        <Tooltip content="Help text">
          <button>Hover me</button>
        </Tooltip>
      );
      expect(screen.getByText('Hover me')).toBeInTheDocument();
    });

    it('should not show tooltip content when not hovered', () => {
      render(
        <Tooltip content="Help text">
          <button>Hover me</button>
        </Tooltip>
      );
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should render string content in tooltip on hover', () => {
      render(
        <Tooltip content="Save your work">
          <button>Save</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Save'));
      expect(screen.getByRole('tooltip')).toHaveTextContent('Save your work');
    });

    it('should render ReactNode content in tooltip on hover', () => {
      render(
        <Tooltip content={<strong>Bold hint</strong>}>
          <button>Hover me</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Hover me'));
      const tooltip = screen.getByRole('tooltip');
      expect(tooltip.querySelector('strong')).toBeInTheDocument();
      expect(tooltip).toHaveTextContent('Bold hint');
    });

    it('should hide tooltip when mouse leaves the trigger', () => {
      render(
        <Tooltip content="Tooltip text">
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');
      fireEvent.mouseEnter(trigger);
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
      fireEvent.mouseLeave(trigger);
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  // ─── Positioning ───────────────────────────────────────────────

  describe('Positioning', () => {
    it('should default to position="top" when no position prop is provided', () => {
      render(
        <Tooltip content="Top tooltip">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      const tooltipContent = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(tooltipContent).toHaveClass('tooltip__content--top');
    });

    it('should apply tooltip__content--top class when position="top"', () => {
      render(
        <Tooltip content="Top" position="top">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      const tooltipContent = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(tooltipContent).toHaveClass('tooltip__content--top');
    });

    it('should apply tooltip__content--bottom class when position="bottom"', () => {
      render(
        <Tooltip content="Bottom" position="bottom">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      const tooltipContent = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(tooltipContent).toHaveClass('tooltip__content--bottom');
    });

    it('should apply tooltip__content--left class when position="left"', () => {
      render(
        <Tooltip content="Left" position="left">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      const tooltipContent = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(tooltipContent).toHaveClass('tooltip__content--left');
    });

    it('should apply tooltip__content--right class when position="right"', () => {
      render(
        <Tooltip content="Right" position="right">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      const tooltipContent = screen.getByRole('tooltip').closest('.tooltip__content') ??
        screen.getByRole('tooltip');
      expect(tooltipContent).toHaveClass('tooltip__content--right');
    });
  });

  // ─── BEM Class Names ──────────────────────────────────────────

  describe('BEM Class Names', () => {
    it('should have .tooltip class on the wrapper element', () => {
      const { container } = render(
        <Tooltip content="Text">
          <button>Trigger</button>
        </Tooltip>
      );
      expect(container.querySelector('.tooltip')).toBeInTheDocument();
    });

    it('should have .tooltip__content class on the tooltip element when visible', () => {
      const { container } = render(
        <Tooltip content="Text">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(container.querySelector('.tooltip__content')).toBeInTheDocument();
    });
  });

  // ─── Accessibility ────────────────────────────────────────────

  describe('Accessibility', () => {
    it('should have role="tooltip" on the tooltip content element', () => {
      render(
        <Tooltip content="Accessible tooltip">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });

    it('should link trigger to tooltip via aria-describedby', () => {
      render(
        <Tooltip content="Description">
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');
      fireEvent.mouseEnter(trigger);

      const tooltip = screen.getByRole('tooltip');
      const tooltipId = tooltip.getAttribute('id');
      expect(tooltipId).toBeTruthy();

      const wrapper = trigger.closest('.tooltip');
      expect(wrapper).toHaveAttribute('aria-describedby', tooltipId);
    });

    it('should not have aria-describedby when tooltip is not visible', () => {
      const { container } = render(
        <Tooltip content="Description">
          <button>Trigger</button>
        </Tooltip>
      );
      const wrapper = container.querySelector('.tooltip');
      expect(wrapper).not.toHaveAttribute('aria-describedby');
    });
  });

  // ─── Delay ────────────────────────────────────────────────────

  describe('Delay', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should show tooltip immediately when delay is 0 (default)', () => {
      render(
        <Tooltip content="Immediate">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });

    it('should not show tooltip before delay period elapses', () => {
      render(
        <Tooltip content="Delayed" delay={300}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should show tooltip after delay period elapses', () => {
      render(
        <Tooltip content="Delayed" delay={300}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });

    it('should not show tooltip when mouse leaves before delay elapses', () => {
      render(
        <Tooltip content="Delayed" delay={300}>
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');
      fireEvent.mouseEnter(trigger);
      act(() => {
        vi.advanceTimersByTime(100);
      });
      fireEvent.mouseLeave(trigger);
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should reset delay timer when mouse leaves and re-enters', () => {
      render(
        <Tooltip content="Delayed" delay={500}>
          <button>Trigger</button>
        </Tooltip>
      );
      const trigger = screen.getByText('Trigger');

      // First hover: advance 400ms (not enough)
      fireEvent.mouseEnter(trigger);
      act(() => {
        vi.advanceTimersByTime(400);
      });

      // Mouse leaves: timer should reset
      fireEvent.mouseLeave(trigger);

      // Re-enter: timer starts fresh
      fireEvent.mouseEnter(trigger);
      act(() => {
        vi.advanceTimersByTime(400);
      });

      // Still not visible (only 400ms of new timer elapsed, need 500ms)
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

      // Complete the new delay
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });
  });

  // ─── Auto-Dismiss ─────────────────────────────────────────────

  describe('Auto-Dismiss', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should auto-dismiss after 3 seconds when persist is false (default)', () => {
      render(
        <Tooltip content="Temporary">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should auto-dismiss after 3 seconds when persist is explicitly false', () => {
      render(
        <Tooltip content="Temporary" persist={false}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should not auto-dismiss when persist is true', () => {
      render(
        <Tooltip content="Persistent" persist={true}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });

    it('should still be visible at 2999ms and dismiss at 3000ms when not persisted', () => {
      render(
        <Tooltip content="Boundary test">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));

      act(() => {
        vi.advanceTimersByTime(2999);
      });
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  // ─── Edge Cases ───────────────────────────────────────────────

  describe('Edge Cases', () => {
    it('should render with empty string content', () => {
      render(
        <Tooltip content="">
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
    });

    it('should handle multiple children elements', () => {
      render(
        <Tooltip content="Multiple children">
          <span>Child 1</span>
        </Tooltip>
      );
      expect(screen.getByText('Child 1')).toBeInTheDocument();
    });

    it('should clean up timers on unmount', () => {
      vi.useFakeTimers();
      const { unmount } = render(
        <Tooltip content="Cleanup" delay={300}>
          <button>Trigger</button>
        </Tooltip>
      );
      fireEvent.mouseEnter(screen.getByText('Trigger'));
      unmount();
      // Should not throw when timers fire after unmount
      expect(() => {
        act(() => {
          vi.advanceTimersByTime(500);
        });
      }).not.toThrow();
      vi.useRealTimers();
    });
  });

  // ─── Props Interface ──────────────────────────────────────────

  describe('Props Interface', () => {
    it('should accept all valid position values', () => {
      const positions: TooltipProps['position'][] = ['top', 'bottom', 'left', 'right'];
      positions.forEach((position) => {
        const { unmount } = render(
          <Tooltip content="Test" position={position}>
            <button>{position}</button>
          </Tooltip>
        );
        expect(screen.getByText(position!)).toBeInTheDocument();
        unmount();
      });
    });

    it('should accept numeric delay prop', () => {
      render(
        <Tooltip content="Delayed" delay={1000}>
          <button>Trigger</button>
        </Tooltip>
      );
      expect(screen.getByText('Trigger')).toBeInTheDocument();
    });

    it('should accept persist boolean prop', () => {
      render(
        <Tooltip content="Persistent" persist={true}>
          <button>Trigger</button>
        </Tooltip>
      );
      expect(screen.getByText('Trigger')).toBeInTheDocument();
    });
  });
});
