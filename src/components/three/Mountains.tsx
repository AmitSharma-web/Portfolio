"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { snowFragment, snowVertex, terrainFragment, terrainVertex } from "./shaders";
import { cssVar, useTheme } from "@/lib/theme";
import { useLoaded } from "@/lib/useLoaded";

/*
 * Scene objects live at module scope: they are created once when this
 * (client-only) module loads and are mutated every frame by useFrame,
 * which keeps them outside React's render/immutability rules.
 */

const terrain = new THREE.ShaderMaterial({
  vertexShader: terrainVertex,
  fragmentShader: terrainFragment,
  uniforms: {
    uTime: { value: 0 },
    uRise: { value: 0 },
    uLow: { value: new THREE.Color() },
    uHigh: { value: new THREE.Color() },
    uSnow: { value: new THREE.Color() },
    uLine: { value: new THREE.Color() },
    uSky: { value: new THREE.Color() },
    uFogNear: { value: 25 },
    uFogFar: { value: 95 },
  },
});

const SNOW_COUNT = 900;
const snowGeometry = (() => {
  const pos = new Float32Array(SNOW_COUNT * 3);
  const seed = new Float32Array(SNOW_COUNT);
  for (let i = 0; i < SNOW_COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 70;
    pos[i * 3 + 1] = Math.random() * 30;
    pos[i * 3 + 2] = -Math.random() * 60 + 15;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  return geo;
})();

const snowMaterial = new THREE.ShaderMaterial({
  vertexShader: snowVertex,
  fragmentShader: snowFragment,
  transparent: true,
  depthWrite: false,
  uniforms: {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uColor: { value: new THREE.Color() },
  },
});

type Palette = { low: THREE.Color; high: THREE.Color; snow: THREE.Color; line: THREE.Color; sky: THREE.Color };

const readPalette = (): Palette => ({
  low: new THREE.Color(cssVar("--terrain-low")),
  high: new THREE.Color(cssVar("--terrain-high")),
  snow: new THREE.Color(cssVar("--terrain-snow")),
  line: new THREE.Color(cssVar("--terrain-line")),
  sky: new THREE.Color(cssVar("--terrain-sky")),
});

const state = {
  target: null as Palette | null,
  snapped: false,
  intro: 0,
  mouse: { x: 0, y: 0 },
};

function setColors(p: Palette, a: number) {
  const u = terrain.uniforms;
  u.uLow.value.lerp(p.low, a);
  u.uHigh.value.lerp(p.high, a);
  u.uSnow.value.lerp(p.snow, a);
  u.uLine.value.lerp(p.line, a);
  u.uSky.value.lerp(p.sky, a);
  snowMaterial.uniforms.uColor.value.lerp(p.snow, a);
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function Scene({ reduced, detail }: { reduced: boolean; detail: number }) {
  const theme = useTheme();
  const loaded = useLoaded();

  // new target colours whenever the theme flips; the first read snaps instantly
  useEffect(() => {
    state.target = readPalette();
    if (!state.snapped) {
      setColors(state.target, 1);
      state.snapped = true;
    }
  }, [theme]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      state.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(({ clock, camera, gl }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 0 : clock.elapsedTime;
    terrain.uniforms.uTime.value = t;
    snowMaterial.uniforms.uTime.value = t;
    snowMaterial.uniforms.uPixelRatio.value = gl.getPixelRatio();

    // intro: the range rises out of the ground while the camera swoops down
    if (loaded) state.intro = Math.min(1, state.intro + dt / 2.6);
    const k = reduced ? 1 : easeOutCubic(state.intro);
    terrain.uniforms.uRise.value = 0.15 + 0.85 * k;

    const { mouse } = state;
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    const cx = mouse.x * 3;
    const cy = 7 + (1 - k) * 14 + scroll * 6 - mouse.y * 1.2;
    camera.position.x += (cx - camera.position.x) * 0.04;
    camera.position.y += (cy - camera.position.y) * 0.06;
    camera.lookAt(mouse.x * 4, 4 - scroll * 3, -40);

    if (state.target) setColors(state.target, 1 - Math.pow(0.02, dt)); // frame-rate independent ease
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -30]} material={terrain}>
        <planeGeometry args={[160, 120, detail, detail]} />
      </mesh>
      {!reduced && <points geometry={snowGeometry} material={snowMaterial} />}
    </>
  );
}

export default function Mountains() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [detail] = useState(() => (window.innerWidth < 768 ? 120 : 200));

  // stop rendering entirely once the hero is off-screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 50, near: 0.1, far: 200, position: [0, 21, 22] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Scene reduced={reduced} detail={detail} />
      </Canvas>
    </div>
  );
}
