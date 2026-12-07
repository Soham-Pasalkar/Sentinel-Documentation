import { useCallback, useEffect, useRef, useState } from 'react';

interface UseScrollSpyOptions {
  ids: string[];
  offsetPx?: number;
}

/**
 * Tracks the currently active anchor ID as the user scrolls using IntersectionObserver,
 * with a deterministic position fallback for tall sections and page boundaries.
 * Never mutates window.location.hash or triggers window scrolling.
 */
export function useScrollSpy({ ids, offsetPx = 112 }: UseScrollSpyOptions): [string, (id: string) => void] {
  const [activeId, setActiveId] = useState<string>(ids[0] ?? '');
  const manualOverrideRef = useRef<{ id: string; expiresAt: number } | null>(null);

  const selectId = useCallback((id: string) => {
    setActiveId(id);
    manualOverrideRef.current = { id, expiresAt: Date.now() + 750 };
  }, []);

  useEffect(() => {
    if (ids.length === 0) return;

    const visibleIds = new Set<string>();

    const resolveActive = () => {
      if (manualOverrideRef.current && Date.now() < manualOverrideRef.current.expiresAt) {
        return;
      }
      manualOverrideRef.current = null;

      // At the bottom of the document, highlight the final anchor
      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + window.scrollY >= docHeight - 24) {
        const lastId = ids[ids.length - 1];
        if (lastId) {
          setActiveId(lastId);
          return;
        }
      }

      // First visible item inside the top reading band in document order
      const firstVisible = ids.find((id) => visibleIds.has(id));
      if (firstVisible) {
        setActiveId(firstVisible);
        return;
      }

      // Fallback when scrolling inside a tall section: pick the last heading above offsetPx
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offsetPx) {
          current = id;
        } else {
          break;
        }
      }
      if (current) {
        setActiveId(current);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }
        resolveActive();
      },
      {
        rootMargin: `-${offsetPx - 24}px 0px -60% 0px`,
        threshold: [0, 0.1, 0.5],
      },
    );

    const elements: HTMLElement[] = [];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    }

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(resolveActive);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    resolveActive();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      for (const el of elements) {
        observer.unobserve(el);
      }
      observer.disconnect();
    };
  }, [ids, offsetPx]);

  return [activeId, selectId];
}
