import { expect, test } from "bun:test";
import { motionPaused, playback, toggleMotion } from "@/scripts/playback";

test("the desk, print and viewer see one pause state and detach independently", () => {
  const desk: boolean[] = [];
  const print: boolean[] = [];
  const viewer: boolean[] = [];
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const capture = (target: boolean[]) => () => target.push(motionPaused);
  const closeable = capture(viewer);
  playback.addEventListener("change", capture(desk), options);
  playback.addEventListener("change", capture(print), options);
  playback.addEventListener("change", closeable, options);

  try {
    expect(motionPaused).toBe(false);
    toggleMotion();
    playback.removeEventListener("change", closeable);
    toggleMotion();
    expect(viewer).toEqual([true]);
    expect(desk).toEqual([true, false]);
    expect(print).toEqual(desk);
  } finally {
    listeners.abort();
    if (motionPaused) toggleMotion();
  }
});
