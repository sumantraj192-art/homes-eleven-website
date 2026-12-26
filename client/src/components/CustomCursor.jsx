import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const INTERACTIVE_SELECTOR =
  '[data-cursor], .property-card, .featured-project-card, .directory-card, .location-item, .gallery-item, a, button, input, select, textarea';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [variant, setVariant] = useState('link');
  const [label, setLabel] = useState('');

  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);

  const springX = useSpring(pointerX, { stiffness: 420, damping: 32, mass: 0.45 });
  const springY = useSpring(pointerY, { stiffness: 420, damping: 32, mass: 0.45 });

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    evaluate();
    pointerQuery.addEventListener('change', evaluate);
    motionQuery.addEventListener('change', evaluate);

    return () => {
      pointerQuery.removeEventListener('change', evaluate);
      motionQuery.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const handleMove = (event) => {
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
    };

    const handleOver = (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const zoomTarget = event.target.closest('[data-cursor="zoom"]');
      const target = zoomTarget || event.target.closest(INTERACTIVE_SELECTOR);
      if (!target) {
        setIsActive(false);
        setLabel('');
        return;
      }

      const explicit = target.getAttribute('data-cursor');
      const explicitLabel = target.getAttribute('data-cursor-label') || '';

      setIsActive(true);

      if (
        explicit === 'zoom' ||
        target.matches(
          '.property-card, .featured-project-card, .directory-card, .gallery-item'
        )
      ) {
        setVariant('zoom');
        setLabel(explicitLabel);
        return;
      }

      setVariant('link');
      setLabel(explicitLabel);
    };

    const handleOut = (event) => {
      if (!event.relatedTarget) {
        setIsActive(false);
        setLabel('');
      }
    };

    const handleLeave = () => {
      setIsActive(false);
      setLabel('');
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseover', handleOver, { passive: true });
    document.addEventListener('mouseout', handleOut, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseout', handleOut);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, pointerX, pointerY]);

  if (!enabled) return null;

  const size = variant === 'zoom' ? (label ? 66 : 54) : 38;

  return (
    <motion.div
      aria-hidden="true"
      className="custom-cursor-anchor"
      style={{
        x: springX,
        y: springY,
      }}
    >
      <motion.div
        className={`custom-cursor-ring ${variant === 'zoom' ? 'is-zoom' : 'is-link'}`}
        initial={{ width: 22, height: 22, opacity: 0, scale: 0.7 }}
        animate={{
          width: isActive ? size : 22,
          height: isActive ? size : 22,
          opacity: isActive ? 0.95 : 0,
          scale: isActive ? 1 : 0.7,
        }}
        transition={{
          type: 'spring',
          stiffness: 360,
          damping: 28,
          mass: 0.4,
        }}
      >
        {label ? <span className="custom-cursor-label">{label}</span> : null}
      </motion.div>
    </motion.div>
  );
}
