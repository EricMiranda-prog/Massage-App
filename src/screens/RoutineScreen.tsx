import { useMemo, useState } from 'react';
import { MUSCLE_BY_ID } from '../data/anatomy';
import { techniquesFor, type Mode, type Technique } from '../data/techniques';
import { buildRoutine, formatMinutes, totalSeconds } from '../lib/routine';
import { Alert, ChevronLeft, Close, Safety } from '../components/Icons';
import { TechniqueEntry } from '../components/TechniqueEntry';

interface Props {
  selection: string[];
  onRemove: (id: string) => void;
  favorites: string[];
  onFavorite: (id: string) => void;
  onBack: () => void;
  onSafety: () => void;
  onPlay: (ids: string[]) => void;
}

type Filter = 'all' | Mode;

function coverage(t: Technique, sel: Set<string>) {
  return t.muscles.filter((m) => sel.has(m)).length;
}

export function RoutineScreen(p: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const selected = useMemo(() => new Set(p.selection), [p.selection]);

  const all = useMemo(
    () =>
      techniquesFor(p.selection).sort(
        (a, b) =>
          Number(p.favorites.includes(b.id)) - Number(p.favorites.includes(a.id)) ||
          coverage(b, selected) - coverage(a, selected) ||
          (a.mode === b.mode ? 0 : a.mode === 'self' ? -1 : 1),
      ),
    [p.selection, p.favorites, selected],
  );
  const list = filter === 'all' ? all : all.filter((t) => t.mode === filter);

  const selfRoutine = useMemo(() => buildRoutine(p.selection, 'self', p.favorites), [p.selection, p.favorites]);
  const partnerRoutine = useMemo(() => buildRoutine(p.selection, 'partner', p.favorites), [p.selection, p.favorites]);
  const minutes = (r: Technique[]) => formatMinutes(r.reduce((s, t) => s + totalSeconds(t), 0));

  const n = p.selection.length;

  return (
    <>
      <header className="topbar">
        <button type="button" className="topbar__back" onClick={p.onBack}>
          <ChevronLeft size={22} />
          Corpo
        </button>
        <h1 className="topbar__title">Massagens</h1>
        <button type="button" className="icon-btn" aria-label="Segurança e sinais de alerta" onClick={p.onSafety}>
          <Safety size={22} />
        </button>
      </header>

      <main className="page">
        {n === 0 ? (
          <div className="empty">
            <p>Nenhum músculo escolhido ainda.</p>
            <p className="empty__action">
              <button type="button" className="btn-primary" onClick={p.onBack}>
                Escolher no corpo
              </button>
            </p>
          </div>
        ) : (
          <>
            <h2 className="page__title">
              Para {n} {n === 1 ? 'músculo' : 'músculos'}
            </h2>
            <ul className="chips" aria-label="Músculos escolhidos">
              {p.selection.map((id) => (
                <li key={id} className="chip">
                  {MUSCLE_BY_ID[id].name}
                  <button type="button" aria-label={`Tirar ${MUSCLE_BY_ID[id].name}`} onClick={() => p.onRemove(id)}>
                    <Close size={14} />
                  </button>
                </li>
              ))}
            </ul>

            <div className="alert-strip" role="note">
              <Alert size={18} />
              <p>
                Dor após queda, perna inchada e quente, dormência que se espalha ou febre: não massageie.{' '}
                <button type="button" className="inline-link" onClick={p.onSafety}>
                  Ver sinais de alerta
                </button>
              </p>
            </div>

            <section className="guided" aria-labelledby="guided-title">
              <h2 className="section-title" id="guided-title">
                Rotina guiada
              </h2>
              <div className="guided__row">
                <button
                  type="button"
                  className="guided-btn guided-btn--self"
                  onClick={() => p.onPlay(selfRoutine.map((t) => t.id))}
                >
                  <span className="guided-btn__label">Fazer em mim</span>
                  <span className="guided-btn__meta">
                    {selfRoutine.length} {selfRoutine.length === 1 ? 'técnica' : 'técnicas'} · {minutes(selfRoutine)}
                  </span>
                </button>
                <button
                  type="button"
                  className="guided-btn guided-btn--partner"
                  onClick={() => p.onPlay(partnerRoutine.map((t) => t.id))}
                >
                  <span className="guided-btn__label">Fazer em outra pessoa</span>
                  <span className="guided-btn__meta">
                    {partnerRoutine.length} {partnerRoutine.length === 1 ? 'técnica' : 'técnicas'} · {minutes(partnerRoutine)}
                  </span>
                </button>
              </div>
            </section>

            <div className="filter" role="group" aria-label="Filtrar técnicas">
              {(
                [
                  ['all', `Todas (${all.length})`],
                  ['self', 'Em mim'],
                  ['partner', 'Em outra pessoa'],
                ] as [Filter, string][]
              ).map(([f, label]) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {label}
                </button>
              ))}
            </div>

            <ul className="entries">
              {list.map((t) => (
                <TechniqueEntry
                  key={t.id}
                  technique={t}
                  selected={selected}
                  favorite={p.favorites.includes(t.id)}
                  onFavorite={() => p.onFavorite(t.id)}
                  onStart={() => p.onPlay([t.id])}
                />
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}
