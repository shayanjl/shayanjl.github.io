/*
 * Hero scene: the avatar under the microscope.
 * - The avatar is a photo on a finely divided plane, pushed into a head-and-shoulders
 *   relief so it turns with real perspective when the visitor moves the pointer.
 * - A gold key light follows the pointer across the face, like stage illumination.
 * - A double helix and fluorescent specks float behind, in the gold and blue channels.
 * Build: npm run build  (bundles this file into assets/js/scene.js)
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh,
  TextureLoader, SRGBColorSpace, Group, SphereGeometry, CylinderGeometry,
  MeshBasicMaterial, InstancedMesh, Object3D, Vector3, Quaternion, Color,
  BufferGeometry, Float32BufferAttribute, Points, AdditiveBlending, Fog, Vector2,
} from "three";

const GOLD = new Color("#F0BC00");
const BLUE = new Color("#4FC3F7");

const root = document.querySelector("[data-hero]");
const canvas = document.getElementById("stage");
const readX = document.querySelector("[data-stage-x]");
const readY = document.querySelector("[data-stage-y]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* ── Avatar ─────────────────────────────────────────────── */
  const avatarSrc = root.dataset.avatar;
  const tex = new TextureLoader().load(avatarSrc, (t) => {
    aspect = t.image.width / t.image.height;
    layout();
    root.classList.add("is-ready");
  });
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  let aspect = 0.65;

  const avatarMat = new ShaderMaterial({
    transparent: true,
    uniforms: {
      map: { value: tex },
      relief: { value: 0.85 },
      light: { value: new Vector3(0.4, 0.3, 1).normalize() },
      gold: { value: GOLD },
      blue: { value: BLUE },
      fade: { value: 1 },
      baseFade: { value: 0.06 },
    },
    vertexShader: /* glsl */ `
      uniform float relief;
      varying vec2 vUv;
      varying vec3 vN;
      // Head-and-shoulders relief in image coordinates (y down).
      float dome(vec2 p, vec2 c, vec2 r) {
        vec2 q = (p - c) / r;
        return sqrt(max(0.0, 1.0 - dot(q, q)));
      }
      float depthAt(vec2 uv) {
        vec2 p = vec2(uv.x, 1.0 - uv.y);
        float head = dome(p, vec2(0.5, 0.40), vec2(0.34, 0.31));
        float shoulders = 0.62 * dome(p, vec2(0.5, 1.0), vec2(0.47, 0.40));
        float nose = 0.16 * exp(-dot((p - vec2(0.5, 0.47)) / 0.06, (p - vec2(0.5, 0.47)) / 0.06));
        return max(head, shoulders) + nose;
      }
      void main() {
        vUv = uv;
        float e = 0.004;
        float d = depthAt(uv);
        float dx = depthAt(uv + vec2(e, 0.0)) - depthAt(uv - vec2(e, 0.0));
        float dy = depthAt(uv + vec2(0.0, e)) - depthAt(uv - vec2(0.0, e));
        vN = normalize(normalMatrix * normalize(vec3(-dx * 18.0, -dy * 18.0, 1.0)));
        vec3 pos = position + vec3(0.0, 0.0, d * relief);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec3 light;
      uniform vec3 gold;
      uniform vec3 blue;
      uniform float fade;
      uniform float baseFade;
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        vec4 c = texture2D(map, vUv);
        // The avatar image carries its own cut-out alpha (background removed).
        float a = c.a * smoothstep(0.0, baseFade, vUv.y); // soften the bottom edge
        vec3 n = normalize(vN);
        float key = max(dot(n, normalize(light)), 0.0);
        float rim = pow(1.0 - max(n.z, 0.0), 2.2);
        vec3 col = pow(c.rgb, vec3(0.88)) * (1.1 + 0.2 * key);   // lift the shadows, never darken
        col += gold * 0.1 * pow(key, 10.0) * a;              // gold highlight that follows the pointer
        col += blue * 0.45 * rim * a;                    // rim light outlines hair and suit                    // cool rim, like a second channel
        gl_FragColor = vec4(col, a * fade);
      }
    `,
  });
  const avatar = new Mesh(new PlaneGeometry(1, 1, 180, 260), avatarMat);
  scene.add(avatar);

  /* ── Double helix ───────────────────────────────────────── */
  const helix = new Group();
  const pairs = 64, radius = 1.15, pitch = 0.32, turn = 0.36;
  const bead = new SphereGeometry(0.075, 14, 10);
  const strandA = new InstancedMesh(bead, new MeshBasicMaterial({ color: GOLD }), pairs);
  const strandB = new InstancedMesh(bead, new MeshBasicMaterial({ color: BLUE }), pairs);
  const rungGeo = new CylinderGeometry(0.018, 0.018, 1, 6);
  const rungs = new InstancedMesh(rungGeo, new MeshBasicMaterial({ color: 0x8fa3c4, transparent: true, opacity: 0.45 }), pairs);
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
  // Outer group holds the tilt; the inner group spins around the helix's own axis,
  // so it never swings in front of the avatar.
  const spin = new Group();
  spin.add(strandA, strandB, rungs);
  helix.add(spin);
  helix.rotation.z = -0.62;
  helix.position.set(0.4, 0.3, -4.2);
  scene.add(helix);

  /* ── Fluorescent specks ─────────────────────────────────── */
  const small = window.innerWidth < 700;
  const count = small ? 260 : 620;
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
  let viewH = 1, viewW = 1, baseY = 0;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    viewW = viewH * camera.aspect;
    // The bust rises from the bottom edge and fills most of the height.
    const narrow = w < 760 && h > w;
    let height = viewH * (narrow ? 0.6 : 0.8);
    let width = height * aspect;
    if (width > viewW * 0.94) { width = viewW * 0.94; height = width / aspect; }
    avatar.scale.set(width, height, 1);
    baseY = -viewH / 2 + height / 2 - height * 0.08; // hide the bust's rounded base
    avatar.position.set(0, baseY, 0);
    avatarMat.uniforms.relief.value = height * 0.12;
    avatarMat.uniforms.baseFade.value = narrow ? 0.2 : 0.06;
    helix.scale.setScalar(narrow ? 0.72 : 1);
    if (reduceMotion) render();
  }
  window.addEventListener("resize", layout);
  layout();

  /* ── Pointer = microscope stage ─────────────────────────── */
  const target = new Vector2(), current = new Vector2();
  function onPointer(e) {
    const r = canvas.getBoundingClientRect();
    target.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    if (readX) readX.textContent = fmt(target.x * 120);
    if (readY) readY.textContent = fmt(target.y * 80);
    if (reduceMotion) { current.copy(target); render(); }
  }
  const fmt = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1).padStart(5, "0");
  window.addEventListener("pointermove", onPointer, { passive: true });

  /* ── Loop ───────────────────────────────────────────────── */
  const t0 = performance.now();
  let visible = true, scrollP = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduceMotion) loop(); }, { threshold: 0 }).observe(root);
  window.addEventListener("scroll", () => {
    scrollP = Math.min(1, Math.max(0, window.scrollY / root.clientHeight));
    if (reduceMotion) render();
  }, { passive: true });

  function render() {
    const t = reduceMotion ? 0 : (performance.now() - t0) / 1000;
    const ease = reduceMotion ? 1 : 0.06;
    current.lerp(target, ease);

    avatar.rotation.y = current.x * 0.32;
    avatar.rotation.x = -current.y * 0.14;
    avatar.position.z = -scrollP * 1.5;
    avatar.position.y = baseY - scrollP * 0.4;
    avatarMat.uniforms.fade.value = 1 - scrollP * 0.85;
    avatarMat.uniforms.light.value.set(current.x * 1.2, current.y * 1.0 + 0.25, 0.9).normalize();

    spin.rotation.y = t * 0.35 + scrollP * 3.2;
    helix.position.x = 0.4 + current.x * -0.35;
    helix.position.y = 0.3 + current.y * -0.2 + scrollP * 1.2;

    specksMat.uniforms.time.value = t;
    camera.position.x = current.x * 0.35;
    camera.position.y = current.y * 0.2 - scrollP * 0.8;
    camera.lookAt(0, -scrollP * 0.8, 0);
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
