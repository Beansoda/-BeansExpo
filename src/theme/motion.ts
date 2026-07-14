export const motion = {
  duration: {
    instant: 0,
    fast: 150,
    normal: 220,
    slow: 320,
  },
  scale: {
    press: 0.97,
    appear: 0.98,
  },
  opacity: {
    hidden: 0,
    visible: 1,
  },
} as const;

export type MotionDuration = keyof typeof motion.duration;
