/** requestAnimationFrame that can be stopped in one go when a component unmounts. */
export function createFrames() {
  const ids = new Set<number>();
  return {
    next(fn: (t: number) => void) {
      const id = requestAnimationFrame((t) => {
        ids.delete(id);
        fn(t);
      });
      ids.add(id);
    },
    stop() {
      ids.forEach((id) => cancelAnimationFrame(id));
      ids.clear();
    },
  };
}

export const prefersStill = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
