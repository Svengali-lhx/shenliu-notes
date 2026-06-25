import { type CSSProperties, useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import "./GradientBlinds.css";

type GradientBlindsProps = {
  className?: string;
  dpr?: number;
  paused?: boolean;
  gradientColors?: string[];
  angle?: number;
  noise?: number;
  blindCount?: number;
  blindMinWidth?: number;
  mouseDampening?: number;
  mirrorGradient?: boolean;
  spotlightRadius?: number;
  spotlightSoftness?: number;
  spotlightOpacity?: number;
  distortAmount?: number;
  shineDirection?: "left" | "right";
  mixBlendMode?: string;
};

const MAX_COLORS = 8;

function hexToRgb(hex: string): [number, number, number] {
  const color = hex.replace("#", "").padEnd(6, "0");

  return [
    parseInt(color.slice(0, 2), 16) / 255,
    parseInt(color.slice(2, 4), 16) / 255,
    parseInt(color.slice(4, 6), 16) / 255,
  ];
}

function prepareStops(stops?: string[]) {
  const base = (stops?.length ? stops : ["#ffffff", "#d7d7d7"]).slice(
    0,
    MAX_COLORS,
  );

  if (base.length === 1) {
    base.push(base[0]);
  }

  while (base.length < MAX_COLORS) {
    base.push(base[base.length - 1]);
  }

  return {
    colors: base.map(hexToRgb),
    count: Math.max(2, Math.min(MAX_COLORS, stops?.length ?? 2)),
  };
}

function GradientBlinds({
  className = "",
  dpr,
  paused = false,
  gradientColors,
  angle = 20,
  noise = 0.28,
  blindCount = 18,
  blindMinWidth = 72,
  mouseDampening = 0.18,
  mirrorGradient = true,
  spotlightRadius = 0.62,
  spotlightSoftness = 1.2,
  spotlightOpacity = 0.8,
  distortAmount = 8,
  shineDirection = "left",
  mixBlendMode = "normal",
}: GradientBlindsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const programRef = useRef<Program | null>(null);
  const meshRef = useRef<Mesh<Triangle> | null>(null);
  const geometryRef = useRef<Triangle | null>(null);
  const mouseTargetRef = useRef<[number, number]>([0, 0]);
  const lastTimeRef = useRef(0);
  const firstResizeRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const renderer = new Renderer({
      dpr: dpr ?? Math.min(window.devicePixelRatio || 1, 1.5),
      alpha: true,
      antialias: true,
    });
    rendererRef.current = renderer;

    const gl = renderer.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    container.appendChild(canvas);

    const vertex = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

    const fragment = `
#ifdef GL_ES
precision mediump float;
#endif

uniform vec3 iResolution;
uniform vec2 iMouse;
uniform float iTime;
uniform float uAngle;
uniform float uNoise;
uniform float uBlindCount;
uniform float uSpotlightRadius;
uniform float uSpotlightSoftness;
uniform float uSpotlightOpacity;
uniform float uMirror;
uniform float uDistort;
uniform float uShineFlip;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec3 uColor4;
uniform vec3 uColor5;
uniform vec3 uColor6;
uniform vec3 uColor7;
uniform int uColorCount;
varying vec2 vUv;

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

vec2 rotate2D(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c) * p;
}

vec3 getGradientColor(float t) {
  float tt = clamp(t, 0.0, 1.0);
  int count = uColorCount;
  if (count < 2) count = 2;
  float scaled = tt * float(count - 1);
  float seg = floor(scaled);
  float f = fract(scaled);
  if (seg < 1.0) return mix(uColor0, uColor1, f);
  if (seg < 2.0 && count > 2) return mix(uColor1, uColor2, f);
  if (seg < 3.0 && count > 3) return mix(uColor2, uColor3, f);
  if (seg < 4.0 && count > 4) return mix(uColor3, uColor4, f);
  if (seg < 5.0 && count > 5) return mix(uColor4, uColor5, f);
  if (seg < 6.0 && count > 6) return mix(uColor5, uColor6, f);
  if (seg < 7.0 && count > 7) return mix(uColor6, uColor7, f);
  return uColor1;
}

void main() {
  vec2 uv0 = vUv;
  float aspect = iResolution.x / iResolution.y;
  vec2 p = uv0 * 2.0 - 1.0;
  p.x *= aspect;
  vec2 pr = rotate2D(p, uAngle);
  pr.x /= aspect;
  vec2 uv = pr * 0.5 + 0.5;
  vec2 uvMod = uv;
  if (uDistort > 0.0) {
    float w = 0.01 * uDistort;
    uvMod.x += sin(uvMod.y * 6.0 + iTime * 0.08) * w;
    uvMod.y += cos(uvMod.x * 6.0 + iTime * 0.06) * w;
  }
  float t = uvMod.x;
  if (uMirror > 0.5) {
    t = 1.0 - abs(1.0 - 2.0 * fract(t));
  }
  vec3 base = getGradientColor(t);
  vec2 offset = vec2(iMouse.x / iResolution.x, iMouse.y / iResolution.y);
  float d = length(uv0 - offset);
  float dn = d / max(uSpotlightRadius, 0.0001);
  float spot = (1.0 - 2.0 * pow(dn, uSpotlightSoftness)) * uSpotlightOpacity;
  float stripe = fract(uvMod.x * max(uBlindCount, 1.0));
  if (uShineFlip > 0.5) stripe = 1.0 - stripe;
  vec3 col = base + vec3(spot * 0.18) - vec3(stripe * 0.16);
  col += (rand(gl_FragCoord.xy + iTime) - 0.5) * uNoise;
  gl_FragColor = vec4(col, 1.0);
}
`;

    const { colors, count } = prepareStops(gradientColors);
    const uniforms = {
      iResolution: { value: [gl.drawingBufferWidth, gl.drawingBufferHeight, 1] },
      iMouse: { value: [0, 0] as [number, number] },
      iTime: { value: 0 },
      uAngle: { value: (angle * Math.PI) / 180 },
      uNoise: { value: noise },
      uBlindCount: { value: Math.max(1, blindCount) },
      uSpotlightRadius: { value: spotlightRadius },
      uSpotlightSoftness: { value: spotlightSoftness },
      uSpotlightOpacity: { value: spotlightOpacity },
      uMirror: { value: mirrorGradient ? 1 : 0 },
      uDistort: { value: distortAmount },
      uShineFlip: { value: shineDirection === "right" ? 1 : 0 },
      uColor0: { value: colors[0] },
      uColor1: { value: colors[1] },
      uColor2: { value: colors[2] },
      uColor3: { value: colors[3] },
      uColor4: { value: colors[4] },
      uColor5: { value: colors[5] },
      uColor6: { value: colors[6] },
      uColor7: { value: colors[7] },
      uColorCount: { value: count },
    };

    const program = new Program(gl, { vertex, fragment, uniforms });
    const geometry = new Triangle(gl);
    const mesh = new Mesh(gl, { geometry, program });
    programRef.current = program;
    geometryRef.current = geometry;
    meshRef.current = mesh;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height);
      uniforms.iResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight, 1];
      const maxByWidth = Math.max(1, Math.floor(rect.width / blindMinWidth));
      uniforms.uBlindCount.value = Math.max(1, Math.min(blindCount, maxByWidth));

      if (firstResizeRef.current) {
        firstResizeRef.current = false;
        const center: [number, number] = [gl.drawingBufferWidth / 2, gl.drawingBufferHeight / 2];
        uniforms.iMouse.value = center;
        mouseTargetRef.current = center;
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scale = renderer.dpr || 1;
      mouseTargetRef.current = [
        (event.clientX - rect.left) * scale,
        (rect.height - (event.clientY - rect.top)) * scale,
      ];
    };

    canvas.addEventListener("pointermove", onPointerMove);

    const loop = (time: number) => {
      rafRef.current = requestAnimationFrame(loop);
      uniforms.iTime.value = time * 0.001;
      if (mouseDampening > 0) {
        if (!lastTimeRef.current) lastTimeRef.current = time;
        const dt = (time - lastTimeRef.current) / 1000;
        lastTimeRef.current = time;
        const factor = Math.min(1, 1 - Math.exp(-dt / Math.max(0.0001, mouseDampening)));
        const target = mouseTargetRef.current;
        const current = uniforms.iMouse.value;
        current[0] += (target[0] - current[0]) * factor;
        current[1] += (target[1] - current[1]) * factor;
      }
      if (!paused && meshRef.current) renderer.render({ scene: meshRef.current });
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      if (canvas.parentElement === container) container.removeChild(canvas);
      programRef.current = null;
      geometryRef.current = null;
      meshRef.current = null;
      rendererRef.current = null;
    };
  }, [
    angle,
    blindCount,
    blindMinWidth,
    distortAmount,
    dpr,
    gradientColors,
    mirrorGradient,
    mouseDampening,
    noise,
    paused,
    shineDirection,
    spotlightOpacity,
    spotlightRadius,
    spotlightSoftness,
  ]);

  return (
    <div
      ref={containerRef}
      className={`gradient-blinds-container ${className}`}
      style={{ mixBlendMode: mixBlendMode as CSSProperties["mixBlendMode"] }}
    />
  );
}

export default GradientBlinds;
