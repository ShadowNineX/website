import {
  AmbientLight, CircleGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial,
  MeshPhongMaterial, OrthographicCamera, PointLight, Scene, TorusGeometry, WebGLRenderer,
} from "three";
import { makeBiplane } from "@/scripts/biplane";
import { motionPaused, playback } from "@/scripts/playback";

/** The camera looks straight down at the fold. Sizes are in CSS pixels. */
export function bindJournal(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-28, 28, 0, -1, 1, 180);
  camera.position.z = 100;
  const brass = new MeshPhongMaterial({ color: 0xc38743, specular: 0xffe6a5, shininess: 28 });
  const arch = new TorusGeometry(18, 3.25, 16, 40, Math.PI);
  const hole = new CircleGeometry(6.6, 32);
  const inner = new MeshBasicMaterial({ color: 0x412818 });
  const rim = new MeshBasicMaterial({ color: 0xb38958 });
  const shadow = new MeshBasicMaterial({ color: 0x412006, transparent: true, opacity: .21 });
  const loop = new Group();
  for (const x of [-18, 18]) {
    const eye = new Mesh(hole, rim);
    eye.position.set(x, 0, -3);
    const center = new Mesh(hole, inner);
    center.scale.setScalar(.81);
    center.position.set(x, -.5, -2.9);
    loop.add(eye, center);
  }
  const wire = new Mesh(arch, brass);
  wire.rotation.x = 1.28;
  const shade = new Mesh(hole, shadow);
  shade.scale.set(3.2, .86, 1);
  shade.position.set(1, -.6, -2.8);
  loop.add(shade, wire);

  const rings = new Group();
  const lamp = new PointLight(0xffe7b5, 72000, 640, 2);
  const rimLight = new DirectionalLight(0xffeaca, 2.45);
  rimLight.position.set(-2, 5, 2);
  const biplane = makeBiplane();
  scene.add(biplane.model, rings, lamp, rimLight, new AmbientLight(0xffe1c0, .76));
  let frame = 0;
  let x = window.innerWidth * .4;
  let y = window.innerHeight * .3;
  let lastScroll = window.scrollY;
  let bank = 0;
  let lastDraw = 0;
  const draw = (now: number) => {
    frame = 0;
    const rect = canvas.getBoundingClientRect();
    lamp.position.set((x - rect.left) * .32, rect.top - y, 128);
    // Ease back to level flight after a scroll, then stop requesting frames.
    const delta = window.scrollY - lastScroll;
    const dt = Math.min(65, Math.max(1, now - lastDraw));
    bank = Math.max(-.64, Math.min(.64, bank * Math.exp(-dt / 145) + delta * .009));
    lastDraw = now;
    lastScroll = window.scrollY;
    biplane.fly(lastScroll, document.documentElement.scrollHeight - window.innerHeight, rect.height, bank);
    renderer.render(scene, camera);
    if (Math.abs(bank) > .005) schedule();
  };
  const schedule = () => {
    if (!motionPaused && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  };
  const measure = () => {
    const height = canvas.clientHeight;
    if (!height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, context.getParameter(context.MAX_TEXTURE_SIZE) / height));
    renderer.setSize(56, height, false);
    camera.bottom = -height;
    camera.updateProjectionMatrix();
    rings.clear();
    for (let offset = 49; offset < height - 12; offset += 76) {
      const ring = loop.clone();
      ring.position.y = -offset;
      rings.add(ring);
    }
    cancelAnimationFrame(frame);
    draw(performance.now());
    canvas.dataset.lit = "";
  };
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  const observer = new ResizeObserver(measure);
  observer.observe(canvas);
  window.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    x = e.clientX;
    y = e.clientY;
    schedule();
  }, options);
  window.addEventListener("scroll", schedule, options);
  playback.addEventListener("change", () => {
    if (motionPaused) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      lastScroll = window.scrollY;
      schedule();
    }
  }, options);
  canvas.addEventListener("webglcontextlost", () => { delete canvas.dataset.lit; }, options);
  canvas.addEventListener("webglcontextrestored", measure, options);
  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (const item of [arch, hole, brass, inner, rim, shadow]) item.dispose();
    biplane.dispose();
    renderer.dispose();
    delete canvas.dataset.lit;
  };
}
