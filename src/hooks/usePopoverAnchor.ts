import {
  useLayoutEffect,
  useState,
  type RefObject,
} from "react";

export interface PopoverAnchorRect {
  top: number;
  left: number;
  width: number;
}

/**
 * Viewport coordinates for `position: fixed` popovers (scroll/resize aware).
 */
export function usePopoverAnchor(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
): PopoverAnchorRect | null {
  const [rect, setRect] = useState<PopoverAnchorRect | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setRect(null);
      return;
    }

    const measure = (): void => {
      const el = anchorRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setRect({
        top: r.bottom + 4,
        left: r.left,
        width: Math.max(r.width, 200),
      });
    };

    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [open, anchorRef]);

  return rect;
}
