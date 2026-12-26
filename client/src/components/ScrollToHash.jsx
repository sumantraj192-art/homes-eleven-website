import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToHash() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }

    const targetId = hash.replace('#', '');
    let rafId = 0;
    let cancelled = false;
    const deadline = performance.now() + 1500;

    // Poll across AnimatePresence mode="wait" exit/enter so the target section
    // is found even when navigating from /projects or /category/:categorySlug.
    const tryScroll = () => {
      if (cancelled) return;
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (performance.now() < deadline) {
        rafId = window.requestAnimationFrame(tryScroll);
      }
    };

    tryScroll();

    return () => {
      cancelled = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pathname, hash, key]);

  return null;
}
