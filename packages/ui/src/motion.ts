export const motionTiming = {
  micro: 0.12,
  control: 0.18,
  surface: 0.24,
  route: 0.28,
} as const;

export const motionEase = {
  enter: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const motionVariants = {
  route: {
    initial: { opacity: 0, y: 8 },
    enter: {
      opacity: 1,
      y: 0,
      transition: { duration: motionTiming.route, ease: motionEase.enter },
    },
    exit: {
      opacity: 0,
      y: -4,
      transition: { duration: motionTiming.micro, ease: motionEase.exit },
    },
  },
  backdrop: {
    initial: { opacity: 0 },
    enter: { opacity: 1, transition: { duration: motionTiming.surface, ease: motionEase.inOut } },
    exit: { opacity: 0, transition: { duration: motionTiming.surface, ease: motionEase.exit } },
  },
  dialog: {
    initial: { opacity: 0, y: 12, scale: 0.985 },
    enter: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: motionTiming.surface, ease: motionEase.enter },
    },
    exit: {
      opacity: 0,
      y: 6,
      scale: 0.99,
      transition: { duration: motionTiming.control, ease: motionEase.exit },
    },
  },
  stagger: {
    initial: {},
    enter: {
      transition: { delayChildren: 0.02, staggerChildren: 0.045 },
    },
    exit: {
      transition: { staggerChildren: 0.025, staggerDirection: -1 },
    },
  },
  listItem: {
    initial: { opacity: 0, y: 10 },
    enter: {
      opacity: 1,
      y: 0,
      transition: { duration: motionTiming.surface, ease: motionEase.enter },
    },
    exit: {
      opacity: 0,
      y: -4,
      transition: { duration: motionTiming.micro, ease: motionEase.exit },
    },
  },
} as const;
