"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { Collectible, RoomThemeId } from "@/lib/room";
import type { ArtColors } from "./useArtColors";
import type { Stats } from "./objects/Computer";

export type RoomFocus = "room" | "computer" | "turntable" | "shelf" | "poster";

type ThemePalette = {
  bg: string;
  wallTop: string;
  wallBottom: string;
  wainscot: string;
  floor: string;
  floorStripe: string;
  woodMid: string;
  woodDark: string;
  woodShadow: string;
  deskTop: string;
  deskMat: string;
  cork: string;
  curtain: string;
  rug: string;
  rugTrim: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  lamp: string;
  ambient: string;
  spines: string[];
};

const THEME_3D: Record<RoomThemeId, ThemePalette> = {
  dusk: {
    bg: "#24191a",
    wallTop: "#4b3838",
    wallBottom: "#382829",
    wainscot: "#24191a",
    floor: "#3c2a24",
    floorStripe: "#2d1f1b",
    woodMid: "#8e6344",
    woodDark: "#5a3c29",
    woodShadow: "#382418",
    deskTop: "#9a6c49",
    deskMat: "#47373a",
    cork: "#8f6849",
    curtain: "#c79a90",
    rug: "#8a514c",
    rugTrim: "#e8c488",
    skyTop: "#3e3358",
    skyMid: "#bd7672",
    skyBottom: "#f5ba78",
    lamp: "#e8a552",
    ambient: "#f2d8c4",
    spines: ["#d49088", "#87b39f", "#ebb060", "#c4926f", "#e2ccb2"],
  },
  lofi: {
    bg: "#141c24",
    wallTop: "#2c3944",
    wallBottom: "#212c36",
    wainscot: "#141c24",
    floor: "#2c2a2b",
    floorStripe: "#1e1d1f",
    woodMid: "#775946",
    woodDark: "#4a372c",
    woodShadow: "#2a1f19",
    deskTop: "#85634d",
    deskMat: "#2e3c42",
    cork: "#7e614c",
    curtain: "#6c8791",
    rug: "#3e6066",
    rugTrim: "#f0c987",
    skyTop: "#1c2a44",
    skyMid: "#3a5c78",
    skyBottom: "#8fb5bf",
    lamp: "#f0c27b",
    ambient: "#b9d0d9",
    spines: ["#7fae9e", "#9ec1c9", "#e6c386", "#8d7c74", "#d6e2dc"],
  },
  rock: {
    bg: "#190f17",
    wallTop: "#3e2839",
    wallBottom: "#2b1b27",
    wainscot: "#190f17",
    floor: "#312026",
    floorStripe: "#22161b",
    woodMid: "#7e5544",
    woodDark: "#4c3128",
    woodShadow: "#2b1b16",
    deskTop: "#885d4b",
    deskMat: "#382633",
    cork: "#7d5948",
    curtain: "#8f5c66",
    rug: "#643642",
    rugTrim: "#e6d8cc",
    skyTop: "#2a1d3d",
    skyMid: "#82445e",
    skyBottom: "#dc8a73",
    lamp: "#e59881",
    ambient: "#e5c2c4",
    spines: ["#cf8a86", "#8f6780", "#e5b07c", "#9c7060", "#dfd0c5"],
  },
  hiphop: {
    bg: "#1e140f",
    wallTop: "#453126",
    wallBottom: "#31221a",
    wainscot: "#1e140f",
    floor: "#3c271d",
    floorStripe: "#2b1b14",
    woodMid: "#94643f",
    woodDark: "#5e3d24",
    woodShadow: "#382214",
    deskTop: "#a46f46",
    deskMat: "#3e2d24",
    cork: "#966944",
    curtain: "#a8744c",
    rug: "#8f582f",
    rugTrim: "#f6d58b",
    skyTop: "#47271c",
    skyMid: "#b85f30",
    skyBottom: "#f2b75e",
    lamp: "#f2b75e",
    ambient: "#f2d2ad",
    spines: ["#e8a552", "#c9744d", "#d9b46c", "#8f6a52", "#ead8c0"],
  },
  electronic: {
    bg: "#110d20",
    wallTop: "#2a2146",
    wallBottom: "#1d1733",
    wainscot: "#110d20",
    floor: "#241d38",
    floorStripe: "#181326",
    woodMid: "#6c576e",
    woodDark: "#413347",
    woodShadow: "#251c29",
    deskTop: "#735e78",
    deskMat: "#23203d",
    cork: "#6e5a72",
    curtain: "#625699",
    rug: "#3e3263",
    rugTrim: "#6ec5d6",
    skyTop: "#181438",
    skyMid: "#613d8c",
    skyBottom: "#6ec5d6",
    lamp: "#8ad6e4",
    ambient: "#b8b6eb",
    spines: ["#6ec5d6", "#9f82d9", "#e087a8", "#6d8fb5", "#d4d0e8"],
  },
};

// Single finish map so future collectible reskins (turntable wood, vinyl, CRT
// casing) are one color change instead of editing geometry.
const ROOM_FINISH = {
  turntableTop: "#aa764c",
  turntableBody: "#785032",
  turntableTrim: "#e0c8b2",
  vinylColor: "#1b1617",
  vinylLabel: "#d49088",
  crtCase: "#ead7be",
  crtBezel: "#c8af92",
  crtShadow: "#856d57",
  brass: "#e0b264",
  brassDark: "#946d34",
};

const DESK_TOP_Y = 1.06;
const DESK_MAT_Y = DESK_TOP_Y + 0.017;
const SHELF_TOP_Y = 2.52;
const SILL_TOP_Y = 1.525;

// Straight-on perpendicular camera for `computer` so the CRT glass (0.84 x 0.56
// centered at [1.14, 1.60, -0.805]) projects flush to 67.96% x 72.49% in 16:10.
const CAMERA_TARGETS: Record<RoomFocus, { pos: [number, number, number]; look: [number, number, number] }> = {
  room: { pos: [0.22, 2.22, 5.25], look: [0.02, 1.48, -1.0] },
  computer: { pos: [1.14, 1.6, 0.42], look: [1.14, 1.6, -0.805] },
  turntable: { pos: [-1.18, 2.08, 0.56], look: [-1.24, 1.13, -0.96] },
  shelf: { pos: [0.35, 2.54, 0.42], look: [0.35, 2.5, -2.0] },
  poster: { pos: [0.18, 1.82, -0.32], look: [0.18, 1.78, -2.14] },
};

function useCorsTexture(url: string | null | undefined): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    setTex(null);
    if (!url) return;

    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    let loaded: THREE.Texture | null = null;

    loader.load(
      url,
      (t) => {
        if (disposed) {
          t.dispose();
          return;
        }
        t.colorSpace = THREE.SRGBColorSpace;
        t.needsUpdate = true;
        loaded = t;
        setTex(t);
      },
      undefined,
      () => {
        if (!disposed) setTex(null);
      },
    );

    return () => {
      disposed = true;
      if (loaded) loaded.dispose();
    };
  }, [url]);

  return tex;
}

function useCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  width: number,
  height: number,
  deps: React.DependencyList,
): THREE.CanvasTexture {
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }, [width, height]);

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }, [canvas]);

  useEffect(() => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    draw(ctx, width, height);
    texture.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, texture, width, height, ...deps]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return texture;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function setPointerCursor(active: boolean) {
  document.body.style.cursor = active ? "pointer" : "";
}

// Stationary invisible raycast box so hover lifts, thin gaps, and rounded
// child meshes never flicker pointer events or steal clicks.
function Hitbox({
  args,
  position = [0, 0, 0],
  onOver,
  onOut,
  onClick,
}: {
  args: [number, number, number];
  position?: [number, number, number];
  onOver: () => void;
  onOut: () => void;
  onClick: () => void;
}) {
  return (
    <mesh
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onOver();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onOut();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <boxGeometry args={args} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

const CAMERA_GLIDE_SECONDS = 0.58;

function CameraRig({
  focus,
  reducedMotion,
  onSettledChange,
}: {
  focus: RoomFocus;
  reducedMotion: boolean;
  onSettledChange: (target: RoomFocus, settled: boolean) => void;
}) {
  const { camera, pointer } = useThree();
  const targetLook = useRef(new THREE.Vector3(...CAMERA_TARGETS.room.look));
  const startPos = useRef(new THREE.Vector3(...CAMERA_TARGETS.room.pos));
  const startLook = useRef(new THREE.Vector3(...CAMERA_TARGETS.room.look));
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_TARGETS.room.pos));
  const desiredLook = useRef(new THREE.Vector3(...CAMERA_TARGETS.room.look));
  const glideTime = useRef(CAMERA_GLIDE_SECONDS);
  const settledRef = useRef(true);

  useEffect(() => {
    startPos.current.copy(camera.position);
    startLook.current.copy(targetLook.current);
    glideTime.current = 0;

    if (reducedMotion) {
      const preset = CAMERA_TARGETS[focus];
      camera.position.set(...preset.pos);
      targetLook.current.set(...preset.look);
      camera.lookAt(targetLook.current);
      glideTime.current = CAMERA_GLIDE_SECONDS;
      settledRef.current = true;
      onSettledChange(focus, true);
    } else {
      settledRef.current = false;
      onSettledChange(focus, false);
    }
  }, [focus, reducedMotion, onSettledChange, camera]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const preset = CAMERA_TARGETS[focus];
    const px = focus === "room" && !reducedMotion ? pointer.x * 0.1 : 0;
    const py = focus === "room" && !reducedMotion ? pointer.y * 0.045 : 0;

    desiredPos.current.set(preset.pos[0] + px, preset.pos[1] + py, preset.pos[2]);
    desiredLook.current.set(preset.look[0] + px * 0.12, preset.look[1] + py * 0.08, preset.look[2]);

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      targetLook.current.copy(desiredLook.current);
      camera.lookAt(targetLook.current);
      return;
    }

    if (glideTime.current < CAMERA_GLIDE_SECONDS) {
      glideTime.current = Math.min(CAMERA_GLIDE_SECONDS, glideTime.current + delta);
      const t = glideTime.current / CAMERA_GLIDE_SECONDS;
      const eased = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(startPos.current, desiredPos.current, eased);
      targetLook.current.lerpVectors(startLook.current, desiredLook.current, eased);

      if (t >= 1 && !settledRef.current) {
        settledRef.current = true;
        onSettledChange(focus, true);
      }
    } else if (focus === "room") {
      const k = 1 - Math.exp(-8 * delta);
      camera.position.lerp(desiredPos.current, k);
      targetLook.current.lerp(desiredLook.current, k);
    }

    camera.lookAt(targetLook.current);
  });

  return null;
}

function FairyLights({ lampColor, reducedMotion }: { lampColor: string; reducedMotion: boolean }) {
  const points = useMemo(
    () => [
      new THREE.Vector3(-3.1, 3.25, -2.06),
      new THREE.Vector3(-1.95, 3.02, -2.02),
      new THREE.Vector3(-0.75, 3.2, -2.04),
      new THREE.Vector3(0.42, 3.05, -2.02),
      new THREE.Vector3(1.55, 3.22, -2.04),
      new THREE.Vector3(2.85, 3.08, -2.06),
    ],
    [],
  );

  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);
  const wireGeo = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.008, 6, false), [curve]);
  const bulbs = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    for (let i = 1; i <= 11; i++) {
      arr.push(curve.getPoint(i / 12));
    }
    return arr;
  }, [curve]);

  const groupRef = useRef<THREE.Group>(null);
  useEffect(() => {
    return () => {
      wireGeo.dispose();
    };
  }, [wireGeo]);

  useEffect(() => {
    if (!reducedMotion || !groupRef.current) return;
    groupRef.current.children.forEach((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.emissiveIntensity = 1.2;
      }
    });
  }, [reducedMotion]);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.emissiveIntensity = 1.15 + Math.sin(t * 1.4 + idx * 0.9) * 0.25;
      }
    });
  });

  return (
    <group>
      <mesh geometry={wireGeo}>
        <meshStandardMaterial color="#2a1d19" roughness={0.9} />
      </mesh>
      {/* Brass wall hooks anchoring the string ends */}
      {[points[0], points[points.length - 1]].map((p, i) => (
        <mesh key={i} position={[p.x, p.y, -2.14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.14, 10]} />
          <meshStandardMaterial color={ROOM_FINISH.brassDark} metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      <group ref={groupRef}>
        {bulbs.map((p, i) => (
          <mesh key={i} position={[p.x, p.y - 0.03, p.z]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial
              color="#fff0cc"
              emissive={lampColor}
              emissiveIntensity={1.2}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function MusicNoteShape({
  index,
  color,
  playing,
  reducedMotion,
}: {
  index: number;
  color: string;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const headMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const stemMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const flagMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!ref.current) return;
    if (!playing || reducedMotion) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const phase = ((state.clock.elapsedTime * 0.28 + index * 0.34) % 1 + 1) % 1;
    const xBase = -0.14 + index * 0.14;
    const y = 0.14 + phase * 0.56;
    const x = xBase + Math.sin(phase * Math.PI * 2 + index) * 0.05;
    const z = Math.cos(phase * Math.PI * 2 + index * 1.4) * 0.03;
    const alpha = Math.sin(phase * Math.PI) * 0.85;
    const scale = 0.65 + phase * 0.38;

    ref.current.position.set(x, y, z);
    ref.current.rotation.z = Math.sin(phase * Math.PI * 2) * 0.18;
    ref.current.scale.setScalar(scale);

    for (const mat of [headMatRef.current, stemMatRef.current, flagMatRef.current]) {
      if (mat) mat.opacity = alpha;
    }
  });

  return (
    <group ref={ref} visible={false}>
      <mesh position={[0, 0, 0]} scale={[1.25, 0.9, 0.7]} rotation={[0, 0, 0.3]}>
        <sphereGeometry args={[0.032, 10, 10]} />
        <meshStandardMaterial
          ref={headMatRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh position={[0.032, 0.072, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.145, 6]} />
        <meshStandardMaterial
          ref={stemMatRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh position={[0.058, 0.125, 0]} rotation={[0, 0, -0.55]}>
        <boxGeometry args={[0.06, 0.016, 0.012]} />
        <meshStandardMaterial
          ref={flagMatRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}

function Turntable3D({
  playing,
  nowPlayingArtUrl,
  lampColor,
  reducedMotion,
  active,
  onSelect,
  onHover,
}: {
  playing: boolean;
  nowPlayingArtUrl?: string;
  lampColor: string;
  reducedMotion: boolean;
  active: boolean;
  onSelect: () => void;
  onHover: (label: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);
  const recordRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);
  const labelTex = useCorsTexture(nowPlayingArtUrl);

  const clearHover = () => {
    if (!hoveredRef.current) return;
    hoveredRef.current = false;
    setHovered(false);
    setPointerCursor(false);
    onHover(null);
  };

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (recordRef.current && playing && !reducedMotion) {
      recordRef.current.rotation.y -= delta * 1.4;
    }
    if (armRef.current) {
      const targetAngle = playing ? -0.34 : 0.12;
      armRef.current.rotation.y = reducedMotion
        ? targetAngle
        : THREE.MathUtils.lerp(armRef.current.rotation.y, targetAngle, 1 - Math.exp(-5 * delta));
    }
  });

  const glowIntensity = hovered || active ? 0.34 : playing ? 0.12 : 0;

  useEffect(() => {
    if (active && hoveredRef.current) {
      hoveredRef.current = false;
      setHovered(false);
      setPointerCursor(false);
      onHover(null);
    }
  }, [active, onHover]);

  useEffect(() => {
    return () => {
      if (hoveredRef.current) {
        hoveredRef.current = false;
        setPointerCursor(false);
      }
    };
  }, []);

  return (
    <group position={[-1.24, DESK_TOP_Y, -0.96]}>
      <Hitbox
        args={[1.18, 0.3, 0.94]}
        position={[0, 0.15, 0]}
        onOver={() => {
          hoveredRef.current = true;
          setHovered(true);
          setPointerCursor(true);
          onHover(nowPlayingArtUrl ? "now playing" : "turntable");
        }}
        onOut={clearHover}
        onClick={() => {
          clearHover();
          onSelect();
        }}
      />
      {/* 4 little brass feet */}
      {[
        [-0.44, 0.02, -0.34],
        [0.44, 0.02, -0.34],
        [-0.44, 0.02, 0.34],
        [0.44, 0.02, 0.34],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.032, 0.04, 12]} />
          <meshStandardMaterial color={ROOM_FINISH.brassDark} metalness={0.65} roughness={0.35} />
        </mesh>
      ))}

      {/* Rounded wood plinth */}
      <RoundedBox args={[1.08, 0.1, 0.84]} radius={0.025} smoothness={4} position={[0, 0.088, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color={ROOM_FINISH.turntableBody}
          emissive={lampColor}
          emissiveIntensity={glowIntensity * 0.6}
          roughness={0.6}
        />
      </RoundedBox>
      <RoundedBox args={[1.02, 0.022, 0.78]} radius={0.01} smoothness={3} position={[0, 0.138, 0]} receiveShadow>
        <meshStandardMaterial
          color={ROOM_FINISH.turntableTop}
          emissive={lampColor}
          emissiveIntensity={glowIntensity * 0.4}
          roughness={0.48}
        />
      </RoundedBox>

      {/* Aluminum platter */}
      <mesh position={[-0.1, 0.158, 0]} receiveShadow>
        <cylinderGeometry args={[0.34, 0.35, 0.024, 36]} />
        <meshStandardMaterial color={ROOM_FINISH.turntableTrim} metalness={0.45} roughness={0.35} />
      </mesh>

      {/* Spinning vinyl record + album-art center label */}
      <group ref={recordRef} position={[-0.1, 0.175, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.012, 40]} />
          <meshStandardMaterial color={ROOM_FINISH.vinylColor} roughness={0.28} metalness={0.25} />
        </mesh>
        {[0.28, 0.23, 0.18].map((r) => (
          <mesh key={r} position={[0, 0.007, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.0022, 6, 48]} />
            <meshStandardMaterial color="#3c3335" roughness={0.35} metalness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 0.008, 0]}>
          <cylinderGeometry args={[0.105, 0.105, 0.004, 32]} />
          <meshStandardMaterial
            key={labelTex?.uuid ?? "empty-label"}
            map={labelTex ?? undefined}
            color={labelTex ? "#ffffff" : ROOM_FINISH.vinylLabel}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.02, 12]} />
          <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.7} roughness={0.28} />
        </mesh>
      </group>

      {/* Pivoting tonearm */}
      <group ref={armRef} position={[0.36, 0.19, -0.24]}>
        <mesh position={[0, -0.02, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 0.06, 16]} />
          <meshStandardMaterial color={ROOM_FINISH.brassDark} metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[-0.08, 0.02, 0.18]} rotation={[Math.PI / 2, 0, 0.42]} castShadow>
          <cylinderGeometry args={[0.009, 0.011, 0.42, 8]} />
          <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[-0.17, 0.014, 0.37]} rotation={[0, -0.42, 0]}>
          <boxGeometry args={[0.042, 0.022, 0.062]} />
          <meshStandardMaterial color="#2c2426" roughness={0.5} />
        </mesh>
      </group>

      {/* Speed knob + status LED */}
      <mesh position={[0.38, 0.16, 0.25]}>
        <cylinderGeometry args={[0.028, 0.032, 0.03, 14]} />
        <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0.3, 0.155, 0.28]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial
          color={playing ? lampColor : "#5c4a46"}
          emissive={playing ? lampColor : "#000000"}
          emissiveIntensity={playing ? 1.8 : 0}
        />
      </mesh>

      {/* Floating 3D music notes when playing */}
      {[0, 1, 2].map((i) => (
        <MusicNoteShape
          key={i}
          index={i}
          color={lampColor}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 0 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
) {
  const iw = img.naturalWidth || size;
  const ih = img.naturalHeight || size;
  const scale = Math.max(size / iw, size / ih);
  const sw = size / scale;
  const sh = size / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, size, size);
}

function Computer3D({
  stats,
  theme,
  lampColor,
  active,
  onSelect,
  onHover,
}: {
  stats: Stats | null;
  theme: ThemePalette;
  lampColor: string;
  active: boolean;
  onSelect: () => void;
  onHover: (label: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);
  const [mediaTick, setMediaTick] = useState(0);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Re-draw preview once loaded webfonts (Fraunces/Nunito) and Spotify avatar
  // or cover images finish loading so the 3D glass matches ComputerPanel 1:1.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) setMediaTick((n) => n + 1);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!stats) return;
    const urls = [
      ...stats.topArtists.map((a) => a.imageUrl),
      ...stats.topTracks.map((t) => t.albumArtUrl),
    ].filter((u): u is string => Boolean(u));

    let cancelled = false;
    const pending: HTMLImageElement[] = [];
    for (const url of urls) {
      if (imgCacheRef.current.has(url)) continue;
      const img = new Image();
      img.crossOrigin = "anonymous";
      pending.push(img);
      img.onload = () => {
        if (cancelled) return;
        imgCacheRef.current.set(url, img);
        setMediaTick((n) => n + 1);
      };
      img.onerror = () => {};
      img.src = url;
    }

    return () => {
      cancelled = true;
      for (const img of pending) {
        img.onload = null;
        img.onerror = null;
      }
    };
  }, [stats]);

  const screenTex = useCanvasTexture(
    (ctx, w, h) => {
      const h1El = document.querySelector("h1");
      const displayFont = (h1El ? getComputedStyle(h1El).fontFamily : "") || "Georgia, serif";
      const bodyFont = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";

      // Exact mirror of .room-overlay-panel.is-3d-panel .crt-content in 3:2.
      const u = w * 0.0255;
      const padX = w * 0.055;
      const padY = w * 0.045;
      const contentW = w - padX * 2;

      ctx.fillStyle = "#14100f";
      ctx.fillRect(0, 0, w, h);

      // Draw scanlines and subtle vignette under content so headings, text, and
      // avatars match the bright foreground of .crt-content.
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      for (let sy = 0; sy < h; sy += 4) {
        ctx.fillRect(0, sy, w, 2);
      }
      const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, w * 0.64);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.45)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      ctx.textBaseline = "alphabetic";
      // Match CSS box layout exactly, including vertical margin collapse and
      // inherited line-height (1.4 on .crt-content, 1.1 on h2/h3).
      let y = padY;

      // h2: "your listening"
      const h2Size = 1.7 * u;
      const h2LineH = h2Size * 1.1;
      const h2MarginB = h2Size * 0.5;
      ctx.font = `600 ${h2Size}px ${displayFont}`;
      ctx.fillStyle = theme.lamp;
      ctx.fillText("your listening", padX, y + h2LineH * 0.5 + h2Size * 0.31);
      y += h2LineH;

      if (!stats) {
        y += h2MarginB;
        ctx.font = `400 ${u}px ${bodyFont}`;
        ctx.fillStyle = "#cbb6a8";
        ctx.fillText("booting…", padX, y + u * 1.02);
      } else if (stats.minutes === 0) {
        y += h2MarginB;
        ctx.font = `400 ${u}px ${bodyFont}`;
        ctx.fillStyle = "#cbb6a8";
        ctx.fillText("no plays over 30s yet. put a record on.", padX, y + u * 1.02);
      } else {
        // .crt-metric collapses margin-top (0.3 * 1.1u) with h2 margin-bottom
        const metricSize = 1.1 * u;
        const numSize = 2.8 * metricSize;
        const numLineH = numSize * 1.4;
        y += Math.max(h2MarginB, 0.3 * metricSize);

        ctx.font = `400 ${numSize}px ${displayFont}`;
        ctx.fillStyle = theme.lamp;
        const numText = String(stats.minutes);
        const metricBaseline = y + numLineH * 0.72;
        ctx.fillText(numText, padX, metricBaseline);
        const numW = ctx.measureText(numText).width;
        ctx.font = `400 ${metricSize}px ${bodyFont}`;
        ctx.fillStyle = "#cbb6a8";
        ctx.fillText(" minutes listened", padX + numW, metricBaseline);
        y += numLineH;

        const listU = 1.04 * u;
        const avatarSize = 2.4 * listU;
        const gap = 0.7 * listU;
        const rowPadY = 0.35 * listU;
        const barH = 0.4 * listU;
        const valSize = 0.9 * listU;
        const subSize = 0.85 * listU;
        const h3Size = 1.24 * u;
        const h3LineH = h3Size * 1.1;
        const h3MarginT = h3Size * 0.7;
        const h3MarginB = h3Size * 0.4;
        const ulMarginB = listU * 0.8;

        let pendingMarginB = 0.7 * metricSize;

        const drawSection = (
          heading: string,
          rows: {
            title: string;
            sub?: string;
            value: string;
            ratio: number;
            imgUrl: string | null;
            round: boolean;
          }[],
        ) => {
          y += Math.max(pendingMarginB, h3MarginT);
          ctx.font = `600 ${h3Size}px ${displayFont}`;
          ctx.fillStyle = "#f2e9dd";
          ctx.fillText(heading, padX, y + h3LineH * 0.5 + h3Size * 0.31);
          y += h3LineH + h3MarginB;

          for (const row of rows) {
            if (y > h) break;
            const bodyLine1H = listU * 1.4;
            const bodySubH = row.sub ? subSize * 1.4 + 0.15 * listU : 0;
            const textH = bodyLine1H + bodySubH + 0.15 * listU + barH;
            const rowContentH = Math.max(avatarSize, textH);
            const rowTop = y + rowPadY;

            // Avatar (round for artists, rounded square for tracks)
            const avatarY = rowTop + (rowContentH - avatarSize) / 2;
            ctx.save();
            drawRoundedRect(
              ctx,
              padX,
              avatarY,
              avatarSize,
              avatarSize,
              row.round ? avatarSize / 2 : 4 * (w / 715),
            );
            ctx.clip();
            const cached = row.imgUrl ? imgCacheRef.current.get(row.imgUrl) : null;
            if (cached) {
              drawCoverImage(ctx, cached, padX, avatarY, avatarSize);
            } else {
              ctx.fillStyle = "#3d2f38";
              ctx.fillRect(padX, avatarY, avatarSize, avatarSize);
            }
            ctx.restore();

            // Value text (right-aligned)
            ctx.font = `400 ${valSize}px ${bodyFont}`;
            ctx.fillStyle = "#cbb6a8";
            const valW = ctx.measureText(row.value).width;
            const valX = padX + contentW - valW;
            ctx.fillText(row.value, valX, rowTop + rowContentH / 2 + valSize * 0.32);

            // Body (title, optional sub, gradient bar)
            const bodyX = padX + avatarSize + gap;
            const bodyW = Math.max(20, valX - gap - bodyX);
            let by = rowTop + (rowContentH - textH) / 2;

            ctx.font = `400 ${listU}px ${bodyFont}`;
            ctx.fillStyle = "#f2e9dd";
            ctx.fillText(
              fitText(ctx, row.title.toLowerCase(), bodyW),
              bodyX,
              by + bodyLine1H * 0.5 + listU * 0.32,
            );
            by += bodyLine1H + 0.15 * listU;

            if (row.sub) {
              ctx.font = `400 ${subSize}px ${bodyFont}`;
              ctx.fillStyle = "#cbb6a8";
              ctx.fillText(
                fitText(ctx, row.sub.toLowerCase(), bodyW),
                bodyX,
                by + subSize * 0.7 + subSize * 0.32,
              );
              by += subSize * 1.4 + 0.15 * listU;
            }

            // Progress bar
            ctx.fillStyle = "rgba(127, 174, 158, 0.15)";
            drawRoundedRect(ctx, bodyX, by, bodyW, barH, barH / 2);
            ctx.fill();

            const fillW = Math.max(0, Math.min(bodyW, bodyW * row.ratio));
            if (fillW > 0) {
              const grad = ctx.createLinearGradient(bodyX, 0, bodyX + fillW, 0);
              grad.addColorStop(0, "#e8a552");
              grad.addColorStop(1, "#cf8a86");
              ctx.fillStyle = grad;
              drawRoundedRect(ctx, bodyX, by, fillW, barH, barH / 2);
              ctx.fill();
            }

            y = rowTop + rowContentH + rowPadY + 1;

            // Hairline row divider
            ctx.fillStyle = "rgba(127, 174, 158, 0.18)";
            ctx.fillRect(padX, y - 1, contentW, 1);
          }

          pendingMarginB = ulMarginB;
        };

        const maxArtistMin = Math.max(1, ...stats.topArtists.map((a) => a.minutes));
        const maxTrackPlays = Math.max(1, ...stats.topTracks.map((t) => t.plays));

        drawSection(
          "top artists",
          stats.topArtists.map((a) => ({
            title: a.artist,
            value: `${a.minutes}m`,
            ratio: a.minutes / maxArtistMin,
            imgUrl: a.imageUrl,
            round: true,
          })),
        );
        drawSection(
          "top tracks",
          stats.topTracks.map((t) => ({
            title: t.title,
            sub: t.artist,
            value: `${t.plays}${t.plays === 1 ? " play" : " plays"}`,
            ratio: t.plays / maxTrackPlays,
            imgUrl: t.albumArtUrl,
            round: false,
          })),
        );
      }
    },
    768,
    512,
    [stats, theme.lamp, mediaTick],
  );

  const glowIntensity = hovered || active ? 0.28 : 0;

  useEffect(() => {
    if (active && hoveredRef.current) {
      hoveredRef.current = false;
      setHovered(false);
      setPointerCursor(false);
      onHover(null);
    }
  }, [active, onHover]);

  useEffect(() => {
    return () => {
      if (hoveredRef.current) {
        hoveredRef.current = false;
        setPointerCursor(false);
      }
    };
  }, []);

  const handleOver = () => {
    hoveredRef.current = true;
    setHovered(true);
    setPointerCursor(true);
    onHover("stats");
  };
  const handleOut = () => {
    if (!hoveredRef.current) return;
    hoveredRef.current = false;
    setHovered(false);
    setPointerCursor(false);
    onHover(null);
  };
  const handleClick = () => {
    handleOut();
    onSelect();
  };

  return (
    <group>
      {/* Solid hitboxes for monitor and keyboard/mouse */}
      <Hitbox args={[1.24, 0.98, 0.8]} position={[1.14, DESK_TOP_Y + 0.5, -1.16]} onOver={handleOver} onOut={handleOut} onClick={handleClick} />
      <Hitbox args={[1.2, 0.14, 0.44]} position={[1.18, DESK_MAT_Y + 0.06, -0.58]} onOver={handleOver} onOut={handleOut} onClick={handleClick} />
      {/* CRT monitor assembly */}
      <group position={[1.14, DESK_TOP_Y, -1.16]}>
        {/* Swivel base */}
        <RoundedBox args={[0.68, 0.06, 0.56]} radius={0.02} smoothness={3} position={[0, 0.03, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={ROOM_FINISH.crtShadow} roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, 0.085, -0.02]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.07, 20]} />
          <meshStandardMaterial color={ROOM_FINISH.crtBezel} roughness={0.6} />
        </mesh>

        {/* Rounded warm CRT body */}
        <RoundedBox args={[1.16, 0.86, 0.72]} radius={0.09} smoothness={5} position={[0, 0.52, -0.02]} castShadow receiveShadow>
          <meshStandardMaterial
            color={ROOM_FINISH.crtCase}
            emissive={lampColor}
            emissiveIntensity={glowIntensity * 0.45}
            roughness={0.55}
          />
        </RoundedBox>
        {/* Front recessed bezel */}
        <RoundedBox args={[0.98, 0.68, 0.06]} radius={0.045} smoothness={4} position={[0, 0.54, 0.32]}>
          <meshStandardMaterial color={ROOM_FINISH.crtBezel} roughness={0.58} />
        </RoundedBox>

        {/* Glowing live canvas CRT screen (unlit material avoids specular hotspot glare) */}
        <mesh position={[0, 0.54, 0.355]}>
          <planeGeometry args={[0.84, 0.56]} />
          <meshBasicMaterial map={screenTex} toneMapped={false} />
        </mesh>

        {/* Power LED + chin badge */}
        <mesh position={[0.37, 0.16, 0.345]}>
          <sphereGeometry args={[0.015, 10, 10]} />
          <meshStandardMaterial color="#7fae9e" emissive="#7fae9e" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[-0.28, 0.16, 0.342]}>
          <boxGeometry args={[0.26, 0.016, 0.01]} />
          <meshStandardMaterial color={ROOM_FINISH.crtShadow} roughness={0.7} />
        </mesh>
      </group>

      {/* Retro mechanical keyboard sitting on desk mat */}
      <group position={[0.98, DESK_MAT_Y, -0.58]} rotation={[0.07, -0.02, 0]}>
        <RoundedBox args={[0.92, 0.048, 0.34]} radius={0.015} smoothness={3} position={[0, 0.024, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={ROOM_FINISH.crtBezel} roughness={0.6} />
        </RoundedBox>
        {Array.from({ length: 4 }).map((_, row) =>
          Array.from({ length: 11 }).map((__, col) => {
            const x = -0.37 + col * 0.074;
            const z = -0.105 + row * 0.068;
            const isAccent = (row === 0 && col === 10) || (row === 3 && (col === 0 || col === 10));
            return (
              <RoundedBox
                key={`${row}-${col}`}
                args={[0.056, 0.026, 0.05]}
                radius={0.008}
                smoothness={2}
                position={[x, 0.053, z]}
                castShadow
              >
                <meshStandardMaterial color={isAccent ? theme.spines[0] : ROOM_FINISH.crtCase} roughness={0.55} />
              </RoundedBox>
            );
          }),
        )}
      </group>

      {/* Rounded retro mouse */}
      <group position={[1.68, DESK_MAT_Y, -0.56]} rotation={[0, -0.12, 0]}>
        <RoundedBox args={[0.145, 0.058, 0.23]} radius={0.03} smoothness={4} position={[0, 0.029, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={ROOM_FINISH.crtCase} roughness={0.48} />
        </RoundedBox>
        <mesh position={[0, 0.06, -0.04]}>
          <boxGeometry args={[0.02, 0.015, 0.048]} />
          <meshStandardMaterial color={ROOM_FINISH.crtShadow} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function Shelf3D({
  theme,
  lampColor,
  active,
  onSelect,
  onHover,
}: {
  theme: ThemePalette;
  lampColor: string;
  active: boolean;
  onSelect: () => void;
  onHover: (label: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);

  const items = useMemo(
    () => [
      { x: -0.45, h: 0.42, w: 0.075, tilt: 0.06, c: theme.spines[0] },
      { x: -0.35, h: 0.46, w: 0.06, tilt: 0.02, c: theme.spines[1] },
      { x: -0.27, h: 0.39, w: 0.07, tilt: -0.03, c: theme.spines[2] },
      { x: -0.17, h: 0.47, w: 0.065, tilt: 0, c: theme.spines[4] },
      { x: -0.08, h: 0.43, w: 0.08, tilt: 0.04, c: theme.spines[3] },
      { x: 0.04, h: 0.46, w: 0.07, tilt: 0, c: theme.spines[1] },
      { x: 0.14, h: 0.38, w: 0.065, tilt: -0.04, c: theme.spines[0] },
      { x: 0.23, h: 0.45, w: 0.072, tilt: 0.01, c: theme.spines[2] },
      { x: 0.35, h: 0.41, w: 0.085, tilt: 0.12, c: theme.spines[3] },
      { x: 0.48, h: 0.44, w: 0.062, tilt: 0, c: theme.spines[4] },
    ],
    [theme.spines],
  );

  useEffect(() => {
    if (active && hoveredRef.current) {
      hoveredRef.current = false;
      setHovered(false);
      setPointerCursor(false);
      onHover(null);
    }
  }, [active, onHover]);

  useEffect(() => {
    return () => {
      if (hoveredRef.current) {
        hoveredRef.current = false;
        setPointerCursor(false);
      }
    };
  }, []);

  const handleOver = () => {
    hoveredRef.current = true;
    setHovered(true);
    setPointerCursor(true);
    onHover("shelf");
  };
  const handleOut = () => {
    if (!hoveredRef.current) return;
    hoveredRef.current = false;
    setHovered(false);
    setPointerCursor(false);
    onHover(null);
  };
  const handleClick = () => {
    handleOut();
    onSelect();
  };

  return (
    <group position={[0.35, SHELF_TOP_Y, -1.96]}>
      {/* Tight hitboxes flush with books and plank so end collectibles stay unobstructed */}
      <Hitbox args={[1.18, 0.54, 0.36]} position={[0.01, 0.25, 0.01]} onOver={handleOver} onOut={handleOut} onClick={handleClick} />
      <Hitbox args={[2.06, 0.07, 0.36]} position={[0, -0.035, 0]} onOver={handleOver} onOut={handleOut} onClick={handleClick} />
      {/* Wood shelf plank + brass brackets */}
      <RoundedBox args={[2.06, 0.065, 0.36]} radius={0.016} smoothness={3} position={[0, -0.032, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color={theme.woodMid}
          emissive={lampColor}
          emissiveIntensity={hovered || active ? 0.24 : 0}
          roughness={0.62}
        />
      </RoundedBox>
      {[-0.78, 0.78].map((x) => (
        <RoundedBox key={x} args={[0.06, 0.2, 0.24]} radius={0.01} smoothness={2} position={[x, -0.14, -0.05]} castShadow>
          <meshStandardMaterial color={theme.woodShadow} roughness={0.68} />
        </RoundedBox>
      ))}

      {/* Vinyl records and books */}
      {items.map((item, i) => (
        <RoundedBox
          key={i}
          args={[item.w, item.h, 0.27]}
          radius={0.008}
          smoothness={2}
          position={[item.x, item.h / 2, 0.01]}
          rotation={[0, 0, item.tilt]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={item.c}
            emissive={lampColor}
            emissiveIntensity={hovered || active ? 0.16 : 0}
            roughness={0.65}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function AlbumSleeve3D({
  position,
  rotationZ,
  title,
  artist,
  artUrl,
  playable,
  lampColor,
  onPlay,
  onHover,
}: {
  position: [number, number, number];
  rotationZ: number;
  title: string;
  artist: string;
  artUrl: string;
  playable: boolean;
  lampColor: string;
  onPlay: () => void;
  onHover: (label: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);
  const tex = useCorsTexture(artUrl);

  const clearHover = () => {
    if (!hoveredRef.current) return;
    hoveredRef.current = false;
    setHovered(false);
    setPointerCursor(false);
    onHover(null);
  };

  useEffect(() => {
    if (!playable && hoveredRef.current) {
      hoveredRef.current = false;
      setHovered(false);
      setPointerCursor(false);
      onHover(null);
    }
  }, [playable, onHover]);

  useEffect(() => {
    return () => {
      if (hoveredRef.current) {
        hoveredRef.current = false;
        setPointerCursor(false);
      }
    };
  }, []);

  return (
    <group position={position}>
      <Hitbox
        args={[0.46, 0.46, 0.1]}
        onOver={() => {
          if (!playable) return;
          hoveredRef.current = true;
          setHovered(true);
          setPointerCursor(true);
          onHover(`play ${title} by ${artist}`);
        }}
        onOut={clearHover}
        onClick={() => {
          clearHover();
          if (playable) onPlay();
        }}
      />
      <group position={[0, hovered ? 0.03 : 0, 0]} rotation={[0, 0, hovered ? 0 : rotationZ]}>
        <RoundedBox args={[0.42, 0.42, 0.03]} radius={0.01} smoothness={2} castShadow>
          <meshStandardMaterial
            color="#241c20"
            emissive={lampColor}
            emissiveIntensity={hovered ? 0.25 : 0}
            roughness={0.5}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.38, 0.38]} />
          <meshStandardMaterial
            key={tex?.uuid ?? "empty-sleeve"}
            map={tex ?? undefined}
            color={tex ? "#ffffff" : "#4a3a44"}
            roughness={0.48}
          />
        </mesh>
      </group>
    </group>
  );
}

function Poster3D({
  artUrl,
  label,
  lampColor,
  active,
  onSelect,
  onHover,
}: {
  artUrl: string;
  label: string | null;
  lampColor: string;
  active: boolean;
  onSelect: () => void;
  onHover: (label: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);
  const tex = useCorsTexture(artUrl);

  const clearHover = () => {
    if (!hoveredRef.current) return;
    hoveredRef.current = false;
    setHovered(false);
    setPointerCursor(false);
    onHover(null);
  };

  const captionTex = useCanvasTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#1c1618";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f2e9dd";
      ctx.font = "600 28px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const text = (label ?? "top artist").toLowerCase();
      ctx.fillText(text.length > 22 ? `${text.slice(0, 21)}…` : text, w / 2, h / 2);
    },
    320,
    56,
    [label],
  );

  useEffect(() => {
    if (active && hoveredRef.current) {
      hoveredRef.current = false;
      setHovered(false);
      setPointerCursor(false);
      onHover(null);
    }
  }, [active, onHover]);

  useEffect(() => {
    return () => {
      if (hoveredRef.current) {
        hoveredRef.current = false;
        setPointerCursor(false);
      }
    };
  }, []);

  return (
    <group position={[0.18, 1.82, -2.14]}>
      <Hitbox
        args={[0.6, 0.78, 0.08]}
        onOver={() => {
          hoveredRef.current = true;
          setHovered(true);
          setPointerCursor(true);
          onHover(label ? `poster: ${label}` : "poster");
        }}
        onOut={clearHover}
        onClick={() => {
          clearHover();
          onSelect();
        }}
      />
      <group rotation={[0, 0, hovered || active ? 0 : -0.025]}>
      {/* Print backing */}
      <mesh castShadow>
        <boxGeometry args={[0.56, 0.74, 0.012]} />
        <meshStandardMaterial
          color="#1c1618"
          emissive={lampColor}
          emissiveIntensity={hovered && !active ? 0.1 : 0}
          roughness={0.8}
        />
      </mesh>
      {/* Top artist cover image */}
      <mesh position={[0, 0.055, 0.008]}>
        <planeGeometry args={[0.52, 0.59]} />
        <meshStandardMaterial
          key={tex?.uuid ?? "empty-poster"}
          map={tex ?? undefined}
          color={tex ? "#ffffff" : "#4a3a44"}
          roughness={0.62}
        />
      </mesh>
      {/* Caption strip */}
      <mesh position={[0, -0.305, 0.008]}>
        <planeGeometry args={[0.52, 0.1]} />
        <meshStandardMaterial map={captionTex} roughness={0.8} />
      </mesh>
      {/* Masking tape corners */}
      <mesh position={[-0.2, 0.365, 0.012]} rotation={[0, 0, 0.26]}>
        <boxGeometry args={[0.14, 0.045, 0.006]} />
        <meshStandardMaterial color="#ebd4ae" roughness={0.9} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.2, 0.365, 0.012]} rotation={[0, 0, -0.24]}>
        <boxGeometry args={[0.14, 0.045, 0.006]} />
        <meshStandardMaterial color="#ebd4ae" roughness={0.9} transparent opacity={0.85} />
      </mesh>
      </group>
    </group>
  );
}

function Collectible3D({
  item,
  selected,
  lampColor,
  onSelect,
  onHover,
}: {
  item: Collectible;
  selected: boolean;
  lampColor: string;
  onSelect: () => void;
  onHover: (label: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);

  const placement: Record<Collectible["slot"], [number, number, number]> = {
    "shelf-left": [-0.42, SHELF_TOP_Y + 0.01, -1.94],
    "shelf-right": [1.14, SHELF_TOP_Y + 0.01, -1.94],
    desk: [-0.42, DESK_MAT_Y, -0.58],
    floor: [-0.26, DESK_TOP_Y, -1.42],
    wall: [2.04, 2.08, -2.13],
    window: [-1.42, SILL_TOP_Y, -1.94],
  };

  const clearHover = () => {
    if (!hoveredRef.current) return;
    hoveredRef.current = false;
    setHovered(false);
    setPointerCursor(false);
    onHover(null);
  };

  useEffect(() => {
    return () => {
      if (hoveredRef.current) {
        hoveredRef.current = false;
        setPointerCursor(false);
      }
    };
  }, []);

  const pos = placement[item.slot];
  const unlocked = item.unlocked;
  const matProps = {
    transparent: !unlocked,
    opacity: unlocked ? 1 : 0.42,
    emissive: unlocked || selected || hovered ? lampColor : "#000000",
    emissiveIntensity: selected || hovered ? 0.38 : unlocked ? 0.08 : 0,
  };

  const tint = (hex: string) => (unlocked ? hex : "#787072");

  const hitboxById: Record<string, { args: [number, number, number]; pos: [number, number, number] }> = {
    "first-spin": { args: [0.32, 0.24, 0.16], pos: [0, 0.1, 0] },
    "hour-club": { args: [0.24, 0.24, 0.22], pos: [0.02, 0.1, 0] },
    "deep-listener": { args: [0.36, 0.56, 0.36], pos: [0, 0.28, 0] },
    archivist: { args: [0.46, 0.46, 0.1], pos: [0, 0, 0] },
    "night-owl": { args: [0.3, 0.34, 0.3], pos: [0, 0.16, 0] },
    "genre-devotee": { args: [0.28, 0.3, 0.14], pos: [0, 0.14, 0] },
  };
  const hb = hitboxById[item.id] ?? { args: [0.3, 0.3, 0.2], pos: [0, 0.14, 0] };

  return (
    <group position={pos}>
      <Hitbox
        args={hb.args}
        position={hb.pos}
        onOver={() => {
          hoveredRef.current = true;
          setHovered(true);
          setPointerCursor(true);
          onHover(`${item.label} (${unlocked ? "unlocked" : `${item.progress}/${item.target} ${item.unit}`})`);
        }}
        onOut={clearHover}
        onClick={() => {
          clearHover();
          onSelect();
        }}
      />
      <group position={[0, hovered || selected ? 0.025 : 0, 0]} scale={hovered || selected ? 1.12 : 1}>
      {item.id === "first-spin" && (
        <group position={[0, 0.08, 0]}>
          <RoundedBox args={[0.24, 0.15, 0.055]} radius={0.014} smoothness={2} castShadow>
            <meshStandardMaterial color={tint("#c97a63")} roughness={0.55} {...matProps} />
          </RoundedBox>
          <mesh position={[0, 0.02, 0.03]}>
            <boxGeometry args={[0.18, 0.06, 0.008]} />
            <meshStandardMaterial color={tint("#f2e9dd")} roughness={0.8} {...matProps} />
          </mesh>
        </group>
      )}
      {item.id === "hour-club" && (
        <group>
          <mesh position={[0, 0.085, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.065, 0.17, 18]} />
            <meshStandardMaterial color={tint("#f2e9dd")} roughness={0.4} {...matProps} />
          </mesh>
          <mesh position={[0.078, 0.085, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.042, 0.012, 8, 16, Math.PI]} />
            <meshStandardMaterial color={tint("#f2e9dd")} roughness={0.4} {...matProps} />
          </mesh>
          <mesh position={[0, 0.155, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.014, 16]} />
            <meshStandardMaterial color={tint("#b5733f")} roughness={0.25} {...matProps} />
          </mesh>
        </group>
      )}
      {item.id === "deep-listener" && (
        <group>
          <mesh position={[0, 0.11, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.09, 0.22, 16]} />
            <meshStandardMaterial color={tint("#b97b5d")} roughness={0.72} {...matProps} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.132, 0.124, 0.04, 16]} />
            <meshStandardMaterial color={tint("#cf8f6f")} roughness={0.7} {...matProps} />
          </mesh>
          {[
            [-0.08, 0.34, 0.03, 0.55, 0.2, "#7fae9e"],
            [0.09, 0.36, -0.02, -0.5, -0.2, "#5e9484"],
            [0.0, 0.41, 0.06, 0.22, -0.5, "#9bc5b5"],
            [-0.04, 0.39, -0.08, -0.15, 0.52, "#70a393"],
          ].map(([x, y, z, rz, rx, color], i) => (
            <mesh
              key={i}
              position={[x as number, y as number, z as number]}
              rotation={[rx as number, 0, rz as number]}
              scale={[0.8, 1.5, 0.3]}
              castShadow
            >
              <sphereGeometry args={[0.085, 10, 10]} />
              <meshStandardMaterial color={tint(color as string)} roughness={0.62} {...matProps} />
            </mesh>
          ))}
        </group>
      )}
      {item.id === "archivist" && (
        <group>
          <RoundedBox args={[0.42, 0.42, 0.04]} radius={0.015} smoothness={2} castShadow>
            <meshStandardMaterial color={tint("#2b2129")} roughness={0.55} {...matProps} />
          </RoundedBox>
          <mesh position={[0, 0, 0.026]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.014, 28]} />
            <meshStandardMaterial color={tint("#e8b85a")} metalness={0.75} roughness={0.28} {...matProps} />
          </mesh>
          <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.008, 20]} />
            <meshStandardMaterial color={tint("#cf8a86")} roughness={0.5} {...matProps} />
          </mesh>
        </group>
      )}
      {item.id === "night-owl" && (
        <group>
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.095, 0.05, 16]} />
            <meshStandardMaterial color={tint("#8a6a4d")} roughness={0.6} {...matProps} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <sphereGeometry args={[0.115, 20, 20]} />
            <meshStandardMaterial
              color={tint("#f6e0a2")}
              emissive={unlocked ? "#f6c96c" : "#000000"}
              emissiveIntensity={unlocked ? 0.95 : 0}
              roughness={0.35}
              transparent={!unlocked}
              opacity={unlocked ? 1 : 0.42}
            />
          </mesh>
        </group>
      )}
      {item.id === "genre-devotee" && (
        <group position={[0, 0.13, 0]}>
          <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.095, 0.095, 0.03, 20]} />
            <meshStandardMaterial color={tint("#7fae9e")} roughness={0.5} {...matProps} />
          </mesh>
          <mesh position={[-0.035, -0.075, -0.01]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.045, 0.11, 0.016]} />
            <meshStandardMaterial color={tint("#cf8a86")} roughness={0.6} {...matProps} />
          </mesh>
          <mesh position={[0.035, -0.075, -0.01]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.045, 0.11, 0.016]} />
            <meshStandardMaterial color={tint("#cf8a86")} roughness={0.6} {...matProps} />
          </mesh>
        </group>
      )}
      </group>
    </group>
  );
}

const RoomContent = React.memo(function RoomContent({
  themeId,
  artColors,
  focus,
  playing,
  nowPlayingArtUrl,
  stats,
  collectibles,
  selectedCollectibleId,
  posterArt,
  posterLabel,
  wallTracks,
  playable,
  onFocus,
  onSelectCollectible,
  onPlayTrack,
  onHoverLabel,
  onSettledChange,
}: {
  themeId: RoomThemeId;
  artColors: ArtColors | null;
  focus: RoomFocus;
  playing: boolean;
  nowPlayingArtUrl?: string;
  stats: Stats | null;
  collectibles: Collectible[];
  selectedCollectibleId: string | null;
  posterArt: string | null;
  posterLabel: string | null;
  wallTracks: { id: string; title: string; artist: string; albumArtUrl: string | null }[];
  playable: boolean;
  onFocus: (f: RoomFocus) => void;
  onSelectCollectible: (id: string | null) => void;
  onPlayTrack: (id: string) => void;
  onHoverLabel: (label: string | null) => void;
  onSettledChange: (target: RoomFocus, settled: boolean) => void;
}) {
  const theme = THEME_3D[themeId] ?? THEME_3D.dusk;
  const lampColor = artColors?.lamp ?? theme.lamp;
  const reducedMotion = useReducedMotion();

  const floorTex = useCanvasTexture(
    (ctx, w, h) => {
      ctx.fillStyle = theme.floor;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = theme.floorStripe;
      ctx.lineWidth = 4;
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const offset = ((y / 64) % 2) * 128;
        for (let x = offset; x < w; x += 256) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 64);
          ctx.stroke();
        }
      }
    },
    512,
    512,
    [theme.floor, theme.floorStripe],
  );

  const skyTex = useCanvasTexture(
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, theme.skyTop);
      grad.addColorStop(0.54, theme.skyMid);
      grad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft twilight clouds
      ctx.fillStyle = theme.skyBottom;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(w * 0.28, h * 0.72, 95, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.72, h * 0.68, 110, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Glowing moon disc
      const glow = ctx.createRadialGradient(w * 0.74, h * 0.24, 6, w * 0.74, h * 0.24, 60);
      glow.addColorStop(0, "rgba(255,244,218,0.8)");
      glow.addColorStop(1, "rgba(255,244,218,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(w * 0.5, 0, w * 0.5, h * 0.55);
      ctx.fillStyle = "#fdf1d6";
      ctx.beginPath();
      ctx.arc(w * 0.74, h * 0.24, 24, 0, Math.PI * 2);
      ctx.fill();
    },
    256,
    256,
    [theme.skyTop, theme.skyMid, theme.skyBottom],
  );

  return (
    <>
      <color attach="background" args={[theme.bg]} />
      <fog attach="fog" args={[theme.bg, 8.5, 16]} />

      <CameraRig focus={focus} reducedMotion={reducedMotion} onSettledChange={onSettledChange} />

      {/* Warm dusk lighting rig */}
      <hemisphereLight args={[theme.ambient, theme.floor, 0.85]} />
      <ambientLight intensity={0.48} color={theme.ambient} />
      <directionalLight
        position={[-3.2, 4.4, 3.8]}
        intensity={0.85}
        color={theme.skyBottom}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={14}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-1.5}
        shadow-bias={-0.0005}
      />
      {/* Desk lamp warm pool */}
      <pointLight position={[-1.78, 1.82, -1.06]} intensity={3.2} distance={5.6} decay={2} color={lampColor} />
      {/* Subtle window rim fill */}
      <pointLight position={[-1.95, 2.2, -1.5]} intensity={1.9} distance={4.8} decay={2} color={theme.skyBottom} />
      {/* Soft warm bounce on the upper-right wall & sleeve ledge */}
      <pointLight position={[2.1, 2.75, 0.6]} intensity={2.2} distance={7.2} decay={2} color={theme.ambient} />
      {/* Soft CRT screen bounce */}
      <pointLight position={[1.14, 1.56, -0.55]} intensity={0.9} distance={2.5} decay={2} color="#7fae9e" />

      {/* Room shell */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10.5, 7.2]} />
        <meshStandardMaterial map={floorTex} roughness={0.86} />
      </mesh>
      {/* Back wall + wainscoting */}
      <mesh position={[0, 2.2, -2.2]} receiveShadow>
        <planeGeometry args={[10.5, 4.5]} />
        <meshStandardMaterial color={theme.wallTop} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.72, -2.185]} receiveShadow>
        <planeGeometry args={[10.5, 1.44]} />
        <meshStandardMaterial color={theme.wainscot} roughness={0.94} />
      </mesh>
      <mesh position={[0, 1.44, -2.17]}>
        <boxGeometry args={[10.5, 0.06, 0.04]} />
        <meshStandardMaterial color={theme.woodDark} roughness={0.75} />
      </mesh>
      {/* Side walls framing the cozy diorama */}
      <mesh position={[-3.85, 2.2, 0.4]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[5.4, 4.5]} />
        <meshStandardMaterial color={theme.wallBottom} roughness={0.92} />
      </mesh>
      <mesh position={[3.85, 2.2, 0.4]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[5.4, 4.5]} />
        <meshStandardMaterial color={theme.wallBottom} roughness={0.92} />
      </mesh>

      {/* Cozy woven rug */}
      <RoundedBox args={[3.4, 0.03, 1.9]} radius={0.015} smoothness={2} position={[-0.2, 0.015, 0.2]} receiveShadow>
        <meshStandardMaterial color={theme.rug} roughness={0.96} />
      </RoundedBox>
      <mesh position={[-0.2, 0.032, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.75, 48]} />
        <meshStandardMaterial color={theme.rugTrim} roughness={0.95} transparent opacity={0.45} />
      </mesh>

      {/* Dusk window + curtains */}
      <group position={[-1.95, 2.24, -2.15]}>
        <mesh position={[0, 0, 0.005]}>
          <planeGeometry args={[1.38, 1.38]} />
          <meshStandardMaterial map={skyTex} emissiveMap={skyTex} emissive="#ffffff" emissiveIntensity={0.42} />
        </mesh>
        {/* Outer wood frame */}
        <mesh position={[0, 0.72, 0.04]} castShadow>
          <boxGeometry args={[1.54, 0.1, 0.1]} />
          <meshStandardMaterial color={theme.woodDark} roughness={0.72} />
        </mesh>
        <mesh position={[-0.72, 0, 0.04]} castShadow>
          <boxGeometry args={[0.1, 1.48, 0.1]} />
          <meshStandardMaterial color={theme.woodDark} roughness={0.72} />
        </mesh>
        <mesh position={[0.72, 0, 0.04]} castShadow>
          <boxGeometry args={[0.1, 1.48, 0.1]} />
          <meshStandardMaterial color={theme.woodDark} roughness={0.72} />
        </mesh>
        {/* Cross mullions */}
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[0.045, 1.38, 0.04]} />
          <meshStandardMaterial color={theme.woodDark} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[1.38, 0.045, 0.04]} />
          <meshStandardMaterial color={theme.woodDark} roughness={0.72} />
        </mesh>
        {/* Windowsill */}
        <RoundedBox args={[1.76, 0.09, 0.34]} radius={0.02} smoothness={3} position={[0, -0.76, 0.12]} castShadow receiveShadow>
          <meshStandardMaterial color={theme.woodMid} roughness={0.65} />
        </RoundedBox>
        {/* Curtain rod + finials + pleated draped curtains */}
        <mesh position={[0, 0.86, 0.13]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 2.04, 12]} />
          <meshStandardMaterial color={theme.woodShadow} roughness={0.68} />
        </mesh>
        {[-1.04, 1.04].map((x) => (
          <mesh key={x} position={[x, 0.86, 0.13]}>
            <sphereGeometry args={[0.052, 12, 12]} />
            <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.65} roughness={0.32} />
          </mesh>
        ))}
        {/* Left pleated folds */}
        <RoundedBox args={[0.19, 1.66, 0.1]} radius={0.06} smoothness={3} position={[-0.88, 0.02, 0.12]} rotation={[0, 0, 0.035]} castShadow>
          <meshStandardMaterial color={theme.curtain} roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.16, 1.64, 0.12]} radius={0.06} smoothness={3} position={[-0.75, 0.01, 0.14]} rotation={[0, 0, 0.015]} castShadow>
          <meshStandardMaterial color={theme.curtain} roughness={0.94} />
        </RoundedBox>
        {/* Right pleated folds */}
        <RoundedBox args={[0.19, 1.66, 0.1]} radius={0.06} smoothness={3} position={[0.88, 0.02, 0.12]} rotation={[0, 0, -0.035]} castShadow>
          <meshStandardMaterial color={theme.curtain} roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.16, 1.64, 0.12]} radius={0.06} smoothness={3} position={[0.75, 0.01, 0.14]} rotation={[0, 0, -0.015]} castShadow>
          <meshStandardMaterial color={theme.curtain} roughness={0.94} />
        </RoundedBox>
      </group>

      {/* Fairy lights across upper wall */}
      <FairyLights lampColor={lampColor} reducedMotion={reducedMotion} />

      {/* Corkboard with pinned notes */}
      <group position={[-0.56, 1.82, -2.14]}>
        <RoundedBox args={[0.7, 0.56, 0.04]} radius={0.015} smoothness={2} castShadow>
          <meshStandardMaterial color={theme.woodDark} roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[0.62, 0.48, 0.014]} />
          <meshStandardMaterial color={theme.cork} roughness={0.95} />
        </mesh>
        {[
          [-0.2, 0.1, 0.08, "#f3e2bf"],
          [0.18, 0.08, -0.09, "#ebd0c7"],
          [0.02, -0.11, 0.04, "#dfe8e2"],
        ].map(([x, y, rz, color], i) => (
          <group key={i} position={[x as number, y as number, 0.034]} rotation={[0, 0, rz as number]}>
            <mesh>
              <boxGeometry args={[0.2, 0.18, 0.008]} />
              <meshStandardMaterial color={color as string} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.065, 0.01]}>
              <sphereGeometry args={[0.016, 10, 10]} />
              <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Study desk */}
      <group position={[0, 0, -1.0]}>
        {/* Rounded wood tabletop */}
        <RoundedBox args={[4.9, 0.12, 1.65]} radius={0.04} smoothness={4} position={[0, 1.0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={theme.deskTop} roughness={0.6} />
        </RoundedBox>
        {/* 4 warm wood legs */}
        {[
          [-2.2, 0.48, -0.62],
          [2.2, 0.48, -0.62],
          [-2.2, 0.48, 0.62],
          [2.2, 0.48, 0.62],
        ].map(([x, y, z], i) => (
          <RoundedBox key={i} args={[0.14, 0.96, 0.14]} radius={0.03} smoothness={2} position={[x, y, z]} castShadow receiveShadow>
            <meshStandardMaterial color={theme.woodDark} roughness={0.7} />
          </RoundedBox>
        ))}
        {/* Rear apron panel */}
        <mesh position={[0, 0.72, -0.58]} receiveShadow>
          <boxGeometry args={[4.3, 0.42, 0.06]} />
          <meshStandardMaterial color={theme.woodShadow} roughness={0.78} />
        </mesh>
        {/* Felt desk mat on right side under keyboard/mouse */}
        <RoundedBox args={[2.55, 0.018, 0.96]} radius={0.01} smoothness={2} position={[0.78, DESK_TOP_Y + 0.008, 0.18]} receiveShadow>
          <meshStandardMaterial color={theme.deskMat} roughness={0.96} />
        </RoundedBox>
      </group>

      {/* Warm brass desk lamp */}
      <group position={[-1.98, DESK_TOP_Y, -1.32]}>
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.2, 0.06, 20]} />
          <meshStandardMaterial color={ROOM_FINISH.brassDark} metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0.04, 0.36, 0.04]} rotation={[0.15, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.022, 0.026, 0.66, 12]} />
          <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.75} roughness={0.28} />
        </mesh>
        <group position={[0.18, 0.68, 0.14]} rotation={[0.3, 0, -0.62]}>
          <mesh castShadow>
            <coneGeometry args={[0.24, 0.22, 24, 1, true]} />
            <meshStandardMaterial color={ROOM_FINISH.brass} metalness={0.55} roughness={0.32} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshStandardMaterial color="#fff3cf" emissive={lampColor} emissiveIntensity={1.3} />
          </mesh>
        </group>
      </group>

      {/* Stacked study notebooks */}
      <group position={[-1.98, DESK_TOP_Y, -0.56]}>
        <RoundedBox args={[0.42, 0.055, 0.3]} radius={0.01} smoothness={2} position={[0, 0.028, 0]} rotation={[0, 0.18, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={theme.spines[1]} roughness={0.82} />
        </RoundedBox>
        <RoundedBox args={[0.38, 0.048, 0.27]} radius={0.01} smoothness={2} position={[0.02, 0.08, -0.02]} rotation={[0, -0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={theme.spines[0]} roughness={0.82} />
        </RoundedBox>
      </group>

      {/* Bookshelf speaker on right edge of desk */}
      <group position={[2.08, DESK_TOP_Y, -1.16]} rotation={[0, -0.22, 0]}>
        <RoundedBox args={[0.36, 0.56, 0.34]} radius={0.025} smoothness={3} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={theme.woodDark} roughness={0.62} />
        </RoundedBox>
        <mesh position={[0, 0.19, 0.172]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.02, 24]} />
          <meshStandardMaterial color="#21191a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.19, 0.185]}>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshStandardMaterial color={ROOM_FINISH.brassDark} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.42, 0.172]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.02, 20]} />
          <meshStandardMaterial color="#21191a" roughness={0.5} />
        </mesh>
      </group>

      {/* Over-ear headphones resting behind the desk mat */}
      <group position={[0.18, DESK_TOP_Y, -1.26]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.16, 0.024, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#3c2f33" roughness={0.65} />
        </mesh>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 16]} />
            <meshStandardMaterial color={theme.curtain} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Floor vinyl crate beside left desk leg for cozy foreground depth */}
      <group position={[-2.2, 0, -0.15]} rotation={[0, 0.25, 0]}>
        <RoundedBox args={[0.56, 0.42, 0.48]} radius={0.015} smoothness={2} position={[0, 0.21, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={theme.woodDark} roughness={0.75} />
        </RoundedBox>
        {[-0.15, -0.06, 0.04, 0.14].map((x, i) => (
          <mesh key={i} position={[x, 0.38, 0]} rotation={[0, 0, -0.08 + i * 0.05]} castShadow>
            <boxGeometry args={[0.032, 0.38, 0.38]} />
            <meshStandardMaterial color={theme.spines[i % theme.spines.length]} roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Upper-right album sleeve ledge */}
      <RoundedBox args={[1.18, 0.05, 0.2]} radius={0.012} smoothness={2} position={[2.04, 2.58, -2.06]} castShadow receiveShadow>
        <meshStandardMaterial color={theme.woodMid} roughness={0.65} />
      </RoundedBox>
      {wallTracks.map((track, idx) =>
        track.albumArtUrl ? (
          <AlbumSleeve3D
            key={track.id}
            position={[idx === 0 ? 1.78 : 2.3, 2.82, -2.08]}
            rotationZ={idx === 0 ? 0.04 : -0.045}
            title={track.title}
            artist={track.artist}
            artUrl={track.albumArtUrl}
            playable={playable}
            lampColor={lampColor}
            onPlay={() => onPlayTrack(track.id)}
            onHover={onHoverLabel}
          />
        ) : null,
      )}

      {/* Personal top-artist poster */}
      {posterArt && (
        <Poster3D
          artUrl={posterArt}
          label={posterLabel}
          lampColor={lampColor}
          active={focus === "poster"}
          onSelect={() => onFocus("poster")}
          onHover={onHoverLabel}
        />
      )}

      {/* Hero interactive objects */}
      <Turntable3D
        playing={playing}
        nowPlayingArtUrl={nowPlayingArtUrl}
        lampColor={lampColor}
        reducedMotion={reducedMotion}
        active={focus === "turntable"}
        onSelect={() => onFocus("turntable")}
        onHover={onHoverLabel}
      />

      <Computer3D
        stats={stats}
        theme={theme}
        lampColor={lampColor}
        active={focus === "computer"}
        onSelect={() => onFocus("computer")}
        onHover={onHoverLabel}
      />

      <Shelf3D
        theme={theme}
        lampColor={lampColor}
        active={focus === "shelf"}
        onSelect={() => onFocus("shelf")}
        onHover={onHoverLabel}
      />

      {/* Collectibles on real surfaces */}
      {collectibles.map((item) => (
        <Collectible3D
          key={item.id}
          item={item}
          selected={selectedCollectibleId === item.id}
          lampColor={lampColor}
          onSelect={() => onSelectCollectible(selectedCollectibleId === item.id ? null : item.id)}
          onHover={onHoverLabel}
        />
      ))}
    </>
  );
});

class WebGLErrorBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function WebGLContextGuard({ onFallback }: { onFallback: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onFallback();
    };
    canvas.addEventListener("webglcontextlost", handleLost, false);
    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost, false);
    };
  }, [gl, onFallback]);
  return null;
}

export default function RoomScene3D({
  themeId,
  artColors,
  focus,
  playing,
  nowPlayingArtUrl,
  stats,
  collectibles,
  selectedCollectibleId,
  posterArt,
  posterLabel,
  wallTracks,
  playable,
  onFocus,
  onSelectCollectible,
  onPlayTrack,
  onFallback,
  onCameraSettled,
}: {
  themeId: RoomThemeId;
  artColors: ArtColors | null;
  focus: RoomFocus;
  playing: boolean;
  nowPlayingArtUrl?: string;
  stats: Stats | null;
  collectibles: Collectible[];
  selectedCollectibleId: string | null;
  posterArt: string | null;
  posterLabel: string | null;
  wallTracks: { id: string; title: string; artist: string; albumArtUrl: string | null }[];
  playable: boolean;
  onFocus: (f: RoomFocus) => void;
  onSelectCollectible: (id: string | null) => void;
  onPlayTrack: (id: string) => void;
  onFallback: () => void;
  onCameraSettled?: (focus: RoomFocus, settled: boolean) => void;
}) {
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  const handleSettledChange = React.useCallback(
    (target: RoomFocus, nextSettled: boolean) => {
      onCameraSettled?.(target, nextSettled);
    },
    [onCameraSettled],
  );

  useEffect(() => {
    setHoverLabel(null);
    document.body.style.cursor = "";
  }, [focus]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <WebGLErrorBoundary onError={onFallback}>
      <div className="room-3d-canvas" aria-hidden>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: CAMERA_TARGETS.room.pos, fov: 35, near: 0.1, far: 40 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        >
          <WebGLContextGuard onFallback={onFallback} />
          <RoomContent
            themeId={themeId}
            artColors={artColors}
            focus={focus}
            playing={playing}
            nowPlayingArtUrl={nowPlayingArtUrl}
            stats={stats}
            collectibles={collectibles}
            selectedCollectibleId={selectedCollectibleId}
            posterArt={posterArt}
            posterLabel={posterLabel}
            wallTracks={wallTracks}
            playable={playable}
            onFocus={onFocus}
            onSelectCollectible={onSelectCollectible}
            onPlayTrack={onPlayTrack}
            onHoverLabel={setHoverLabel}
            onSettledChange={handleSettledChange}
          />
        </Canvas>
      </div>
      {focus === "room" && hoverLabel && !selectedCollectibleId && (
        <div className="room-hover-pill" aria-hidden>
          {hoverLabel}
        </div>
      )}
    </WebGLErrorBoundary>
  );
}
