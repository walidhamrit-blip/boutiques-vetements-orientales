import * as THREE from "three";
import { looks, BOUTIQUE, TRAVERTINE } from "./assets";

export type Ambiance = "dore" | "nuit" | "jour" | "boutique";
export type Shot = "full" | "portrait" | "detail";

const H = 3.4; // hauteur de la silhouette dans la scène
const MAX_YAW = 0.36;

const MOODS: Record<Ambiance, {
  bg: number; wall: number; floor: number; amb: [number, number]; key: [number, number];
  tint: [number, number, number]; rim: number; glow: number; lattice: number; shaft: number;
}> = {
  dore: { bg: 0x120c08, wall: 0xb8936c, floor: 0x6d523c, amb: [0xffe2bd, 0.55], key: [0xffc27a, 2.2], tint: [1.03, 0.99, 0.94], rim: 0xffbf73, glow: 0xff9d45, lattice: 0xffb465, shaft: 0.15 },
  nuit: { bg: 0x05070f, wall: 0x4a5070, floor: 0x1c2036, amb: [0x8d9ce0, 0.45], key: [0x9fb0ff, 1.2], tint: [0.86, 0.87, 0.98], rim: 0x8ea6ff, glow: 0xffa84f, lattice: 0xe08b3c, shaft: 0.08 },
  jour: { bg: 0xd9ccb8, wall: 0xf0e2cc, floor: 0xcbb89d, amb: [0xfff6e8, 1.25], key: [0xfff0d6, 1.6], tint: [1.04, 1.02, 1.0], rim: 0xfff1d8, glow: 0xffd9a0, lattice: 0xfff0d2, shaft: 0.1 },
  boutique: { bg: 0x15100c, wall: 0xb8936c, floor: 0x5a4838, amb: [0xffe2bd, 0.6], key: [0xffc98a, 1.4], tint: [0.99, 0.95, 0.9], rim: 0xffc27d, glow: 0xff9d45, lattice: 0xffb465, shaft: 0.08 },
};

/* ---------------- shaders ---------------- */
const figureVert = /* glsl */ `
uniform sampler2D uDepth; uniform float uRelief, uTime, uWind;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  float d = texture2D(uDepth, uv).r;
  p.z += (d - 0.5) * uRelief;
  float hem = pow(1.0 - uv.y, 2.2);
  p.x += sin(uTime * 1.3 + uv.y * 9.0 + uv.x * 4.0) * uWind * hem;
  p.z += cos(uTime * 1.1 + uv.x * 11.0) * uWind * hem;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const figureFrag = /* glsl */ `
uniform sampler2D uMap, uDepth;
uniform float uProgress, uDir, uClip, uSplit, uReflect;
uniform vec2 uRes;
uniform vec3 uTint, uRim, uLight;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
void main() {
  vec4 c = texture2D(uMap, vUv);
  if (c.a < 0.02) discard;
  float sx = gl_FragCoord.x / uRes.x;
  if (uClip > 0.5 && sx < uSplit) discard;
  if (uClip < -0.5 && sx >= uSplit) discard;

  // transition « fil d'or » : la nouvelle tenue se tisse de bas en haut
  float t = vUv.y * 0.72 + noise(vUv * vec2(22.0, 46.0)) * 0.2 + noise(vUv * 90.0) * 0.08;
  float edge = 0.0;
  if (uDir != 0.0) {
    if (uDir > 0.0 && t > uProgress) discard;
    if (uDir < 0.0 && t <= uProgress) discard;
    edge = smoothstep(0.05, 0.0, abs(t - uProgress));
  }

  // ré-éclairage à partir du relief
  vec2 e = vec2(1.0 / 128.0, 1.0 / 320.0);
  float dx = texture2D(uDepth, vUv + vec2(e.x, 0)).r - texture2D(uDepth, vUv - vec2(e.x, 0)).r;
  float dy = texture2D(uDepth, vUv + vec2(0, e.y)).r - texture2D(uDepth, vUv - vec2(0, e.y)).r;
  vec3 n = normalize(vec3(-dx * 5.0, -dy * 5.0, 1.0));
  vec3 L = normalize(uLight);
  float diff = dot(n, L) - L.z;
  vec3 col = c.rgb * uTint * (1.0 + diff * 0.55);

  // liseré de lumière sur le contour
  vec2 off = vec2(sign(L.x) * 0.012, 0.004);
  float rim = c.a * (1.0 - texture2D(uMap, vUv + off).a);
  col += uRim * rim * (0.35 + 0.35 * abs(L.x));

  col = mix(col, vec3(1.0, 0.82, 0.48), edge);
  col += vec3(1.0, 0.7, 0.3) * edge * edge * 0.8;

  float a = c.a;
  if (uReflect > 0.5) a *= 0.55 * (1.0 - smoothstep(0.0, 0.42, vUv.y));
  gl_FragColor = vec4(col, a);
}`;

const shadowFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uOpacity; varying vec2 vUv;
void main() {
  float a = 0.0;
  for (int i = -2; i <= 2; i++) a += texture2D(uMap, vUv + vec2(float(i) * 0.012, 0.0)).a;
  gl_FragColor = vec4(0.04, 0.02, 0.01, a / 5.0 * uOpacity * (1.0 - smoothstep(0.0, 0.9, vUv.y)));
}`;
const uvVert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const shaftFrag = /* glsl */ `
uniform float uOpacity, uTime; uniform vec3 uColor; varying vec2 vUv;
void main() {
  float x = smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x);
  float y = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
  float s = 0.75 + 0.25 * sin(vUv.x * 23.0 + uTime * 0.35) * sin(vUv.x * 9.0 - uTime * 0.2);
  gl_FragColor = vec4(uColor, x * y * s * uOpacity);
}`;

/* ---------------- textures procédurales ---------------- */
function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const glowTexture = () => canvasTexture(128, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, s, s);
});
/** motif moucharabieh : étoiles à huit branches */
const latticeTexture = () => canvasTexture(256, (g, s) => {
  g.strokeStyle = "#fff"; g.lineWidth = 9;
  const star = (cx: number, cy: number, r: number) => {
    for (const rot of [0, Math.PI / 4]) {
      g.save(); g.translate(cx, cy); g.rotate(rot); g.strokeRect(-r, -r, r * 2, r * 2); g.restore();
    }
  };
  star(s / 2, s / 2, s * 0.24);
  for (const x of [0, s]) for (const y of [0, s]) star(x, y, s * 0.24);
  g.beginPath();
  g.moveTo(s / 2, 0); g.lineTo(s / 2, s * 0.17); g.moveTo(s / 2, s); g.lineTo(s / 2, s * 0.83);
  g.moveTo(0, s / 2); g.lineTo(s * 0.17, s / 2); g.moveTo(s, s / 2); g.lineTo(s * 0.83, s / 2);
  g.stroke();
});

function archPath(path: THREE.Path, w: number, spring: number, y0: number) {
  const r = w / 2;
  path.moveTo(-r, y0);
  path.lineTo(-r, spring);
  // arc brisé oriental
  path.bezierCurveTo(-r, spring + r * 0.7, -r * 0.45, spring + r * 0.95, 0, spring + r * 1.25);
  path.bezierCurveTo(r * 0.45, spring + r * 0.95, r, spring + r * 0.7, r, spring);
  path.lineTo(r, y0);
  path.lineTo(-r, y0);
}

type Figure = {
  id: string;
  group: THREE.Group;
  mats: THREE.ShaderMaterial[];
  shadow: THREE.ShaderMaterial;
  geo: THREE.BufferGeometry[];
};

export class FittingScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  private textures = new Map<string, THREE.Texture>();
  private loader = new THREE.TextureLoader();
  private clock = new THREE.Clock();
  private raf = 0;
  private visible = true;
  private reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  private current?: Figure;
  private outgoing?: Figure;
  private compare?: Figure;
  private progress = 1;
  private wantId = "";
  private wantCompare: string | null = null;

  private walls: THREE.MeshStandardMaterial[] = [];
  private floorMat!: THREE.MeshStandardMaterial;
  private latticeMat!: THREE.MeshBasicMaterial;
  private shaftMats: THREE.ShaderMaterial[] = [];
  private glows: THREE.SpriteMaterial[] = [];
  private lanterns: THREE.Group[] = [];
  private dust!: THREE.Points;
  private architecture = new THREE.Group();
  private backdrop!: THREE.Mesh;
  private ambient = new THREE.AmbientLight();
  private keyLight = new THREE.DirectionalLight();
  private backLight = new THREE.PointLight(0xffa050, 14, 12);

  private shared = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uSplit: { value: 0.5 },
    uTint: { value: new THREE.Vector3(1, 1, 1) },
    uRim: { value: new THREE.Color() },
    uLight: { value: new THREE.Vector3(0.3, 0.3, 1) },
  };

  private mood: Ambiance = "dore";
  private shot: Shot = "full";
  private zoom = 1;
  private yaw = 0;
  private userYaw = 0;
  private pointer = new THREE.Vector2(0.35, 0.2);
  private camY = H * 0.5;
  private camDist = 9;
  private cinema = false;
  private cinemaStart = 0;
  private cinemaStep = -1;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  onCinemaStep?: (step: number) => void;

  constructor(private host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.appendChild(this.renderer.domElement);
    this.scene.add(this.ambient, this.keyLight, this.backLight, this.architecture);
    this.keyLight.position.set(-4, 5, 5);
    this.backLight.position.set(0, 2.4, -3.4);
    this.build();
    this.setAmbiance("dore");
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
    this.io.observe(host);
    this.resize();
    this.loop();
  }

  /* ---------- décor ---------- */
  private build() {
    const stone = this.loader.load(TRAVERTINE);
    stone.colorSpace = THREE.SRGBColorSpace;
    stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
    stone.repeat.set(0.28, 0.28);
    const wall = () => {
      const m = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.85 });
      this.walls.push(m);
      return m;
    };

    // deux plans d'arches pour la profondeur de champ
    const makeWall = (z: number, w: number, spring: number, depth: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(-9, -0.02); shape.lineTo(9, -0.02); shape.lineTo(9, 8); shape.lineTo(-9, 8); shape.closePath();
      const hole = new THREE.Path();
      archPath(hole, w, spring, 0);
      shape.holes.push(hole);
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 40 }), wall());
      mesh.position.z = z;
      this.architecture.add(mesh);
      const trim = new THREE.Path();
      archPath(trim, w + 0.16, spring, 0);
      const pts = trim.getPoints(60).slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, z + depth + 0.07));
      const line = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.05), 240, 0.014, 6),
        new THREE.MeshStandardMaterial({ color: 0xd6ab62, metalness: 0.75, roughness: 0.3, emissive: 0x4a3111 }),
      );
      this.architecture.add(line);
    };
    makeWall(-2.2, 3.1, 2.7, 0.35);
    makeWall(-4.4, 2.5, 2.4, 0.3);

    // moucharabieh rétro-éclairé
    const lat = latticeTexture();
    lat.wrapS = lat.wrapT = THREE.RepeatWrapping;
    lat.repeat.set(7, 9);
    const light = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), new THREE.MeshBasicMaterial({ color: 0x3a200c }));
    light.position.set(0, 2.6, -5.3);
    this.latticeMat = new THREE.MeshBasicMaterial({ map: lat, transparent: true, opacity: 0.55 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), this.latticeMat);
    screen.position.set(0, 2.6, -5.25);
    this.architecture.add(light, screen);

    // colonnes
    for (const x of [-2.55, 2.55]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 6, 32), wall());
      col.position.set(x, 3, -0.9);
      this.architecture.add(col);
      for (const y of [0.1, 3.3]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 32), wall());
        ring.position.set(x, y, -0.9);
        this.architecture.add(ring);
      }
    }

    // lanternes
    const glow = glowTexture();
    const gold = new THREE.MeshStandardMaterial({ color: 0xc99a52, metalness: 0.8, roughness: 0.35, emissive: 0x7a4a15, flatShading: true });
    for (const [x, y, z] of [[-1.85, 3.35, -1.1], [1.85, 3.05, -1.4], [-1.05, 3.9, -3.2]]) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), gold);
      body.scale.y = 1.5;
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 4), gold);
      chain.position.y = 2.2;
      const sm = new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.75 });
      this.glows.push(sm);
      const sp = new THREE.Sprite(sm);
      sp.scale.setScalar(1.15);
      g.add(body, chain, sp);
      g.position.set(x, y, z);
      this.lanterns.push(g);
      this.architecture.add(g);
    }

    // sol poli (le reflet de la silhouette est dessiné dessous)
    this.floorMat = new THREE.MeshStandardMaterial({ map: stone, transparent: true, opacity: 0.84, roughness: 0.45, depthWrite: false });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = 2;
    this.scene.add(floor);
    const podium = new THREE.Mesh(
      new THREE.RingGeometry(1.14, 1.165, 96),
      new THREE.MeshBasicMaterial({ color: 0xd9ad66, transparent: true, opacity: 0.75, depthWrite: false }),
    );
    podium.rotation.x = -Math.PI / 2;
    podium.position.y = 0.004;
    podium.renderOrder = 3;
    this.scene.add(podium);
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.8),
      new THREE.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: 0.75, depthWrite: false }),
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.006;
    contact.renderOrder = 3;
    this.scene.add(contact);

    // rayons de lumière
    for (const [x, rot, w] of [[-1.5, -0.42, 1.1], [-0.6, -0.36, 0.6]]) {
      const m = new THREE.ShaderMaterial({
        vertexShader: uvVert, fragmentShader: shaftFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uOpacity: { value: 0.15 }, uTime: this.shared.uTime, uColor: { value: new THREE.Color(0xffd9a0) } },
      });
      this.shaftMats.push(m);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 6.5), m);
      s.position.set(x, 2.6, -1.6);
      s.rotation.z = rot;
      s.renderOrder = 3;
      this.scene.add(s);
    }

    // poussière dorée
    const n = 260;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) pos.set([(Math.random() - 0.5) * 6, Math.random() * 4.5, Math.random() * 3.5 - 2], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glow, color: 0xffd9a0, size: 0.028, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.dust.renderOrder = 6;
    this.scene.add(this.dust);

    // décor photo « boutique »
    const bt = this.loader.load(BOUTIQUE);
    bt.colorSpace = THREE.SRGBColorSpace;
    this.backdrop = new THREE.Mesh(new THREE.PlaneGeometry(15, 10), new THREE.MeshBasicMaterial({ map: bt, color: 0xb0a8a0 }));
    this.backdrop.position.set(0, 2.5, -4.5);
    this.scene.add(this.backdrop);
  }

  /* ---------- silhouettes ---------- */
  private async texture(src: string) {
    let t = this.textures.get(src);
    if (!t) {
      t = await this.loader.loadAsync(src);
      t.colorSpace = THREE.NoColorSpace; // couleurs de la photo conservées à l'identique
      t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.textures.set(src, t);
    }
    return t;
  }

  private async makeFigure(id: string): Promise<Figure> {
    const look = looks[id];
    const [map, depth] = await Promise.all([this.texture(look.cut), this.texture(look.depth)]);
    const geo = new THREE.PlaneGeometry(H * look.ratio, H, 140, 260);
    geo.translate(0, H / 2, 0);
    const make = (reflect: number) =>
      new THREE.ShaderMaterial({
        vertexShader: figureVert, fragmentShader: figureFrag, transparent: true, side: THREE.DoubleSide,
        depthWrite: !reflect,
        uniforms: {
          uMap: { value: map }, uDepth: { value: depth }, uRelief: { value: 0.42 }, uWind: { value: this.reduced ? 0 : 0.011 },
          uProgress: { value: 1 }, uDir: { value: 0 }, uClip: { value: 0 }, uReflect: { value: reflect },
          ...this.shared,
        },
      });
    const body = new THREE.Mesh(geo, make(0));
    body.renderOrder = 5;
    const mirror = new THREE.Mesh(geo, make(1));
    mirror.scale.y = -1;
    mirror.renderOrder = 1;
    const shadowMat = new THREE.ShaderMaterial({
      vertexShader: uvVert, fragmentShader: shadowFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uMap: { value: map }, uOpacity: { value: 0.5 } },
    });
    const sg = new THREE.PlaneGeometry(H * look.ratio, H);
    sg.translate(0, H / 2, 0);
    sg.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
    sg.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, 0, -0.55, 0)); // ombre portée vers l'arrière-droite
    sg.scale(1, 1, 0.42);
    const shadow = new THREE.Mesh(sg, shadowMat);
    shadow.position.y = 0.008;
    shadow.renderOrder = 4;
    const group = new THREE.Group();
    group.add(mirror, shadow, body);
    return { id, group, mats: [body.material, mirror.material] as THREE.ShaderMaterial[], shadow: shadowMat, geo: [geo, sg] };
  }

  private drop(f?: Figure) {
    if (!f) return;
    this.scene.remove(f.group);
    f.geo.forEach((g) => g.dispose());
    f.mats.forEach((m) => m.dispose());
    f.shadow.dispose();
  }

  private set(f: Figure | undefined, name: string, v: number) {
    f?.mats.forEach((m) => (m.uniforms[name].value = v));
  }

  async setLook(id: string) {
    this.wantId = id;
    const next = await this.makeFigure(id);
    if (this.wantId !== id || this.current?.id === id) return this.drop(next);
    this.drop(this.outgoing);
    this.outgoing = this.current;
    this.current = next;
    this.scene.add(next.group);
    this.progress = this.outgoing && !this.reduced && !this.compare ? 0 : 1;
    this.updateTransition();
    this.applyClip();
  }

  async setCompare(id: string | null) {
    this.wantCompare = id;
    if (!id) {
      this.drop(this.compare);
      this.compare = undefined;
      return this.applyClip();
    }
    if (this.compare?.id === id) return;
    const next = await this.makeFigure(id);
    if (this.wantCompare !== id) return this.drop(next);
    this.drop(this.compare);
    this.compare = next;
    this.scene.add(next.group);
    this.progress = 1;
    this.updateTransition();
    this.applyClip();
  }

  private applyClip() {
    const on = !!this.compare;
    this.set(this.current, "uClip", on ? 1 : 0);
    this.set(this.compare, "uClip", -1);
    // les ombres se superposeraient : une seule en mode comparaison
    if (this.compare) this.compare.shadow.uniforms.uOpacity.value = 0;
  }

  private updateTransition() {
    const done = this.progress >= 1;
    if (done) {
      this.drop(this.outgoing);
      this.outgoing = undefined;
    }
    const p = this.progress * 1.1 - 0.05;
    this.set(this.current, "uDir", done ? 0 : 1);
    this.set(this.current, "uProgress", p);
    this.set(this.outgoing, "uDir", -1);
    this.set(this.outgoing, "uProgress", p);
    if (this.outgoing) this.outgoing.shadow.uniforms.uOpacity.value = 0.5 * (1 - this.progress);
    if (this.current) this.current.shadow.uniforms.uOpacity.value = 0.5 * this.progress;
  }

  /* ---------- réglages ---------- */
  setAmbiance(a: Ambiance) {
    this.mood = a;
    const m = MOODS[a];
    this.renderer.setClearColor(m.bg);
    this.scene.fog = new THREE.Fog(m.bg, 9, 20);
    this.walls.forEach((w) => w.color.setHex(m.wall));
    this.floorMat.color.setHex(m.floor);
    this.ambient.color.setHex(m.amb[0]);
    this.ambient.intensity = m.amb[1];
    this.keyLight.color.setHex(m.key[0]);
    this.keyLight.intensity = m.key[1];
    this.shared.uTint.value.set(...m.tint);
    this.shared.uRim.value.setHex(m.rim, THREE.LinearSRGBColorSpace);
    this.glows.forEach((g) => g.color.setHex(m.glow));
    this.latticeMat.color.setHex(m.lattice);
    this.backLight.color.setHex(m.glow);
    this.shaftMats.forEach((s) => (s.uniforms.uOpacity.value = m.shaft));
    this.architecture.visible = a !== "boutique";
    this.backdrop.visible = a === "boutique";
  }
  setShot(s: Shot) { this.shot = s; this.zoom = 1; }
  zoomBy(f: number) { this.zoom = THREE.MathUtils.clamp(this.zoom * f, 0.55, 1.25); }
  rotateBy(d: number) { this.userYaw = THREE.MathUtils.clamp(this.userYaw + d, -MAX_YAW, MAX_YAW); }
  setPointer(x: number, y: number) { this.pointer.set(x, y); }
  setSplit(v: number) { this.shared.uSplit.value = v; }
  setCinema(on: boolean) {
    this.cinema = on;
    this.cinemaStart = this.clock.elapsedTime;
    this.cinemaStep = -1;
    if (!on) this.userYaw = 0;
  }
  snapshot() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/jpeg", 0.92);
  }

  /* ---------- boucle ---------- */
  private resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.renderer.getDrawingBufferSize(this.shared.uRes.value);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private framing(shot: Shot) {
    const look = looks[this.current?.id ?? this.wantId] ?? looks.nour;
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    if (shot === "full") {
      const dist = Math.max((H * 1.2) / k, (H * look.ratio * 1.12) / (k * this.camera.aspect));
      return { y: H * 0.505, dist };
    }
    if (shot === "portrait") return { y: H * look.face - 0.12, dist: (H * 0.34) / k };
    return { y: H * look.detail.y, dist: (H * look.detail.span) / k };
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const elapsed = this.clock.getDelta();
    const dt = Math.min(elapsed, 0.05);
    if (!this.visible || document.hidden) return;
    const t = this.clock.elapsedTime;
    this.shared.uTime.value = t;

    if (this.progress < 1) {
      this.progress = Math.min(1, this.progress + Math.min(elapsed, 0.25) / 1.7);
      this.updateTransition();
    }

    let targetYaw = this.userYaw + (this.reduced ? 0 : Math.sin(t * 0.32) * 0.07);
    let shot = this.framing(this.shot);
    let y = shot.y;
    let dist = shot.dist * this.zoom;
    let speed = 3.2;

    if (this.cinema) {
      const DUR = 4.6;
      const el = t - this.cinemaStart;
      const step = Math.floor(el / DUR) % 4;
      const u = (el % DUR) / DUR;
      const cut = step !== this.cinemaStep;
      if (cut) { this.cinemaStep = step; this.onCinemaStep?.(step); }
      const full = this.framing("full");
      if (step === 0) { y = H * (0.1 + u * 0.3); dist = full.dist * 0.46; targetYaw = -0.3 + u * 0.18; }
      if (step === 1) { y = full.y; dist = full.dist * (1.14 - u * 0.16); targetYaw = 0.32 - u * 0.62; }
      if (step === 2) { shot = this.framing("detail"); y = shot.y + (u - 0.5) * 0.22; dist = shot.dist * (1.08 - u * 0.12); targetYaw = 0.22 - u * 0.2; }
      if (step === 3) { shot = this.framing("portrait"); y = shot.y; dist = shot.dist * (1.35 - u * 0.3); targetYaw = -0.2 + u * 0.3; }
      speed = 6;
      if (cut) { this.yaw = targetYaw; this.camY = y; this.camDist = dist; } // coupe franche, comme au montage
    }

    const k = 1 - Math.exp(-dt * speed);
    this.yaw += (targetYaw - this.yaw) * k;
    this.camY += (y - this.camY) * k;
    this.camDist += (dist - this.camDist) * k;
    this.camera.position.set(Math.sin(this.yaw) * this.camDist, this.camY + this.camDist * 0.025, Math.cos(this.yaw) * this.camDist);
    this.camera.lookAt(0, this.camY, 0);

    const L = this.shared.uLight.value;
    L.x += (this.pointer.x * 0.9 - L.x) * k;
    L.y += (this.pointer.y * 0.6 - L.y) * k;

    if (!this.reduced) {
      this.lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 0.7 + i * 2) * 0.025));
      this.glows.forEach((g, i) => (g.opacity = (this.mood === "jour" ? 0.3 : 0.7) + Math.sin(t * 3 + i * 4) * 0.05));
      const p = this.dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        let py = p.getY(i) + dt * (0.03 + (i % 5) * 0.008);
        if (py > 4.5) py = 0;
        p.setY(i, py);
        p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.02);
      }
      p.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.io.disconnect();
    [this.current, this.outgoing, this.compare].forEach((f) => this.drop(f));
    this.textures.forEach((t) => t.dispose());
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
