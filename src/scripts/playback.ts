/** One pause state for the open print, the paper copy and desk effects. */
export const playback = new EventTarget();
export let motionPaused = false;

export function toggleMotion() {
  motionPaused = !motionPaused;
  playback.dispatchEvent(new Event("change"));
}
