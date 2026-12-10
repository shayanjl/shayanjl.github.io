/*
 * Hero scene: the avatar under the microscope.
 * - The avatar is a photo on a finely divided plane, pushed into a head-and-shoulders
 *   relief so it turns with real perspective when the visitor moves the pointer.
 * - A gold key light follows the pointer across the face, like stage illumination.
 * - A double helix and fluorescent specks float behind, in the gold and blue channels.
 * Two canvases: the helix and specks draw on the back one, the avatar on the front one,
 * so the name (plain HTML between them) sits behind the avatar and in front of the helix.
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
const backCanvas = document.getElementById("stage-back");
const canvas = document.getElementById("stage-front");
const readX = document.querySelector("[data-stage-x]");
const readY = document.querySelector("[data-stage-y]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

if (root && canvas && backCanvas && webglAvailable()) start();

function start() {
  const makeRenderer = (el) => {
    const r = new WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = SRGBColorSpace;
    return r;
  };
  const renderer = makeRenderer(canvas);        // front: the avatar
  const backRenderer = makeRenderer(backCanvas); // back: helix and specks

  const scene = new Scene();
  const backScene = new Scene();
  backScene.fog = new Fog(0x02050b, 9, 22);
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0, 11);

  /* ── Avatar ─────────────────────────────────────────────── */
  // Three layers made from the portrait: the face (frames painted out), the glasses
  // frames on their own, and a depth map of the head and shoulders.
  const loader = new TextureLoader();
  let pending = 3, aspect = 0.65;
  const done = () => { if (--pending === 0) { layout(); root.classList.add("is-ready"); } };
  const load = (url, color) => {
    const t = loader.load(url, (tx) => { if (color) aspect = tx.image.width / tx.image.height; done(); }, undefined, () => done());
    if (color) { t.colorSpace = SRGBColorSpace; t.anisotropy = 4; }
    return t;
  };
  const faceTex = load(root.dataset.avatarBase, true);
  const glassesTex = load(root.dataset.avatarGlasses, true);
  const depthTex = load(root.dataset.avatarDepth, false);

  const shared = {
    depthMap: { value: depthTex },
    relief: { value: 0.85 },
    light: { value: new Vector3(0.4, 0.3, 1).normalize() },
    gold: { value: GOLD },
    blue: { value: BLUE },
    fade: { value: 1 },
    baseFade: { value: 0.06 },
  };
  const depthGLSL = /* glsl */ `
    uniform sampler2D depthMap;
    uniform float relief;
    float D(vec2 uv) { return texture2D(depthMap, uv).r; }
    const float EYE_V = 0.615;   // height of the eyes in the texture
  `;

  const faceMat = new ShaderMaterial({
    transparent: true,
    uniforms: { ...shared, map: { value: faceTex }, glassesMap: { value: glassesTex } },
    vertexShader: depthGLSL + /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        vUv = uv;
        float e = 0.004;
        float d = D(uv);
        float dx = D(uv + vec2(e, 0.0)) - D(uv - vec2(e, 0.0));
        float dy = D(uv + vec2(0.0, e)) - D(uv - vec2(0.0, e));
        vN = normalize(normalMatrix * normalize(vec3(-dx * 14.0, -dy * 14.0, 1.0)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, 0.0, d * relief), 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform sampler2D glassesMap;
      uniform vec3 light, gold, blue;
      uniform float fade, baseFade;
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        vec4 c = texture2D(map, vUv);
        float a = c.a * smoothstep(0.0, baseFade, vUv.y);
        vec3 n = normalize(vN);
        float key = max(dot(n, normalize(light)), 0.0);
        float rim = pow(1.0 - max(n.z, 0.0), 2.2);
        vec3 col = pow(c.rgb, vec3(0.88)) * (1.06 + 0.26 * key);   // lift the shadows, never darken
        col += gold * 0.1 * pow(key, 10.0) * a;
        col += blue * 0.45 * rim * a;                                // rim light outlines hair and suit
        // The frames cast a soft shadow on the face, offset away from the light.
        vec2 sh = -normalize(light).xy * 0.012;
        float shadow = texture2D(glassesMap, vUv + sh).a * 0.6
                     + texture2D(glassesMap, vUv + sh * 1.8).a * 0.4;
        col *= 1.0 - 0.38 * shadow;
        gl_FragColor = vec4(col, a * fade);
      }
    `,
  });

  const glassesMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...shared, map: { value: glassesTex }, lift: { value: 0.07 } },
    vertexShader: depthGLSL + /* glsl */ `
      uniform float lift;
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        vUv = uv;
        // The frame front is a gently curved plane resting on the nose; toward the
        // ears the arms fall back onto the head.
        float bridge = D(vec2(0.5, EYE_V));
        float dxc = uv.x - 0.5;
        float front = bridge * 0.97 - 2.4 * dxc * dxc;
        float d = max(D(uv) + 0.02, front) + lift;
        vN = normalize(normalMatrix * normalize(vec3(dxc * 4.8, 0.0, 1.0)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, 0.0, d * relief), 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec3 light;
      uniform float fade;
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        vec4 c = texture2D(map, vUv);
        vec3 n = normalize(vN);
        vec3 l = normalize(light);
        float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 90.0);
        vec3 col = c.rgb + vec3(1.0, 0.96, 0.85) * spec * 0.45;  // small glint on the frames
        gl_FragColor = vec4(col, c.a * fade);
      }
    `,
  });

  const fine = window.innerWidth >= 700;
  const avatar = new Mesh(new PlaneGeometry(1, 1, fine ? 200 : 120, fine ? 300 : 180), faceMat);
  const glasses = new Mesh(new PlaneGeometry(1, 1, fine ? 160 : 100, fine ? 240 : 150), glassesMat);
  avatar.renderOrder = 1;
  glasses.renderOrder = 2;
  avatar.add(glasses);
  scene.add(avatar);
  const avatarMat = { uniforms: shared };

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
  backScene.add(helix);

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
    uniforms: { time: { value: 0 }, pr: { value: backRenderer.getPixelRatio() } },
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
  backScene.add(new Points(specksGeo, specksMat));

  /* ── Layout ─────────────────────────────────────────────── */
  let viewH = 1, viewW = 1, baseY = 0;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    backRenderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    viewW = viewH * camera.aspect;
    // The bust rises from the bottom edge and fills most of the height.
    const narrow = h > w * 1.15;   // phones and upright tablets use the stacked layout
    let height = viewH * (narrow ? 0.6 : 0.8);
    let width = height * aspect;
    if (width > viewW * 0.94) { width = viewW * 0.94; height = width / aspect; }
    avatar.scale.set(width, height, 1);
    baseY = -viewH / 2 + height / 2 - height * 0.08; // hide the bust's rounded base
    avatar.position.set(0, baseY, 0);
    avatarMat.uniforms.relief.value = height * 0.2;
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

    avatar.rotation.y = current.x * 0.38;
    avatar.rotation.x = -current.y * 0.16;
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
    backRenderer.render(backScene, camera);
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
