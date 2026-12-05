import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MUSCLE_BY_ID, REGIONS, REGION_BY_ID, type View } from '../data/anatomy';
import { ChevronLeft, Check, Safety } from '../components/Icons';
import { BodyViewer } from '../components/BodyViewer';
import { Tray } from '../components/Tray';
import { legendOf } from '../lib/regions';
import { getBodyScene } from '../three/bodyScene';

interface Props {
  view: View;
  onView: (v: View) => void;
  regionId: string | null;
  onRegion: (id: string) => void;
  onBack: () => void;
  onSafety: () => void;
  selection: string[];
  onToggle: (id: string) => void;
  onSetRegion: (regionId: string, on: boolean) => void;
  lastSelection: string[];
  onResume: () => void;
  onOpenRoutine: () => void;
  onClear: () => void;
}

const WIDE = '(min-width: 900px)';

/** Mede o painel que cobre o corpo, para a câmera centralizar no espaço livre. */
function useDockInset() {
  const ref = useRef<HTMLDivElement>(null);
  const [inset, setInset] = useState({ right: 0, bottom: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(WIDE);
    const measure = () => {
      const r = el.getBoundingClientRect();
      setInset(mq.matches ? { right: r.width + 24, bottom: 0 } : { right: 0, bottom: r.height });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    mq.addEventListener('change', measure);
    measure();
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', measure);
    };
  }, []);
  return [ref, inset] as const;
}

export function AtlasScreen(p: Props) {
  const region = p.regionId ? REGION_BY_ID[p.regionId] : null;
  const selected = useMemo(() => new Set(p.selection), [p.selection]);
  const [dock, inset] = useDockInset();
  const legend = region ? legendOf(region.id) : [];
  const allOn = legend.length > 0 && legend.every((m) => selected.has(m.id));
  const regions = REGIONS.filter((r) => r.view === p.view);

  // Ao voltar para o corpo inteiro, a câmera volta para o lado salvo.
  useEffect(() => {
    if (!p.regionId) getBodyScene().setRegion(null);
  }, [p.regionId]);

  const showSide = (v: View) => {
    p.onView(v);
    getBodyScene().showSide(v);
  };

  return (
    <div className={`atlas${region ? ' atlas--region' : ''}`}>
      <BodyViewer
        facing={region ? region.view : p.view}
        regionId={p.regionId}
        selected={selected}
        inset={inset}
        onFacing={(v) => !region && v !== p.view && p.onView(v)}
        onPickRegion={p.onRegion}
        onToggle={p.onToggle}
      />

      <header className="topbar topbar--float">
        {region ? (
          <>
            <button type="button" className="topbar__back" onClick={p.onBack}>
              <ChevronLeft size={22} />
              Corpo
            </button>
            <h1 className="topbar__title">{region.name}</h1>
          </>
        ) : (
          <>
            <h1 className="topbar__title topbar__brand">Alívio</h1>
            <div className="segmented" role="group" aria-label="Lado do corpo">
              <button type="button" aria-pressed={p.view === 'frente'} onClick={() => showSide('frente')}>
                Frente
              </button>
              <button type="button" aria-pressed={p.view === 'costas'} onClick={() => showSide('costas')}>
                Costas
              </button>
            </div>
          </>
        )}
        <button type="button" className="icon-btn" aria-label="Segurança e créditos" onClick={p.onSafety}>
          <Safety size={22} />
        </button>
      </header>


      <div className="dock" ref={dock}>
        {region ? (
          <section className="sheet" aria-labelledby="legend-title">
            <div className="sheet__head">
              <h2 className="sheet__title" id="legend-title">
                Músculos
              </h2>
              <button type="button" className="text-btn" onClick={() => p.onSetRegion(region.id, !allOn)}>
                {allOn ? 'Desmarcar todos' : 'Selecionar todos'}
              </button>
            </div>
            <ul className="muscle-list">
              {legend.map((m, i) => (
                <li key={m.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected.has(m.id)}
                    className="muscle-row"
                    onClick={() => p.onToggle(m.id)}
                  >
                    <span className="muscle-row__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="muscle-row__text">
                      <span className="muscle-row__name">{m.name}</span>
                      <span className="muscle-row__tech">{m.technical}</span>
                    </span>
                    <span className="check" aria-hidden="true">
                      <Check size={15} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <nav className="regions" aria-label={`Regiões · ${p.view}`}>
            {p.selection.length === 0 && p.lastSelection.length > 0 && (
              <div className="resume">
                <span>
                  Da última vez:{' '}
                  {p.lastSelection
                    .map((id) => MUSCLE_BY_ID[id]?.name.toLowerCase())
                    .filter(Boolean)
                    .slice(0, 3)
                    .join(', ')}
                  {p.lastSelection.length > 3 ? '…' : ''}
                </span>
                <button type="button" className="text-btn" onClick={p.onResume}>
                  Retomar
                </button>
              </div>
            )}
            <ul className="region-chips">
              {regions.map((r) => {
                const count = legendOf(r.id).filter((m) => selected.has(m.id)).length;
                return (
                  <li key={r.id}>
                    <button type="button" className="region-chip" onClick={() => p.onRegion(r.id)}>
                      {r.short}
                      {count > 0 && <span className="region-chip__count">{count}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
        <Tray selection={p.selection} onOpen={p.onOpenRoutine} onClear={p.onClear} />
      </div>
    </div>
  );
}
