import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT 1 — TWINKLING BACKGROUND STARS (PREMIUM WEBGL POINTS SHADER)
// ─────────────────────────────────────────────────────────────────────────────

const STAR_COUNT = 3000;

function generateStellarColor(): [number, number, number] {
  const r = Math.random();
  if (r < 0.65) return [1.00, 1.00, 1.00];        // White
  if (r < 0.88) return [0.85, 0.93, 1.00];        // Pale blue-white
  return               [1.00, 0.82, 0.60];        // Orange-yellow
}

const stellarData = (() => {
  const pos = new Float32Array(STAR_COUNT * 3);
  const sz  = new Float32Array(STAR_COUNT);
  const ph  = new Float32Array(STAR_COUNT);
  const col = new Float32Array(STAR_COUNT * 3);

  for (let i = 0; i < STAR_COUNT; i++) {
    const radius = 60 + Math.random() * 120;
    const theta  = Math.random() * Math.PI * 2;
    const phi    = Math.acos((Math.random() * 2) - 1);

    pos[i * 3]     = radius * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = radius * Math.cos(phi);

    sz[i]  = 0.12 + Math.random() * 0.55;
    ph[i]  = Math.random();

    const [r, g, b] = generateStellarColor();
    col[i * 3]     = r;
    col[i * 3 + 1] = g;
    col[i * 3 + 2] = b;
  }

  return { positions: pos, sizes: sz, phases: ph, colors: col };
})();

const starsVert = /* glsl */`
  uniform float uTime;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float twinkle = 0.82 + 0.18 * sin(uTime * (1.2 + aPhase * 2.0) + aPhase * 6.28);
    vAlpha = twinkle;

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float sz = aSize * (350.0 / -mv.z);
    gl_PointSize = clamp(sz, 0.8, 5.0);
  }
`;

const starsFrag = /* glsl */`
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = exp(-dist * dist * 32.0);
    float halo = exp(-dist * dist * 7.0) * 0.18;
    float brightness = clamp(core + halo, 0.0, 1.0);

    gl_FragColor = vec4(vColor, brightness * vAlpha);
  }
`;

const starsUniforms = {
  uTime: { value: 0 }
};

function BackgroundStars() {
  useFrame((state) => {
    starsUniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[stellarData.positions, 3]} />
        <bufferAttribute attach="attributes-aSize"    args={[stellarData.sizes,     1]} />
        <bufferAttribute attach="attributes-aPhase"   args={[stellarData.phases,    1]} />
        <bufferAttribute attach="attributes-aColor"   args={[stellarData.colors,    3]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={starsVert}
        fragmentShader={starsFrag}
        uniforms={starsUniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT 2 — FLOATING SPACE DUST (DYNAMIC DUST CLOUDS AROUND THE CAMERA)
// ─────────────────────────────────────────────────────────────────────────────

const DUST_COUNT = 350;

const dustData = (() => {
  const pos = new Float32Array(DUST_COUNT * 3);
  const sz  = new Float32Array(DUST_COUNT);
  const spd = new Float32Array(DUST_COUNT);
  const drf = new Float32Array(DUST_COUNT * 2);

  for (let i = 0; i < DUST_COUNT; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 70;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 70;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 45 - 5;

    sz[i]  = 0.25 + Math.random() * 0.8;
    spd[i] = 0.15 + Math.random() * 0.7;

    const angle = Math.random() * Math.PI * 2;
    drf[i * 2]     = Math.cos(angle);
    drf[i * 2 + 1] = Math.sin(angle);
  }

  return { positions: pos, sizes: sz, speeds: spd, driftDirs: drf };
})();

const dustVert = /* glsl */`
  uniform float uTime;
  attribute float aSize;
  attribute float aSpeed;
  attribute vec2 aDriftDir;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.xy += aDriftDir * uTime * 0.015 * aSpeed;
    pos.z += sin(uTime * 0.06 + aSpeed * 8.0) * 0.3;

    pos.x = mod(pos.x + 35.0, 70.0) - 35.0;
    pos.y = mod(pos.y + 35.0, 70.0) - 35.0;
    pos.z = mod(pos.z + 10.0, 45.0) - 10.0;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float sz = aSize * (150.0 / -mv.z);
    gl_PointSize = clamp(sz, 1.0, 6.0);

    float distToCam = -mv.z;
    float fade = smoothstep(1.5, 6.0, distToCam) * smoothstep(45.0, 30.0, distToCam);
    vAlpha = fade * 0.28;
  }
`;

const dustFrag = /* glsl */`
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float dist = length(uv);
    if (dist > 0.5) discard;

    float profile = smoothstep(0.5, 0.0, dist);
    gl_FragColor = vec4(0.85, 0.90, 0.95, profile * vAlpha);
  }
`;

const dustUniforms = {
  uTime: { value: 0 }
};

function SpaceDust() {
  useFrame((state) => {
    dustUniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dustData.positions, 3]} />
        <bufferAttribute attach="attributes-aSize"    args={[dustData.sizes,     1]} />
        <bufferAttribute attach="attributes-aSpeed"   args={[dustData.speeds,    1]} />
        <bufferAttribute attach="attributes-aDriftDir" args={[dustData.driftDirs, 2]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={dustVert}
        fragmentShader={dustFrag}
        uniforms={dustUniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROCEDURAL CANVAS TEXTURE GENERATOR FOR HIGH-PERFORMANCE OFFLINE PLANETS
// ─────────────────────────────────────────────────────────────────────────────

function createPlanetTexture(type: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  if (type === "mercury") {
    ctx.fillStyle = "#6d737a";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#4a4f54";
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = 4 + Math.random() * 12;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === "venus") {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#df9d36");
    grad.addColorStop(0.5, "#ecc573");
    grad.addColorStop(1, "#bc771f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "rgba(255, 235, 195, 0.12)";
    ctx.lineWidth = 12;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 30 + i * 32);
      ctx.bezierCurveTo(128, 30 + i * 32 + 25, 384, 30 + i * 32 - 25, 512, 30 + i * 32);
      ctx.stroke();
    }
  } else if (type === "earth") {
    ctx.fillStyle = "#1b4d96";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#2d743a";
    for (let i = 0; i < 10; i++) {
      const cx = Math.random() * 512;
      const cy = Math.random() * 256;
      const w = 45 + Math.random() * 75;
      const h = 35 + Math.random() * 55;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    for (let i = 0; i < 18; i++) {
      const cx = Math.random() * 512;
      const cy = Math.random() * 256;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 25 + Math.random() * 45, 6 + Math.random() * 12, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === "mars") {
    ctx.fillStyle = "#bb482a";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#8a2d14";
    for (let i = 0; i < 16; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      ctx.beginPath();
      ctx.arc(x, y, 12 + Math.random() * 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 512, 14);
    ctx.fillRect(0, 242, 512, 14);
  } else if (type === "jupiter") {
    for (let y = 0; y < 256; y += 4) {
      const r = Math.sin(y * 0.08) * 0.5 + 0.5;
      if (r < 0.22) ctx.fillStyle = "#ad7f58";
      else if (r < 0.55) ctx.fillStyle = "#cbaf8f";
      else if (r < 0.8) ctx.fillStyle = "#86562f";
      else ctx.fillStyle = "#de9c69";
      ctx.fillRect(0, y, 512, 4);
    }
    ctx.fillStyle = "#a8331a";
    ctx.beginPath();
    ctx.ellipse(340, 165, 30, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === "saturn") {
    for (let y = 0; y < 256; y += 8) {
      if (y % 16 === 0) ctx.fillStyle = "#dec49d";
      else ctx.fillStyle = "#bfa075";
      ctx.fillRect(0, y, 512, 8);
    }
  } else if (type === "uranus") {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#73ccd5");
    grad.addColorStop(1, "#9be3ea");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
  } else if (type === "neptune") {
    ctx.fillStyle = "#2d4bb6";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#1a2c83";
    for (let y = 0; y < 256; y += 14) {
      ctx.fillRect(0, y + Math.sin(y) * 4, 512, 5);
    }
    ctx.fillStyle = "#0c1236";
    ctx.beginPath();
    ctx.ellipse(140, 95, 35, 20, Math.PI * 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === "moon") {
    ctx.fillStyle = "#8a8f94";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#5c6063";
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = 2 + Math.random() * 8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = 3 + Math.random() * 10;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function createRingTexture(color1: string, color2: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 16;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "rgba(0, 0, 0, 0)");
  grad.addColorStop(0.08, color1);
  grad.addColorStop(0.25, "rgba(0, 0, 0, 0.1)");
  grad.addColorStop(0.48, color2);
  grad.addColorStop(0.72, color1);
  grad.addColorStop(0.9, "rgba(0, 0, 0, 0.05)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 16);

  return new THREE.CanvasTexture(canvas);
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT 3 — PLANET LINTASAN ORBIT (GLOWING CIRCLING LINES)
// ─────────────────────────────────────────────────────────────────────────────

function OrbitLine({ radius }: { radius: number }) {
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const theta = (i / 90) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
    }
    return pts;
  }, [radius]);

  const pArray = useMemo(() => new Float32Array(points.flatMap(p => [p.x, p.y, p.z])), [points]);

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pArray, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.065}
        linewidth={1}
      />
    </line>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT 4 — EARTH'S ORBITING MOON (CRATERED DETAILED SATELLITE)
// ─────────────────────────────────────────────────────────────────────────────

interface MoonProps {
  size: number;
  orbitRadius: number;
  orbitSpeed: number;
  texture: THREE.CanvasTexture;
  spinSpeed: number;
}

function Moon({ size, orbitRadius, orbitSpeed, texture, spinSpeed }: MoonProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const angle = time * orbitSpeed * 0.12;

    const x = Math.cos(angle) * orbitRadius;
    const z = Math.sin(angle) * orbitRadius;

    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += spinSpeed;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.85}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT 5 — PLANET 3D MODEL ASSEMBLY WITH FLOATING HUD LABELS
// ─────────────────────────────────────────────────────────────────────────────

interface PlanetProps {
  name: string;
  size: number;
  orbitRadius: number;
  orbitSpeed: number;
  spinSpeed: number;
  texture: THREE.CanvasTexture;
  orbitSpeedMultiplier: number;
  setPlanetPos: (name: string, pos: THREE.Vector3) => void;
  hasRings?: boolean;
  hasVerticalRings?: boolean;
  ringTexture?: THREE.CanvasTexture;
  hasAtmosphere?: boolean;
  showLabels: boolean;
  children?: React.ReactNode;
}

function Planet({
  name,
  size,
  orbitRadius,
  orbitSpeed,
  spinSpeed,
  texture,
  orbitSpeedMultiplier,
  setPlanetPos,
  hasRings,
  hasVerticalRings,
  ringTexture,
  hasAtmosphere,
  showLabels,
  children
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const angle = time * orbitSpeed * 0.12 * orbitSpeedMultiplier;

    const x = Math.cos(angle) * orbitRadius;
    const z = Math.sin(angle) * orbitRadius;

    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
      
      const worldPos = new THREE.Vector3(x, 0, z);
      setPlanetPos(name, worldPos);
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += spinSpeed;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 3D Label floating tracking Planet */}
      {showLabels && (
        <Html
          position={[0, size * 1.5, 0]}
          center
          distanceFactor={14}
          style={{
            pointerEvents: "none",
            userSelect: "none"
          }}
        >
          <div className="flex flex-col items-center select-none font-mono">
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 border border-cyan-400/30 bg-neutral-950/80 backdrop-blur-sm text-cyan-400 font-bold rounded-[2px] shadow-[0_0_10px_rgba(34,211,238,0.15)] text-[9px] tracking-[0.25em] uppercase leading-none">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              {name.toUpperCase()}
            </div>
            <div className="w-[1px] h-3 bg-cyan-400/40 mt-[1px]" />
          </div>
        </Html>
      )}

      {/* Main shaded 3D sphere */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.78}
          metalness={0.12}
        />
      </mesh>

      {/* Earth atmospheric glowing aura */}
      {hasAtmosphere && (
        <mesh>
          <sphereGeometry args={[size * 1.07, 32, 32]} />
          <meshBasicMaterial
            color="#80e7ff"
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {/* Rings system for Saturn */}
      {hasRings && ringTexture && (
        <mesh rotation={[Math.PI / 2.3, 0, 0]} receiveShadow>
          <ringGeometry args={[size * 1.4, size * 2.5, 64]} />
          <meshStandardMaterial
            map={ringTexture}
            side={THREE.DoubleSide}
            transparent
            opacity={0.88}
            roughness={0.5}
          />
        </mesh>
      )}

      {/* Vertical rings system for Uranus */}
      {hasVerticalRings && ringTexture && (
        <mesh rotation={[Math.PI / 8, Math.PI / 2, 0]}>
          <ringGeometry args={[size * 1.3, size * 1.7, 64]} />
          <meshBasicMaterial
            map={ringTexture}
            side={THREE.DoubleSide}
            transparent
            opacity={0.35}
          />
        </mesh>
      )}

      {children}
    </group>
  );
}

function getPlanetSize(name: string): number {
  switch (name) {
    case "Merkurius": return 0.35;
    case "Venus": return 0.6;
    case "Bumi": return 0.7;
    case "Mars": return 0.5;
    case "Yupiter": return 1.5;
    case "Saturnus": return 1.2;
    case "Uranus": return 0.9;
    case "Neptunus": return 0.85;
    default: return 1.0;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ROOT WEBGL SCENE ASSEMBLY & DYNAMIC CAMERA CONTROLLER
// ─────────────────────────────────────────────────────────────────────────────

interface CosmicBackgroundProps {
  focusedPlanet: string | null;
  orbitSpeed: number;
  cameraPreset: string | null;
  showOrbits: boolean;
  showLabels: boolean;
  activeSection?: number;
}

export default function CosmicBackground({
  focusedPlanet,
  orbitSpeed,
  cameraPreset,
  showOrbits,
  showLabels,
  activeSection = 0
}: CosmicBackgroundProps) {
  const { camera } = useThree();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const planetPositions = useRef<{ [key: string]: THREE.Vector3 }>({});
  
  const lastFocused = useRef<string | null>(null);
  const lastPreset = useRef<string | null>(null);
  const lastSection = useRef<number>(0);
  const transitioning = useRef(false);
  const prevTargetPos = useRef(new THREE.Vector3(0, 0, 0));

  const setPlanetPos = (name: string, pos: THREE.Vector3) => {
    planetPositions.current[name] = pos;
  };

  // Generate gorgeous procedural textures on mount
  const textures = useMemo(() => {
    if (typeof window === "undefined") return null;
    return {
      mercury: createPlanetTexture("mercury"),
      venus: createPlanetTexture("venus"),
      earth: createPlanetTexture("earth"),
      mars: createPlanetTexture("mars"),
      jupiter: createPlanetTexture("jupiter"),
      saturn: createPlanetTexture("saturn"),
      saturnRing: createRingTexture("rgba(215, 185, 140, 0.6)", "rgba(160, 40, 40, 0.25)"),
      uranus: createPlanetTexture("uranus"),
      uranusRing: createRingTexture("rgba(130, 200, 230, 0.32)", "rgba(70, 130, 180, 0.08)"),
      neptune: createPlanetTexture("neptune"),
      moon: createPlanetTexture("moon")
    };
  }, []);

  useFrame((state, delta) => {
    // 1. Configure OrbitControls availability dynamically based on scroll trigger
    if (controlsRef.current) {
      controlsRef.current.enabled = (activeSection === 0);
    }

    const dt = delta;
    // Frame-rate independent lerp factor (decay = 2.0 for buttery-smooth cinematic easing)
    const lerpFactor = 1 - Math.exp(-2.0 * dt);
    // Faster decay factor for quick snaps (e.g. manual presets)
    const snapFactor = 1 - Math.exp(-2.8 * dt);

    const targetPos = new THREE.Vector3(0, 0, 0);
    const targetCamPos = new THREE.Vector3(0, 22, 42);

    // 2. Perform camera targets calculation based on scroll sections
    if (activeSection === 0) {
      // SECTION 0: HERO (Star Map HUD) - Default view with manual selections supported
      if (focusedPlanet) {
        if (focusedPlanet === "Matahari") {
          targetPos.set(0, 0, 0);
        } else {
          const planetPos = planetPositions.current[focusedPlanet];
          if (planetPos) {
            targetPos.copy(planetPos);
          }
        }
      }

      // Handle focus/preset target transitions
      if (focusedPlanet !== lastFocused.current || cameraPreset !== lastPreset.current || activeSection !== lastSection.current) {
        lastFocused.current = focusedPlanet;
        lastPreset.current = cameraPreset;
        lastSection.current = activeSection;
        transitioning.current = true;

        if (focusedPlanet) {
          const size = getPlanetSize(focusedPlanet);
          const desiredDist = focusedPlanet === "Matahari" ? 12.0 : size * 3.8;
          const currentPlanetPos = focusedPlanet === "Matahari" ? new THREE.Vector3(0, 0, 0) : (planetPositions.current[focusedPlanet] || new THREE.Vector3());
          
          const camDir = camera.position.clone().sub(currentPlanetPos);
          if (camDir.lengthSq() === 0) {
            camDir.set(0, 0.4, 1).normalize();
          } else {
            camDir.normalize();
          }
          const targetCam = currentPlanetPos.clone().add(camDir.multiplyScalar(desiredDist));

          camera.position.copy(targetCam);
          if (controlsRef.current) {
            controlsRef.current.target.copy(currentPlanetPos);
          }
          transitioning.current = false;
        }
      }

      if (transitioning.current) {
        targetCamPos.set(0, 22, 42);
        if (cameraPreset === "inner") {
          targetCamPos.set(0, 14, 20);
        } else if (cameraPreset === "outer") {
          targetCamPos.set(0, 36, 55);
        } else if (cameraPreset === "full") {
          targetCamPos.set(0, 50, 85);
        }

        camera.position.lerp(targetCamPos, snapFactor);
        if (controlsRef.current) {
          controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), snapFactor);
        }

        if (camera.position.distanceTo(targetCamPos) < 0.15) {
          transitioning.current = false;
        }
      } else {
        // Normal frame-by-frame lock step tracking with delta additions
        const delta = targetPos.clone().sub(prevTargetPos.current);
        camera.position.add(delta);
        if (controlsRef.current) {
          controlsRef.current.target.copy(targetPos);
        }
      }
    } else if (activeSection === 1) {
      // SECTION 1: ABOUT (Solar Core Philosophy) - Panoramic overhead far zoom-out looking down at the center
      targetPos.set(0, 0, -8.0); // Shift target forward to push the Sun upward on the viewport
      targetCamPos.set(0, 52.0, 30.0); // Position camera far above and behind for a broad panoramic view

      camera.position.lerp(targetCamPos, lerpFactor);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(targetPos, lerpFactor);
      }
    } else if (activeSection === 2) {
      // SECTION 2: DIAGNOSTICS (Tech Stack Radar) - Top-down system orbit grid check
      targetPos.set(0, 0, 0);
      targetCamPos.set(0, 65, 0.1); // High top-down perspective

      camera.position.lerp(targetCamPos, lerpFactor);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(targetPos, lerpFactor);
      }
    } else if (activeSection === 3) {
      // SECTION 3: REPERTOIRE (Proyek Stations) - Locks on Earth (Bumi) in orbit
      // Zoom out the camera so the planet is smaller and doesn't block the screen
      // Offset the target and camera position to pan the Earth to the left (leaving center-right spacious for table data)
      const earthPos = planetPositions.current["Bumi"] || new THREE.Vector3(11.5, 0, 0);
      const panOffset = new THREE.Vector3(1.8, 0.3, -0.8);
      
      targetPos.copy(earthPos).add(panOffset);
      targetCamPos.copy(earthPos).add(new THREE.Vector3(3.2, 1.6, 5.2)).add(panOffset);

      camera.position.lerp(targetCamPos, lerpFactor);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(targetPos, lerpFactor);
      }
    } else if (activeSection === 4) {
      // SECTION 4: LIAISON (Contact Outro) - Extreme far zoom-out looking at entire system
      targetPos.set(0, 0, 0);
      targetCamPos.set(0, 85, 140); // Panoramic outer space perspective

      camera.position.lerp(targetCamPos, lerpFactor);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(targetPos, lerpFactor);
      }
    }

    lastSection.current = activeSection;
    prevTargetPos.current.copy(targetPos);

    if (controlsRef.current) {
      controlsRef.current.update();
    }
  });

  if (!textures) return null;

  return (
    <group>
      {/* Dynamic 3D Orbital OrbitControls */}
      <OrbitControls 
        ref={controlsRef} 
        enableDamping 
        dampingFactor={0.05} 
        minDistance={1.2} 
        maxDistance={180} 
        enableZoom={false}
      />

      {/* Volumetric Twinkling Background Star System */}
      <BackgroundStars />

      {/* Floating Space Dust Particles */}
      <SpaceDust />

      {/* Deep Space Ambient Lighting & Solar Point Light source */}
      <ambientLight intensity={0.16} />
      
      {/* Glowing Warm Solar PointLight placed inside the Sun */}
      <pointLight 
        position={[0, 0, 0]} 
        intensity={14} 
        decay={1.3} 
        color="#ffd23f" 
        castShadow
      />

      {/* ================= THE GLOWING SUN (THE STAR) ================= */}
      <group position={[0, 0, 0]}>
        {showLabels && (
          <Html
            position={[0, 4.4, 0]}
            center
            distanceFactor={14}
            style={{
              pointerEvents: "none",
              userSelect: "none"
            }}
          >
            <div className="flex flex-col items-center select-none font-mono">
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 border border-amber-400/30 bg-neutral-950/80 backdrop-blur-sm text-amber-400 font-bold rounded-[2px] shadow-[0_0_10px_rgba(251,191,36,0.15)] text-[9px] tracking-[0.25em] uppercase leading-none">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                MATAHARI
              </div>
              <div className="w-[1px] h-3 bg-amber-400/40 mt-[1px]" />
            </div>
          </Html>
        )}

        {/* Core star body */}
        <mesh>
          <sphereGeometry args={[3.8, 32, 32]} />
          <meshBasicMaterial color="#fff6be" />
        </mesh>
        {/* Primary solar outer atmosphere corona layer */}
        <mesh>
          <sphereGeometry args={[4.1, 32, 32]} />
          <meshBasicMaterial
            color="#ff9900"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
        {/* Extreme wide flare corona layer */}
        <mesh>
          <sphereGeometry args={[4.6, 32, 32]} />
          <meshBasicMaterial
            color="#ff5500"
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
      </group>

      {/* ================= LINTASAN ORBIT (ORBIT PATHS) ================= */}
      {showOrbits && (
        <>
          <OrbitLine radius={6.0} />
          <OrbitLine radius={8.5} />
          <OrbitLine radius={11.5} />
          <OrbitLine radius={14.5} />
          <OrbitLine radius={19.0} />
          <OrbitLine radius={24.0} />
          <OrbitLine radius={29.0} />
          <OrbitLine radius={33.5} />
        </>
      )}

      {/* ================= PLANET-PLANET 3D ASSEMBLY ================= */}
      <Planet
        name="Merkurius"
        size={0.35}
        orbitRadius={6.0}
        orbitSpeed={1.4}
        spinSpeed={0.005}
        texture={textures.mercury}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        showLabels={showLabels}
      />
      <Planet
        name="Venus"
        size={0.6}
        orbitRadius={8.5}
        orbitSpeed={0.9}
        spinSpeed={0.002}
        texture={textures.venus}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        showLabels={showLabels}
      />
      <Planet
        name="Bumi"
        size={0.7}
        orbitRadius={11.5}
        orbitSpeed={0.7}
        spinSpeed={0.015}
        texture={textures.earth}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        hasAtmosphere
        showLabels={showLabels}
      >
        <Moon
          size={0.16}
          orbitRadius={1.25}
          orbitSpeed={2.1}
          spinSpeed={0.01}
          texture={textures.moon}
        />
      </Planet>
      <Planet
        name="Mars"
        size={0.5}
        orbitRadius={14.5}
        orbitSpeed={0.52}
        spinSpeed={0.014}
        texture={textures.mars}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        showLabels={showLabels}
      />
      <Planet
        name="Yupiter"
        size={1.5}
        orbitRadius={19.0}
        orbitSpeed={0.3}
        spinSpeed={0.03}
        texture={textures.jupiter}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        showLabels={showLabels}
      />
      <Planet
        name="Saturnus"
        size={1.2}
        orbitRadius={24.0}
        orbitSpeed={0.22}
        spinSpeed={0.026}
        texture={textures.saturn}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        hasRings
        ringTexture={textures.saturnRing}
        showLabels={showLabels}
      />
      <Planet
        name="Uranus"
        size={0.9}
        orbitRadius={29.0}
        orbitSpeed={0.14}
        spinSpeed={0.018}
        texture={textures.uranus}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        hasVerticalRings
        ringTexture={textures.uranusRing}
        showLabels={showLabels}
      />
      <Planet
        name="Neptunus"
        size={0.85}
        orbitRadius={33.5}
        orbitSpeed={0.09}
        spinSpeed={0.02}
        texture={textures.neptune}
        orbitSpeedMultiplier={orbitSpeed}
        setPlanetPos={setPlanetPos}
        showLabels={showLabels}
      />
    </group>
  );
}
