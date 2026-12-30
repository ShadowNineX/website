import { playback, toggleMotion, motionPaused } from "@/scripts/playback";
import {
  editionAtmosphere,
  editionParallaxTarget,
  editionZoom,
  shouldAnimateEdition,
  summerRippleFrame,
  summerRipplePosition,
} from "@/lib/edition-motion";

const wrap = (value: number) => value - Math.floor(value);

class EditionScene extends HTMLElement {
  #cleanup?: () => void;

  connectedCallback() {
    const canvas = this.querySelector("canvas");
    const toggle = this.closest("figure")?.querySelector<HTMLButtonElement>(".world-motion");
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !toggle) return;

    const root = document.documentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const particles = Array.from({ length: 68 }, (_, index) => {
      const seed = (offset: number) => wrap(Math.sin(index * 127.1 + offset * 311.7) * 43758.5453);
      return { x: seed(1), y: seed(2), depth: seed(3), phase: seed(4) * Math.PI * 2, color: index % 3 };
    });
    let theme = editionAtmosphere(root.dataset.theme);
    let visible = false;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let pointerX = 0;
    let pointerY = 0;
    let offsetX = 0;
    let offsetY = 0;
    let zoom = 1;
    let focusX = 0.5;
    let focusY = 0.5;

    const updateRippleFocus = () => {
      if (theme.effect !== "ripple") return;
      const { backgroundPositionX, backgroundPositionY } = getComputedStyle(this);
      const fraction = (value: string) => {
        const artworkPosition = value.split(",", 1)[0].trim();
        return artworkPosition.endsWith("%") ? parseFloat(artworkPosition) / 100 : 0.5;
      };
      focusX = fraction(backgroundPositionX);
      focusY = fraction(backgroundPositionY);
    };

    const draw = (t: number) => {
      context.clearRect(0, 0, width, height);
      const { effect, colors, speed, light } = theme;
      const time = t * speed;
      const rippleFrame = effect === "ripple"
        ? summerRippleFrame({ width, height, offsetX, offsetY, zoom, focusX, focusY })
        : null;
      if (light) {
        const [x, y, color] = light;
        const radius = Math.min(width, height) * 0.51;
        const glow = context.createRadialGradient(x * width, y * height, 0, x * width, y * height, radius);
        glow.addColorStop(0, color);
        glow.addColorStop(1, color + "00");
        context.globalAlpha = 0.07 + (1 + Math.sin(time * 2.4)) * 0.045;
        context.fillStyle = glow;
        context.fillRect(x * width - radius, y * height - radius, radius * 2, radius * 2);
      }
      const count = Math.min(particles.length, Math.max(24, Math.round(width / 12)));
      for (let index = 0; index < count; index++) {
        const { x, y, depth, phase, color } = particles[index];
        const pulse = (1 + Math.sin(time * (0.65 + depth) + phase)) / 2;
        const drift = time * (0.008 + depth ** 2 * 0.063);
        const sway = Math.sin(time * 0.65 + phase) * (0.01 + depth * 0.025);
        const size = 0.65 + depth * 2.4;
        const left = wrap(x + sway + drift * 0.29) * width + offsetX * depth * 2;
        const top = wrap(y + (effect === "ember" || effect === "dust" ? -drift : drift)) * height + offsetY * depth * 2;
        context.fillStyle = colors[color];
        context.globalAlpha = 0.18 + pulse * depth * 0.58;
        context.beginPath();

        if (rippleFrame) {
          const length = size * (2 + pulse * 5);
          const ripple = summerRipplePosition(index, wrap(x + sway), y, rippleFrame);
          context.roundRect(ripple.x - length / 2, ripple.y, length, 0.75 + depth, 1);
        } else if (effect === "rain") {
          const rainX = width * (0.46 + x * 0.53);
          const rainY = wrap(y + time * (0.16 + depth * 0.31)) * height;
          context.globalAlpha = 0.14 + depth * 0.35;
          context.ellipse(rainX, rainY, 2.4 + depth * 6.4, 0.4 + depth * 0.3, 1.73, 0, Math.PI * 2);
        } else if (effect === "spark") {
          const burst = index % 3;
          const age = Math.min(1, wrap(0.13 + burst / 3 + time * 0.24) * 2.1);
          const angle = phase + burst;
          const radius = (1 - (1 - age) ** 2) * (18 + depth * Math.min(width, height) * 0.28);
          const center = 0.23 + burst * 0.27;
          const sparkX = width * center + Math.cos(angle) * radius;
          const sparkY = height * (0.29 + (burst % 2) * 0.17) + Math.sin(angle) * radius + age ** 2 * height * 0.09;
          context.globalAlpha = (1 - age) * 0.84;
          context.ellipse(sparkX, sparkY, size * (1.7 - age), size * 0.35, angle, 0, Math.PI * 2);
        } else if (effect === "petal" || effect === "leaf") {
          context.ellipse(left, top, size * 1.8, size * (0.32 + pulse * 0.55), time + phase, 0, Math.PI * 2);
        } else if (effect === "gleam") {
          const glint = size * (0.65 + pulse * 1.7);
          context.roundRect(x * width - glint, y * height, glint * 2, 1, 0.5);
          context.roundRect(x * width, y * height - glint, 1, glint * 2, 0.5);
        } else {
          context.arc(left, top, effect === "snow" ? size : size * (0.38 + pulse * 0.5), 0, Math.PI * 2);
        }
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!last || now - last >= 1000 / 30) {
        elapsed += last ? Math.min((now - last) / 1000, 0.08) : 0;
        last = now;
        const target = editionParallaxTarget(pointerX, pointerY, this.getBoundingClientRect().top, height, innerHeight);
        offsetX += (target.x - offsetX) * 0.13;
        offsetY += (target.y - offsetY) * 0.13;
        zoom = editionZoom;
        this.style.setProperty("--plate-x", `${offsetX.toFixed(2)}px`);
        this.style.setProperty("--plate-y", `${offsetY.toFixed(2)}px`);
        this.style.setProperty("--plate-scale", String(zoom));
        draw(elapsed);
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      toggle.hidden = motion.matches;
      toggle.textContent = motionPaused ? "Play animation" : "Pause animation";
      if (motion.matches) {
        offsetX = 0;
        offsetY = 0;
        zoom = 1;
        this.style.removeProperty("--plate-x");
        this.style.removeProperty("--plate-y");
        this.style.removeProperty("--plate-scale");
        context.clearRect(0, 0, width, height);
      } else if (shouldAnimateEdition({
        visible, documentHidden: document.hidden, paused: motionPaused, reducedMotion: motion.matches, width, height,
      })) {
        frame = requestAnimationFrame(tick);
      }
    };
    const changeTheme = () => {
      theme = editionAtmosphere(root.dataset.theme);
      updateRippleFocus();
      if (!motion.matches && visible && width && height) draw(elapsed);
      sync();
    };
    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const scale = Math.min(devicePixelRatio || 1, 3);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      updateRippleFocus();
      if (!motion.matches && visible && width && height) draw(elapsed);
      sync();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const themes = new MutationObserver(changeTheme);
    const trackPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = this.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      pointerY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    };
    const resetPointer = () => {
      pointerX = 0;
      pointerY = 0;
    };
    playback.addEventListener("change", sync);
    resize.observe(canvas);
    intersection.observe(canvas);
    themes.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    toggle.addEventListener("click", toggleMotion);
    this.addEventListener("pointermove", trackPointer);
    this.addEventListener("pointerleave", resetPointer);
    changeTheme();

    this.#cleanup = () => {
      cancelAnimationFrame(frame);
      playback.removeEventListener("change", sync);
      resize.disconnect();
      intersection.disconnect();
      themes.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      toggle.removeEventListener("click", toggleMotion);
      this.removeEventListener("pointermove", trackPointer);
      this.removeEventListener("pointerleave", resetPointer);
    };
  }

  disconnectedCallback() {
    this.#cleanup?.();
  }
}

if (!customElements.get("edition-scene")) customElements.define("edition-scene", EditionScene);
