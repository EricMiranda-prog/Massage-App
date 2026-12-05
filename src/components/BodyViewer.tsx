import { useEffect, useRef, useState } from 'react';
import { REGIONS, type View } from '../data/anatomy';
import { getBodyScene, webglAvailable } from '../three/bodyScene';
import { legendOf } from '../lib/regions';

interface Props {
  facing: View;
  regionId: string | null;
  selected: Set<string>;
  inset: { right: number; bottom: number };
  onFacing: (v: View) => void;
  onPickRegion: (id: string) => void;
  onToggle: (id: string) => void;
}

// A prévia hospedada não serve .glb; ela usa a cópia em glTF JSON (VITE_MODEL_FILE).
const MODEL_URL = `${import.meta.env.BASE_URL}models/${import.meta.env.VITE_MODEL_FILE ?? 'corpo.glb'}`;
let loading: Promise<void> | null = null;

export function BodyViewer(p: Props) {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLElement>());
  const [progress, setProgress] = useState(() => (getBodyScene().ready ? 1 : 0));
  const [ready, setReady] = useState(() => getBodyScene().ready);
  const [failed, setFailed] = useState(() => !webglAvailable());
  const live = useRef(p);
  live.current = p;

  useEffect(() => {
    if (failed || !host.current) return;
    const scene = getBodyScene();
    scene.attach(host.current);
    scene.events = {
      onFacing: (v) => live.current.onFacing(v),
      onPickRegion: (id) => live.current.onPickRegion(id),
      onToggle: (id) => live.current.onToggle(id),
      onFrame: () => {
        const items: { el: HTMLElement; x: number; y: number; show: number; r: number }[] = [];
        for (const [key, el] of labels.current) {
          const [kind, id] = key.split('|');
          const view = kind === 'r' ? live.current.facing : (el.dataset.view as View);
          const pt = kind === 'r' ? scene.regionPoint(id) : scene.musclePoint(id);
          if (!pt) continue;
          const pr = scene.project(pt, view);
          items.push({ el, x: pr.x, y: pr.y, show: scene.flying ? 0 : pr.facing, r: kind === 'r' ? 18 : 18 });
        }
        // Afasta marcadores que caem um sobre o outro.
        for (let pass = 0; pass < 4; pass++) {
          for (let i = 0; i < items.length; i++) {
            for (let j = i + 1; j < items.length; j++) {
              const a = items[i];
              const b = items[j];
              if (!a.show || !b.show) continue;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const d = Math.hypot(dx, dy) || 0.01;
              const min = a.r + b.r;
              if (d >= min) continue;
              const push = (min - d) / 2;
              const ux = d > 0.02 ? dx / d : 0;
              const uy = d > 0.02 ? dy / d : 1;
              a.x -= ux * push;
              a.y -= uy * push;
              b.x += ux * push;
              b.y += uy * push;
            }
          }
        }
        for (const it of items) {
          it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px, 0)`;
          it.el.style.opacity = String(it.show);
          it.el.style.pointerEvents = it.show > 0.5 ? 'auto' : 'none';
        }
      },
    };
    if (!scene.ready) {
      loading ??= scene.load(MODEL_URL, setProgress);
      loading.then(
        () => {
          setProgress(1);
          setReady(true);
        },
        () => {
          loading = null;
          setFailed(true);
        },
      );
    }
    return () => {
      scene.events = {};
      scene.detach();
    };
  }, [failed]);

  const scene = getBodyScene();
  useEffect(() => scene.setSelected(p.selected), [scene, p.selected]);
  useEffect(() => scene.setInset(p.inset.right, p.inset.bottom), [scene, p.inset.right, p.inset.bottom]);
  useEffect(() => scene.setRegion(p.regionId), [scene, p.regionId, ready]);

  const register = (key: string) => (el: HTMLElement | null) => {
    if (el) labels.current.set(key, el);
    else labels.current.delete(key);
  };

  if (failed) {
    return (
      <div className="body3d body3d--failed">
        <p>
          Não foi possível mostrar o corpo em 3D neste aparelho. Escolha a região pela lista.
        </p>
      </div>
    );
  }

  const legend = p.regionId ? legendOf(p.regionId) : [];

  return (
    <div className="body3d" data-ready={ready}>
      <div ref={host} className="body3d__stage" />
      {!ready && (
        <div className="body3d__loading" role="status">
          <span>Carregando o corpo</span>
          <span className="meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
          </span>
          <span className="body3d__pct">{Math.round(progress * 100)}%</span>
        </div>
      )}
      {ready && (
        <div className="body3d__labels">
          {!p.regionId &&
            REGIONS.filter((r) => r.view === p.facing).map((r) => (
              <button
                key={r.id}
                ref={register(`r|${r.id}`)}
                type="button"
                className="pin pin--region"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => p.onPickRegion(r.id)}
              >
                {r.short}
              </button>
            ))}
          {legend.map((m, i) => (
            <button
              key={m.id}
              ref={register(`m|${m.id}`)}
              data-view={m.view}
              type="button"
              className="pin pin--muscle"
              data-on={p.selected.has(m.id)}
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => p.onToggle(m.id)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
