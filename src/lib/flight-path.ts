/** Keep the plane between two rings at either end of the spread. */
export function flightPosition(scroll: number, range: number, height: number) {
  const progress = range > 0 ? Math.max(0, Math.min(scroll / range, 1)) : 0;
  const start = Math.min(87, height / 2);
  const distance = Math.max(0, Math.floor((height - start - 28) / 76) * 76);
  return {
    along: start + distance * progress,
    across: 3 * Math.sin(progress * Math.PI * 4),
    heading: .085 * Math.cos(progress * Math.PI * 4),
  };
}
