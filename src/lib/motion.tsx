import { domMax, LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Quick and quiet: movement explains a change, it never holds anybody up. */
export const QUICK = { duration: 0.22, ease: [0.2, 0, 0, 1] } as const;

/**
 * Motion for the whole app. People who ask their system for less motion get none, and only the
 * features in use are loaded.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={QUICK}>
      <LazyMotion features={domMax} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
