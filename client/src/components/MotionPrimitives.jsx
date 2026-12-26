import { motion } from 'framer-motion';

export const REVEAL_EASE = [0.22, 1, 0.36, 1];

export const SPRING_HOVER = {
  type: 'spring',
  stiffness: 320,
  damping: 24,
  mass: 0.6,
};

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.2,
};

export function FadeUp({
  children,
  delay = 0,
  distance = 24,
  duration = 0.6,
  className = '',
  as = 'div',
  ...rest
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration, delay, ease: REVEAL_EASE }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: REVEAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
