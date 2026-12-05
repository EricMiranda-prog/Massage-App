import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MUSCLE_BY_ID, REGIONS, REGION_BY_ID, musclesOf, type View } from '../data/anatomy';

/**
 * Cena 3D do corpo (three.js), mantida viva entre telas.
 * O modelo vem de public/models/corpo.glb (Z-Anatomy / BodyParts3D, CC BY-SA):
 * nós "m:<id>:<lado>:<nome>" são os músculos do app; "ctx" é o resto da musculatura.
 */

export interface Projected {
  x: number;
  y: number;
  /** 0 = escondido atrás do corpo, 1 = de frente para a câmera */
  facing: number;
}

export interface SceneEvents {
  onFacing?: (v: View) => void;
  onPickRegion?: (id: string) => void;
  onToggle?: (id: string) => void;
  onFrame?: () => void;
}

type Part = {
  mesh: THREE.Mesh;
  id: string | null;
  mat: THREE.MeshStandardMaterial;
  rim: { value: THREE.Color };
  color: THREE.Color;
  opacity: number;
  heat: number;
};

const C = {
  cold: new THREE.Color('#6d7fa3'),
  context: new THREE.Color('#5a6a90'),
  ice: new THREE.Color('#b4c8ea'),
  xray: new THREE.Color('#7f9bd6'),
  amber: new THREE.Color('#ffb03a'),
  hot: new THREE.Color('#ff5a36'),
  rimCold: new THREE.Color('#3d6fd6'),
  rimHot: new THREE.Color('#ff7a3d'),
};

const FOV = 30;
const OVERVIEW_TARGET = new THREE.Vector3(0, 86, 0);
const BODY_H = 172;

/** Direção de onde a câmera olha cada região (o lado direito do modelo fica em x negativo). */
const REGION_DIR: Record<string, [number, number, number]> = {
  'frente-cabeca': [-0.45, 0.08, 1],
  'frente-peito': [-0.15, 0.1, 1],
  'frente-braco': [-0.55, 0.05, 1],
  'frente-abdomen': [0, 0.05, 1],
  'frente-coxa': [-0.25, 0.05, 1],
  'frente-perna': [-0.3, 0.1, 1],
  'costas-nuca': [-0.25, 0.3, -1],
  'costas-alta': [0, 0.12, -1],
  'costas-braco': [-0.55, 0.05, -1],
  'costas-lombar': [0, 0.1, -1],
  'costas-gluteo': [-0.15, 0.05, -1],
  'costas-coxa': [-0.1, 0, -1],
  'costas-panturrilha': [-0.15, -0.05, -1],
};
/** Regiões de membro: enquadra só o lado direito (as técnicas valem para os dois). */
const ONE_SIDE = new Set(['frente-braco', 'costas-braco', 'frente-perna', 'costas-panturrilha', 'frente-coxa', 'costas-coxa']);

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function heatColor(h: number, base: THREE.Color, out: THREE.Color) {
  if (h <= 0.5) return out.copy(base).lerp(C.amber, h * 2);
  return out.copy(C.amber).lerp(C.hot, (h - 0.5) * 2);
}

function addRim(mat: THREE.MeshStandardMaterial, rim: { value: THREE.Color }) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = rim;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 uRim;\nvoid main() {')
      .replace(
        '#include <opaque_fragment>',
        `float fres = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.2);
        outgoingLight += uRim * fres;
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => 'rim';
}

export class BodyScene {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 1, 2000);
  private controls: OrbitControls;
  private parts: Part[] = [];
  private byId = new Map<string, Part[]>();
  private regionBox = new Map<string, THREE.Box3>();
  private muscleAnchor = new Map<string, THREE.Vector3>();
  private regionAnchor = new Map<string, THREE.Vector3>();
  private key = new THREE.DirectionalLight('#fff4ea', 2.2);
  private fill = new THREE.DirectionalLight('#8fb0ff', 0.6);
  private rimA = new THREE.DirectionalLight('#58b8ff', 2.4);
  private rimB = new THREE.DirectionalLight('#8f7dff', 1.6);
  private raf = 0;
  private last = 0;
  private time = 0;
  private host: HTMLElement | null = null;
  private resizeObs: ResizeObserver;
  private flight: { p0: THREE.Vector3; p1: THREE.Vector3; t0: THREE.Vector3; t1: THREE.Vector3; start: number; dur: number } | null = null;
  private facing: View = 'frente';
  private region: string | null = null;
  private selected = new Set<string>();
  private hover: string | null = null;
  private inset = { right: 0, bottom: 0 };
  private insetNow = { right: 0, bottom: 0 };
  private intro = 0;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private pointer: { x: number; y: number; t: number } | null = null;
  private ray = new THREE.Raycaster();
  private tmp = new THREE.Vector3();
  private tmpColor = new THREE.Color();
  events: SceneEvents = {};
  ready = false;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'body3d__canvas';

    this.scene.add(new THREE.HemisphereLight('#a9bcff', '#1b1630', 0.9));
    for (const l of [this.key, this.fill, this.rimA, this.rimB]) this.scene.add(l, l.target);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.75;
    this.controls.minDistance = 28;
    this.controls.maxDistance = 460;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI - 0.3;
    this.controls.target.copy(OVERVIEW_TARGET);
    this.camera.position.set(-140, 120, 300);

    this.canvas.addEventListener('pointerdown', this.onDown);
    this.canvas.addEventListener('pointerup', this.onUp);
    this.canvas.addEventListener('pointermove', this.onMove);
    this.canvas.addEventListener('pointerleave', () => this.setHover(null));
    this.resizeObs = new ResizeObserver(() => this.resize());
  }

  async load(url: string, onProgress: (p: number) => void) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url, (e) => {
      if (e.total) onProgress(e.loaded / e.total);
    });
    gltf.scene.updateMatrixWorld(true);
    // O GLTFLoader limpa ":" dos nomes; o nome original do nó vem do JSON.
    const nodes = (gltf.parser.json as { nodes: { name?: string }[] }).nodes;
    const rawName = (o: THREE.Object3D) => {
      for (let x: THREE.Object3D | null = o; x; x = x.parent) {
        const idx = gltf.parser.associations.get(x)?.nodes;
        if (idx !== undefined) return nodes[idx].name ?? '';
      }
      return '';
    };
    gltf.scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const mesh = o as THREE.Mesh;
      mesh.name = rawName(mesh);
      const [kind, id] = mesh.name.split(':');
      const isTarget = kind === 'm' && !!MUSCLE_BY_ID[id];
      const rim = { value: C.rimCold.clone() };
      const mat = new THREE.MeshStandardMaterial({
        color: isTarget ? C.cold : C.context,
        roughness: 0.5,
        metalness: 0.05,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      addRim(mat, rim);
      mesh.material = mat;
      if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
      const part: Part = { mesh, id: isTarget ? id : null, mat, rim, color: mat.color.clone(), opacity: 0, heat: 0 };
      this.parts.push(part);
      if (part.id) {
        const list = this.byId.get(part.id) ?? [];
        list.push(part);
        this.byId.set(part.id, list);
      }
    });
    this.scene.add(gltf.scene);
    this.measure();
    this.ready = true;
    this.intro = this.reduced ? 1 : 0;
    this.flyHome(this.facing, this.reduced ? 0 : 1800);
  }

  /** Caixas e pontos de rótulo de cada região e músculo, medidos no próprio modelo. */
  private measure() {
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    for (const [id, list] of this.byId) {
      const m = MUSCLE_BY_ID[id];
      const right = list.filter((p) => !p.mesh.name.split(':')[2]?.startsWith('l'));
      // Centro de massa dos vértices (mais fiel que o centro da caixa), puxado para a superfície visível.
      const sum = new THREE.Vector3();
      const v = new THREE.Vector3();
      let n = 0;
      box.makeEmpty();
      for (const p of right.length ? right : list) {
        box.expandByObject(p.mesh);
        const pos = p.mesh.geometry.attributes.position;
        const step = Math.max(1, Math.floor(pos.count / 400));
        for (let i = 0; i < pos.count; i += step, n++) sum.add(v.fromBufferAttribute(pos, i).applyMatrix4(p.mesh.matrixWorld));
      }
      center.copy(sum.divideScalar(Math.max(1, n)));
      const front = m.view === 'frente';
      this.muscleAnchor.set(id, new THREE.Vector3(center.x, center.y, front ? box.max.z : box.min.z));
    }
    for (const r of REGIONS) {
      const b = new THREE.Box3();
      for (const m of musclesOf(r.id)) {
        for (const p of this.byId.get(m.id) ?? []) {
          if (ONE_SIDE.has(r.id) && p.mesh.name.split(':')[2] === 'l') continue;
          b.expandByObject(p.mesh);
        }
      }
      this.regionBox.set(r.id, b);
      b.getCenter(center);
      this.regionAnchor.set(r.id, new THREE.Vector3(center.x, center.y, r.view === 'frente' ? b.max.z : b.min.z));
    }
  }

  attach(host: HTMLElement) {
    this.host = host;
    host.appendChild(this.canvas);
    this.resizeObs.observe(host);
    this.resize();
    this.last = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.loop);
  }

  detach() {
    cancelAnimationFrame(this.raf);
    if (this.host) this.resizeObs.unobserve(this.host);
    this.canvas.remove();
    this.host = null;
  }

  private resize() {
    if (!this.host) return;
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.applyInset();
  }

  /** Área coberta por painéis (px): o corpo é centrado no que sobra. */
  setInset(right: number, bottom: number) {
    this.inset = { right, bottom };
  }

  private applyInset() {
    const w = this.renderer.domElement.clientWidth || 1;
    const h = this.renderer.domElement.clientHeight || 1;
    this.camera.setViewOffset(w, h, this.insetNow.right / 2, this.insetNow.bottom / 2, w, h);
    this.camera.updateProjectionMatrix();
  }

  setSelected(ids: Iterable<string>) {
    this.selected = new Set(ids);
  }

  setRegion(id: string | null, instant = false) {
    if (id === this.region) return;
    this.region = id;
    if (!this.ready) return;
    if (id) this.flyToRegion(id, instant ? 0 : 1100);
    else this.flyHome(this.facing, instant ? 0 : 1000);
  }

  showSide(v: View) {
    this.facing = v;
    this.events.onFacing?.(v);
    if (this.ready) this.flyHome(v, 1000);
  }

  /** Distância para caber uma altura/largura no espaço visível. */
  private fitDistance(height: number, width: number) {
    const w = this.canvas.clientWidth - this.inset.right || 1;
    const h = this.canvas.clientHeight - this.inset.bottom || 1;
    const aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const k = this.canvas.clientHeight / h;
    return Math.max(height / 2 / tan, width / 2 / tan / aspect) * k;
  }

  private flyHome(v: View, dur: number) {
    const d = this.fitDistance(BODY_H * 1.08, 80);
    const dir = new THREE.Vector3(0, 0.08, v === 'frente' ? 1 : -1).normalize();
    this.fly(OVERVIEW_TARGET.clone().add(dir.multiplyScalar(d)), OVERVIEW_TARGET.clone(), dur);
  }

  private flyToRegion(id: string, dur: number) {
    const box = this.regionBox.get(id);
    if (!box || box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    const dir = new THREE.Vector3(...(REGION_DIR[id] ?? [0, 0, 1])).normalize();
    const d = Math.max(42, this.fitDistance(s.y * 1.25, Math.max(s.x, s.z) * 1.08) + s.z / 2);
    this.facing = REGION_BY_ID[id].view;
    this.fly(c.clone().add(dir.multiplyScalar(d)), c, dur);
  }

  private fly(pos: THREE.Vector3, target: THREE.Vector3, dur: number) {
    const time = this.reduced ? Math.min(dur, 1) : dur;
    if (time <= 0) {
      this.camera.position.copy(pos);
      this.controls.target.copy(target);
      this.flight = null;
      return;
    }
    // Interpola em coordenadas esféricas em torno do alvo para a câmera contornar o corpo, não atravessá-lo.
    this.flight = {
      p0: this.camera.position.clone(),
      p1: pos,
      t0: this.controls.target.clone(),
      t1: target,
      start: performance.now(),
      dur: time,
    };
  }

  private stepFlight(now: number) {
    const f = this.flight;
    if (!f) return;
    const k = easeOutExpo(Math.min(1, (now - f.start) / f.dur));
    const target = f.t0.clone().lerp(f.t1, k);
    const a = new THREE.Spherical().setFromVector3(f.p0.clone().sub(f.t0));
    const b = new THREE.Spherical().setFromVector3(f.p1.clone().sub(f.t1));
    let dTheta = b.theta - a.theta;
    if (dTheta > Math.PI) dTheta -= Math.PI * 2;
    if (dTheta < -Math.PI) dTheta += Math.PI * 2;
    const s = new THREE.Spherical(
      THREE.MathUtils.lerp(a.radius, b.radius, k),
      THREE.MathUtils.lerp(a.phi, b.phi, k),
      a.theta + dTheta * k,
    );
    this.controls.target.copy(target);
    this.camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(s));
    if (k >= 1) this.flight = null;
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;

    const ki = 1 - Math.exp(-dt * 7);
    this.insetNow.right += (this.inset.right - this.insetNow.right) * ki;
    this.insetNow.bottom += (this.inset.bottom - this.insetNow.bottom) * ki;
    this.applyInset();

    this.controls.enabled = !this.flight;
    this.stepFlight(now);
    this.controls.update();
    this.updateLights();
    this.updateFacing();
    if (this.ready) {
      this.intro = Math.min(1, this.intro + dt / 1.4);
      this.updateParts(dt);
    }
    this.renderer.render(this.scene, this.camera);
    this.events.onFrame?.();
  };

  private updateLights() {
    const cam = this.camera;
    const t = this.controls.target;
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const back = t.clone().sub(cam.position).normalize();
    const place = (l: THREE.DirectionalLight, r: number, u: number, f: number) => {
      l.position.copy(t).addScaledVector(right, r * 100).addScaledVector(up, u * 100).addScaledVector(back, -f * 100);
      l.target.position.copy(t);
    };
    place(this.key, 0.7, 0.9, 1);
    place(this.fill, -1, -0.2, 0.6);
    place(this.rimA, -1.2, 0.4, -1);
    place(this.rimB, 1.2, 0.1, -1);
  }

  private updateFacing() {
    const az = this.camera.position.z - this.controls.target.z;
    const v: View = az >= 0 ? 'frente' : 'costas';
    if (v !== this.facing && !this.flight) {
      this.facing = v;
      this.events.onFacing?.(v);
    }
  }

  private updateParts(dt: number) {
    const k = 1 - Math.exp(-dt * 8);
    const kh = 1 - Math.exp(-dt * 4.5);
    const focus = this.region;
    const inRegion = focus ? new Set(musclesOf(focus).map((m) => m.id)) : null;
    const pulse = this.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(this.time * 2.6);

    for (const p of this.parts) {
      const sel = !!p.id && this.selected.has(p.id);
      const hovered = !!p.id && p.id === this.hover;
      let base: THREE.Color;
      let opacity: number;
      if (!focus) {
        base = p.id ? C.cold : C.context;
        opacity = 1;
      } else if (p.id && inRegion!.has(p.id)) {
        base = C.ice;
        opacity = sel ? 1 : 0.8;
      } else {
        base = C.xray;
        opacity = p.id ? 0.1 : 0.06;
      }
      opacity *= this.intro;
      p.heat += ((sel ? 1 : 0) - p.heat) * kh;
      p.opacity += (opacity - p.opacity) * k;
      const target = heatColor(p.heat, hovered ? C.ice : base, this.tmpColor);
      p.color.lerp(target, k);
      p.mat.color.copy(p.color);
      p.mat.emissive.copy(C.hot).multiplyScalar(p.heat * (0.22 + 0.2 * pulse));
      p.rim.value.copy(C.rimCold).lerp(C.rimHot, p.heat).multiplyScalar(focus && !(p.id && inRegion!.has(p.id)) ? 0.9 : 0.55);
      p.mat.opacity = p.opacity;
      p.mat.depthWrite = p.opacity > 0.95;
      p.mesh.visible = p.opacity > 0.01;
      p.mesh.renderOrder = p.opacity > 0.95 ? 0 : 1;
    }
  }

  /** Projeta um ponto do modelo para pixels do canvas. */
  project(point: THREE.Vector3, view: View): Projected {
    const v = this.tmp.copy(point).project(this.camera);
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const toCam = this.camera.position.clone().sub(point).normalize();
    const facing = THREE.MathUtils.clamp((toCam.z * (view === 'frente' ? 1 : -1) - 0.1) * 2.2, 0, 1);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, facing: v.z > 1 ? 0 : facing };
  }

  regionPoint(id: string) {
    return this.regionAnchor.get(id);
  }

  musclePoint(id: string) {
    return this.muscleAnchor.get(id);
  }

  get flying() {
    return !!this.flight;
  }

  // ---- Toque ----

  private onDown = (e: PointerEvent) => {
    this.pointer = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private onUp = (e: PointerEvent) => {
    const p = this.pointer;
    this.pointer = null;
    if (!p || !this.ready || this.flight) return;
    const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (moved > 8 || performance.now() - p.t > 500) return;
    const hit = this.pick(e);
    if (!hit) return;
    if (this.region) {
      if (hit.part.id) this.events.onToggle?.(hit.part.id);
      return;
    }
    const regionId = hit.part.id ? MUSCLE_BY_ID[hit.part.id].region : this.regionAt(hit.point);
    if (regionId) this.events.onPickRegion?.(regionId);
  };

  private onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || this.pointer) return;
    const hit = this.ready && !this.flight ? this.pick(e) : null;
    this.setHover(hit?.part.id ?? null);
    this.canvas.style.cursor = hit ? 'pointer' : 'grab';
  };

  private setHover(id: string | null) {
    this.hover = this.region ? id : null;
  }

  private pick(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const focus = this.region;
    const inRegion = focus ? new Set(musclesOf(focus).map((m) => m.id)) : null;
    const pickable = this.parts.filter((p) => (inRegion ? p.id && inRegion.has(p.id) : p.opacity > 0.5)).map((p) => p.mesh);
    const hit = this.ray.intersectObjects(pickable, false)[0];
    if (!hit) return null;
    const part = this.parts.find((p) => p.mesh === hit.object)!;
    return { part, point: hit.point };
  }

  /** Região mais provável para um toque fora dos músculos do app. */
  private regionAt(point: THREE.Vector3) {
    const q = point.clone();
    q.x = -Math.abs(q.x); // regiões de membro foram medidas no lado direito (x negativo)
    let best: string | null = null;
    let bestD = Infinity;
    for (const r of REGIONS) {
      if (r.view !== this.facing) continue;
      const box = this.regionBox.get(r.id);
      if (!box || box.isEmpty()) continue;
      const d = box.distanceToPoint(q);
      if (d < bestD) {
        bestD = d;
        best = r.id;
      }
    }
    return bestD < 14 ? best : null;
  }
}

let instance: BodyScene | null = null;
export function getBodyScene() {
  instance ??= new BodyScene();
  if (import.meta.env.DEV) (window as unknown as { __body: BodyScene }).__body = instance;
  return instance;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
