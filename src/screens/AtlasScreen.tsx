import { useMemo } from 'react';
import { MUSCLE_BY_ID, REGIONS, REGION_BY_ID, roman, type View } from '../data/anatomy';
import { ChevronLeft, ChevronRight, Check, Safety } from '../components/Icons';
import { Plate, legendOrder } from '../components/Plate';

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
}

const VIEW_LABEL: Record<View, string> = { frente: 'Vista anterior', costas: 'Vista posterior' };

export function AtlasScreen(p: Props) {
  const region = p.regionId ? REGION_BY_ID[p.regionId] : null;
  const view = region ? region.view : p.view;
  const selected = useMemo(() => new Set(p.selection), [p.selection]);
  const plateNo = region ? REGIONS.indexOf(region) + 3 : view === 'frente' ? 1 : 2;

  const legend = region ? legendOrder(region) : [];
  const allOn = legend.length > 0 && legend.every((m) => selected.has(m.id));

  const regions = REGIONS.filter((r) => r.view === view);

  return (
    <>
      <header className="topbar">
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
            <h1 className="topbar__title">Alívio</h1>
            <div className="segmented" role="group" aria-label="Lado do corpo">
              <button type="button" aria-pressed={view === 'frente'} onClick={() => p.onView('frente')}>
                Frente
              </button>
              <button type="button" aria-pressed={view === 'costas'} onClick={() => p.onView('costas')}>
                Costas
              </button>
            </div>
          </>
        )}
        <button type="button" className="icon-btn" aria-label="Segurança e sinais de alerta" onClick={p.onSafety}>
          <Safety size={22} />
        </button>
      </header>

      <main className={`atlas${region ? ' atlas--region' : ''}`}>
        <div className="plate-wrap">
          <div className="plate-caption" aria-hidden="true">
            <span>Prancha {roman(plateNo)}</span>
            <span>{VIEW_LABEL[view]}</span>
          </div>
          <Plate
            view={view}
            focus={region}
            selected={selected}
            onToggle={p.onToggle}
            onPickRegion={p.onRegion}
            label={
              region
                ? `Músculos da região ${region.name}, numerados como na lista abaixo.`
                : `Corpo humano, ${VIEW_LABEL[view].toLowerCase()}. Toque numa região ou use a lista de regiões.`
            }
          />
        </div>

        {region ? (
          <section className="legend" aria-labelledby="legend-title">
            <div className="legend__head">
              <h2 className="legend__title" id="legend-title">
                Músculos
              </h2>
              <button type="button" className="text-btn" onClick={() => p.onSetRegion(region.id, !allOn)}>
                {allOn ? 'Desmarcar todos' : 'Selecionar todos'}
              </button>
            </div>
            <ul className="legend-list">
              {legend.map((m, i) => (
                <li key={m.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected.has(m.id)}
                    className="legend-row"
                    onClick={() => p.onToggle(m.id)}
                  >
                    <span className="legend-num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span>
                      <span className="legend-name">{m.name}</span>
                      <span className="legend-tech">{m.technical}</span>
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
          <section className="region-index" aria-labelledby="regions-title">
            {p.selection.length === 0 && p.lastSelection.length > 0 && (
              <div className="resume">
                <span>
                  Da última vez: {p.lastSelection.map((id) => MUSCLE_BY_ID[id]?.name.toLowerCase()).filter(Boolean).slice(0, 3).join(', ')}
                  {p.lastSelection.length > 3 ? '…' : ''}
                </span>
                <button type="button" className="text-btn" onClick={p.onResume}>
                  Retomar
                </button>
              </div>
            )}
            <h2 className="section-title" id="regions-title">
              Regiões · {view === 'frente' ? 'frente' : 'costas'}
            </h2>
            <ul className="index-list">
              {regions.map((r) => {
                const count = legendOrder(r).filter((m) => selected.has(m.id)).length;
                return (
                  <li key={r.id}>
                    <button type="button" className="index-row" onClick={() => p.onRegion(r.id)}>
                      <span className="index-row__name">
                        {r.short}
                        <small>{r.name}</small>
                      </span>
                      {count > 0 && (
                        <span className="index-row__count">
                          {count} {count === 1 ? 'escolhido' : 'escolhidos'}
                        </span>
                      )}
                      <ChevronRight className="index-row__chev" size={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
