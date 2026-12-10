/*
 * Hero background: a slowly turning double helix and fluorescent specks in the
 * gold and blue channels, drawn on the canvas behind the name.
 * The portrait itself is a still image in the page (index.html), in front of the name.
 * Build: npm run build  (bundles this file into assets/js/scene.js)
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, Group, SphereGeometry,
  CylinderGeometry, MeshBasicMaterial, InstancedMesh, Object3D, Vector3, Quaternion,
  Color, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, Fog,
} from "three";

const GOLD = new Color("#F0BC00");
const BLUE = new Color("#4FC3F7");

const root = document.querySelector("[data-hero]");
const canvas = document.getElementById("stage-back");
const readX = document.querySelector("[data-stage-x]");
const readY = document.querySelector("[data-stage-y]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* The stage readout shows the pointer position as microscope stage coordinates. */
if (root && (readX || readY)) {
  const fmt = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1).padStart(5, "0");
  window.addEventListener("pointermove", (e) => {
    const r = root.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    if (readX) readX.textContent = fmt(x * 120);
    if (readY) readY.textContent = fmt(y * 80);
  }, { passive: true });
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

if (root && canvas && webglAvailable()) start();

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.fog = new Fog(0x02050b, 9, 22);
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0, 11);

  /* ── Double helix ───────────────────────────────────────── */
  const helix = new Group();
  const pairs = 64, radius = 1.15, pitch = 0.32, turn = 0.36;
  const bead = new SphereGeometry(0.075, 14, 10);
  const strandA = new InstancedMesh(bead, new MeshBasicMaterial({ color: GOLD }), pairs);
  const strandB = new InstancedMesh(bead, new MeshBasicMaterial({ color: BLUE }), pairs);
  const rungs = new InstancedMesh(
    new CylinderGeometry(0.018, 0.018, 1, 6),
    new MeshBasicMaterial({ color: 0x8fa3c4, transparent: true, opacity: 0.45 }),
    pairs,
  );
  const o = new Object3D(), a = new Vector3(), b = new Vector3(), up = new Vector3(0, 1, 0), q = new Quaternion();
  for (let i = 0; i < pairs; i++) {
    const y = (i - pairs / 2) * pitch;
    const t = i * turn;
    a.set(Math.cos(t) * radius, y, Math.sin(t) * radius);
    b.set(Math.cos(t + Math.PI) * radius, y, Math.sin(t + Math.PI) * radius);
    o.position.copy(a); o.scale.setScalar(1); o.quaternion.identity(); o.updateMatrix(); strandA.setMatrixAt(i, o.matrix);
    o.position.copy(b); o.updateMatrix(); strandB.setMatrixAt(i, o.matrix);
    const dir = b.clone().sub(a);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.scale.set(1, dir.length() * 0.86, 1);
    q.setFromUnitVectors(up, dir.normalize());
    o.quaternion.copy(q);
    o.updateMatrix();
    rungs.setMatrixAt(i, o.matrix);
  }
  // Outer group holds the tilt; the inner group turns around the helix's own axis.
  const spin = new Group();
  spin.add(strandA, strandB, rungs);
  helix.add(spin);
  helix.rotation.z = -0.62;
  helix.position.set(0.4, 0.3, -4.2);
  scene.add(helix);

  /* ── Fluorescent specks ─────────────────────────────────── */
  const count = window.innerWidth < 700 ? 260 : 620;
  const pos = new Float32Array(count * 3), colors = new Float32Array(count * 3), seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 22;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 13;
    pos[i * 3 + 2] = -2 - Math.random() * 10;
    const c = Math.random() < 0.55 ? GOLD : Math.random() < 0.7 ? BLUE : new Color(0xdde8ff);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    seeds[i] = Math.random() * 100;
  }
  const specksGeo = new BufferGeometry();
  specksGeo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  specksGeo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  specksGeo.setAttribute("seed", new Float32BufferAttribute(seeds, 1));
  const specksMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, pr: { value: renderer.getPixelRatio() } },
    vertexShader: /* glsl */ `
      uniform float time; uniform float pr;
      attribute float seed; attribute vec3 color;
      varying vec3 vColor; varying float vTw;
      void main() {
        vec3 p = position;
        p.x += sin(time * 0.07 + seed) * 0.35;
        p.y += cos(time * 0.05 + seed * 1.3) * 0.35;
        vColor = color;
        vTw = 0.55 + 0.45 * sin(time * 0.8 + seed * 7.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.0 + mod(seed, 3.0)) * pr * (9.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float glow = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vColor * glow * vTw, glow * 0.85);
      }
    `,
  });
  scene.add(new Points(specksGeo, specksMat));

  /* ── Layout ─────────────────────────────────────────────── */
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    helix.scale.setScalar(h > w * 1.15 ? 0.72 : 1);   // smaller on phones and upright tablets
    if (reduceMotion) render();
  }
  window.addEventListener("resize", layout);
  layout();

  /* ── Loop: the helix turns slowly and a little faster while scrolling ── */
  const t0 = performance.now();
  let visible = true, scrollP = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduceMotion) loop(); }, { threshold: 0 }).observe(root);
  window.addEventListener("scroll", () => {
    scrollP = Math.min(1, Math.max(0, window.scrollY / root.clientHeight));
  }, { passive: true });

  function render() {
    const t = reduceMotion ? 0 : (performance.now() - t0) / 1000;
    spin.rotation.y = t * 0.35 + scrollP * 3.2;
    specksMat.uniforms.time.value = t;
    renderer.render(scene, camera);
  }

  let raf = 0;
  function loop() {
    cancelAnimationFrame(raf);
    if (!visible) return;
    render();
    raf = requestAnimationFrame(loop);
  }
  if (reduceMotion) render(); else loop();
}
