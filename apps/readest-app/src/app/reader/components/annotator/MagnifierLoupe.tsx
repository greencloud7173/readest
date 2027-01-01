import { useEffect, useRef } from 'react';

import { Point } from '@/utils/sel';
import { useReaderStore } from '@/store/readerStore';
import { useResponsiveSize } from '@/hooks/useResponsiveSize';
import { attachLoupeHighlights } from '../../utils/loupeHighlights';

interface MagnifierLoupeProps {
  bookKey: string;
  dragPoint: Point;
  isVertical: boolean;
  color: string;
  showSelection?: boolean;
}

const MagnifierLoupe: React.FC<MagnifierLoupeProps> = ({
  bookKey,
  dragPoint,
  isVertical,
  color,
  showSelection = false,
}) => {
  const { getView } = useReaderStore();
  const gap = useResponsiveSize(22);
  const margin = useResponsiveSize(8);
  const radius = useResponsiveSize(28);
  const highlights = useRef<ReturnType<typeof attachLoupeHighlights>>(null);

  useEffect(() => {
    return () => {
      highlights.current?.destroy();
      highlights.current = null;
      const view = getView(bookKey);
      view?.renderer.hideLoupe?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookKey]);

  // Update loupe position on every drag move (fast path — no DOM recreation).
  useEffect(() => {
    const view = getView(bookKey);
    if (!view?.renderer.showLoupe) return;
    view.renderer.showLoupe(dragPoint.x, dragPoint.y, {
      isVertical,
      color,
      gap,
      margin,
      radius,
      magnification: 1.1,
    });
    // Foliate keeps the same copy until the drag ends or moves to another page.
    if (!highlights.current?.element.isConnected) {
      highlights.current?.destroy();
      highlights.current = attachLoupeHighlights(view.renderer, showSelection);
    }
  }, [bookKey, dragPoint, getView, isVertical, color, radius, gap, margin, showSelection]);

  return null;
};

export default MagnifierLoupe;
