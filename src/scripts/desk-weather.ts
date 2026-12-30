import { loadBasic } from "@tsparticles/basic";
import { tsParticles, type IShapeDrawData, type ISourceOptions } from "@tsparticles/engine";
import { editionAtmosphere } from "@/lib/edition-motion";
import { motionPaused, playback } from "@/scripts/playback";

const ready = loadBasic(tsParticles).then(() => {
  // Ink shapes share the print's palette and motion, but stay outside the book.
  tsParticles.pluginManager.addShape(["workshop"], async () => ({
    draw({ context, particle, radius, position }: IShapeDrawData) {
      const { effect } = editionAtmosphere(document.documentElement.dataset.theme);
      const phase = particle.id + position.y * .009;
      if (effect === "rain") {
        context.ellipse(0, 0, radius * 6, radius * .42, 1.8, 0, Math.PI * 2);
      } else if (effect === "leaf" || effect === "petal") {
        context.ellipse(0, 0, radius * 1.65, radius * (.5 + .32 * Math.sin(phase)), phase, 0, Math.PI * 2);
      } else if (effect === "gleam" || effect === "spark" || effect === "ripple") {
        const r = radius * (1.4 + .45 * Math.sin(phase));
        context.moveTo(0, -r);
        for (const [x, y] of [[r, 0], [0, r], [-r, 0], [0, -r]]) context.quadraticCurveTo(0, 0, x, y);
      } else {
        context.arc(0, 0, radius, 0, Math.PI * 2);
      }
    },
  }));
});

function weatherOptions(): ISourceOptions {
  const { effect, colors, speed } = editionAtmosphere(document.documentElement.dataset.theme);
  const rising = ["dust", "ember", "spark", "gleam", "ripple"].includes(effect);
  const large = effect === "leaf" || effect === "petal";
  return {
    fullScreen: false,
    resize: { enable: true, delay: 0 },
    autoPlay: !motionPaused,
    fpsLimit: 24,
    pauseOnBlur: false,
    detectRetina: true,
    particles: {
      number: { value: large ? 12 : 28, density: { enable: true, width: 220, height: 900 } },
      paint: { color: { value: colors } },
      opacity: { value: { min: .22, max: .72 } },
      shape: { type: "workshop" },
      size: { value: { min: large ? 1.5 : .6, max: large ? 4.5 : 2.25 } },
      move: {
        enable: true, direction: effect === "rain" ? 104 : rising ? "top" : "bottom",
        angle: effect === "rain" ? 0 : 24,
        speed: { min: speed * .42, max: speed * (effect === "rain" ? 3.5 : 1.45) },
        outModes: { default: "out" },
      },
    },
  };
}

export async function lightMargins(margins: HTMLElement[], signal: AbortSignal) {
  await ready;
  if (signal.aborted) return;
  await Promise.all(margins.map(async element => {
    const container = await tsParticles.load({ element, options: weatherOptions() });
    if (!container) return;
    if (signal.aborted) return container.destroy();
    const sync = () => {
      if (motionPaused || document.hidden) container.pause();
      else container.play();
    };
    let theme = document.documentElement.dataset.theme;
    const observer = new MutationObserver(() => {
      if (theme === document.documentElement.dataset.theme) return;
      theme = document.documentElement.dataset.theme;
      void container.reset(weatherOptions()).then(() => { if (!signal.aborted) sync(); });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    playback.addEventListener("change", sync, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    signal.addEventListener("abort", () => {
      observer.disconnect();
      container.destroy();
    }, { once: true });
    sync();
  }));
}
