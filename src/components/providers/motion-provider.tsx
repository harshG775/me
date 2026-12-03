import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import type { ReactNode } from "react";

/**
 * Loads Motion's small `domAnimation` feature set (animations, hover/tap, in-view) and turns off transform
 * animations for visitors who ask their system for reduced motion. Use the `m` components from `motion/react-m`.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
    return (
        <LazyMotion features={domAnimation} strict>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </LazyMotion>
    );
}
