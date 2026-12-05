import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BODY_HALF,
  BODY_HALF_CLOSED,
  MUSCLES,
  PLATE_H,
  PLATE_W,
  REGIONS,
  mirrorPath,
  mirrorRect,
  musclesOf,
  type Muscle,
  type Region,
  type View,
} from '../data/anatomy';

type Box = [number, number, number, number];

interface Props {
  view: View;
  focus: Region | null;
  selected: Set<string>;
  onToggle: (muscleId: string) => void;
  onPickRegion: (regionId: string) => void;
  label: string;
}

const FULL: Box = [0, 0, PLATE_W, PLATE_H];
const ZOOM_MS = 520;

function fit([x, y, w, h]: Box, aspect: number): Box {
  if (w / h < aspect) {
    const nw = h * aspect;
    return [x - (nw - w) / 2, y, nw, h];
  }
  const nh = w / aspect;
  return [x, y - (nh - h) / 2, w, nh];
}

function focusBox(region: Region): Box {
  const [x, y, w, h] = region.box;
  const pad = Math.max(w, h) * 0.06;
  const gutter = Math.max(56, w * 0.6);
  return [x - pad, y - pad, w + pad * 2 + gutter, h + pad * 2];
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Distribui os números da legenda sem sobreposição, perto da altura de cada músculo. */
function layoutTags(muscles: Muscle[], top: number, bottom: number, gap: number) {
  const sorted = [...muscles].sort((a, b) => a.anchor[1] - b.anchor[1]);
  const ys = sorted.map((m) => m.anchor[1]);
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap);
  const overflow = ys.length ? ys[ys.length - 1] - bottom : 0;
  if (overflow > 0) {
    ys[ys.length - 1] -= overflow;
    for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gap);
  }
  if (ys.length && ys[0] < top) {
    const shift = top - ys[0];
    for (let i = 0; i < ys.length; i++) ys[i] += shift;
  }
  return sorted.map((m, i) => ({ muscle: m, y: ys[i] }));
}

export function Plate({ view, focus, selected, onToggle, onPickRegion, label }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 360, h: 520 });
  const aspect = size.w / size.h;

  const target = useMemo(() => fit(focus ? focusBox(focus) : FULL, aspect), [focus, aspect]);
  const [vb, setVb] = useState<Box>(target);
  const [settled, setSettled] = useState(true);
  const vbRef = useRef(vb);
  vbRef.current = vb;

  useLayoutEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const from = vbRef.current;
    const same = from.every((v, i) => Math.abs(v - target[i]) < 0.01);
    if (same) {
      setSettled(true);
      return;
    }
    if (prefersReducedMotion()) {
      setVb(target);
      setSettled(true);
      return;
    }
    setSettled(false);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ZOOM_MS);
      const k = easeOutExpo(t);
      setVb(from.map((v, i) => v + (target[i] - v) * k) as Box);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setSettled(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const viewMuscles = useMemo(() => MUSCLES.filter((m) => m.view === view), [view]);
  const viewRegions = useMemo(() => REGIONS.filter((r) => r.view === view), [view]);
  const regionMuscles = useMemo(() => (focus ? musclesOf(focus.id) : []), [focus]);

  // Escala da prancha-alvo: unidades do desenho por pixel de tela.
  const unit = target[2] / size.w;
  const angles = useMemo(() => {
    const set = new Set<number>();
    for (const m of viewMuscles) {
      set.add(m.fiber);
      set.add(180 - m.fiber);
    }
    return [...set];
  }, [viewMuscles]);

  const tags = useMemo(() => {
    if (!focus) return [];
    const [x, y, w, h] = focus.box;
    const numX = x + w + Math.max(56, w * 0.6) * 0.55;
    return layoutTags(regionMuscles, y + 14 * unit, y + h - 14 * unit, 34 * unit).map((t, i) => ({
      ...t,
      n: i + 1,
      x: numX,
    }));
  }, [focus, regionMuscles, unit]);

  const numberOf = useMemo(() => new Map(tags.map((t) => [t.muscle.id, t.n])), [tags]);

  return (
    <svg
      ref={svgRef}
      className="plate"
      viewBox={vb.join(' ')}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={`body-${view}`}>
          <path d={BODY_HALF_CLOSED} />
          <path d={mirrorPath(BODY_HALF_CLOSED)} />
        </clipPath>
        {angles.map((a) => (
          <pattern
            key={a}
            id={`fiber-${a}`}
            width="2.6"
            height="2.6"
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${a})`}
          >
            <line x1="0" y1="1.3" x2="2.6" y2="1.3" stroke="var(--ink)" strokeWidth="0.32" strokeOpacity="0.42" />
          </pattern>
        ))}
      </defs>

      {/* Silhueta */}
      <g>
        <path d={BODY_HALF_CLOSED} fill="var(--flesh)" />
        <path d={mirrorPath(BODY_HALF_CLOSED)} fill="var(--flesh)" />
        {view === 'costas' ? (
          <path
            d="M 200 132 L 200 486"
            stroke="var(--ink)"
            strokeOpacity="0.35"
            strokeDasharray="5 4"
            vectorEffect="non-scaling-stroke"
          />
        ) : (
          <path
            d="M 197 420 C 197 416 203 416 203 420 C 203 424 197 424 197 420 Z"
            fill="none"
            stroke="var(--ink)"
            strokeOpacity="0.45"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </g>

      {/* Músculos */}
      {viewMuscles.map((m) => {
        const inFocus = focus ? m.region === focus.id : false;
        const state = focus ? (inFocus ? 'active' : 'context') : 'map';
        const isSel = selected.has(m.id);
        return (
          <g
            key={m.id}
            className="m"
            data-state={state}
            data-selected={isSel}
            onClick={inFocus ? () => onToggle(m.id) : undefined}
            style={{ pointerEvents: inFocus ? 'auto' : 'none' }}
          >
            {[m.d, mirrorPath(m.d)].map((d, side) => (
              <g key={side}>
                <path className="m-wash" d={d} strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
                <path className="m-hatch" d={d} fill={`url(#fiber-${side === 0 ? m.fiber : 180 - m.fiber})`} />
              </g>
            ))}
          </g>
        );
      })}

      <path
        d={BODY_HALF}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />
      <path
        d={mirrorPath(BODY_HALF)}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />

      {/* Áreas de toque no mapa do corpo inteiro */}
      {!focus && (
        <g clipPath={`url(#body-${view})`} aria-hidden="true">
          {viewRegions.flatMap((r) =>
            r.zones.flatMap((z, i) => {
              const rects = [z, mirrorRect(z)];
              return rects.map(([x, y, w, h], s) => (
                <rect
                  key={`${r.id}-${i}-${s}`}
                  className="zone"
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  onClick={() => onPickRegion(r.id)}
                  onPointerEnter={(e) => e.currentTarget.parentElement
                    ?.querySelectorAll(`[data-region="${r.id}"]`)
                    .forEach((el) => el.setAttribute('data-hover', 'true'))}
                  onPointerLeave={(e) => e.currentTarget.parentElement
                    ?.querySelectorAll(`[data-region="${r.id}"]`)
                    .forEach((el) => el.setAttribute('data-hover', 'false'))}
                  data-region={r.id}
                />
              ));
            }),
          )}
        </g>
      )}

      {/* Linhas-guia e números da prancha */}
      {focus && (
        <g aria-hidden="true">
          {tags.map((t, i) => {
            const [ax, ay] = t.muscle.anchor;
            const r = 11 * unit;
            const ex = t.x - r;
            const len = Math.hypot(ex - ax, t.y - ay);
            const isSel = selected.has(t.muscle.id);
            return (
              <g key={t.muscle.id}>
                <line
                  className="leader"
                  x1={ax}
                  y1={ay}
                  x2={ex}
                  y2={t.y}
                  strokeWidth={1 * unit}
                  strokeDasharray={len}
                  strokeDashoffset={settled ? 0 : len}
                  style={{
                    transition: settled ? `stroke-dashoffset 420ms var(--ease-out) ${i * 45}ms` : 'none',
                  }}
                />
                <circle
                  className="leader-dot"
                  cx={ax}
                  cy={ay}
                  r={2.2 * unit}
                  style={{ opacity: settled ? 1 : 0, transition: `opacity 200ms ${i * 45}ms` }}
                />
                <g
                  className="tag"
                  data-selected={isSel}
                  onClick={() => onToggle(t.muscle.id)}
                  style={{
                    opacity: settled ? 1 : 0,
                    transition: settled ? `opacity 240ms var(--ease-out) ${i * 45 + 200}ms` : 'none',
                  }}
                >
                  <circle cx={t.x} cy={t.y} r={r} strokeWidth={1 * unit} />
                  <text x={t.x} y={t.y} fontSize={12.5 * unit}>
                    {numberOf.get(t.muscle.id)}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}

/** Numeração da legenda, igual à usada na prancha. */
export function legendOrder(region: Region): Muscle[] {
  return [...musclesOf(region.id)].sort((a, b) => a.anchor[1] - b.anchor[1]);
}
