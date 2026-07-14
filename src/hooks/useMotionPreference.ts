import { useAppStore } from '@/store/appStore';
import { motion } from '@/theme';

export function useMotionPreference() {
  const reduceMotion = useAppStore((state) => state.reduceMotion);

  return {
    reduceMotion,
    duration: (key: keyof typeof motion.duration): number =>
      reduceMotion ? motion.duration.instant : motion.duration[key],
  };
}
