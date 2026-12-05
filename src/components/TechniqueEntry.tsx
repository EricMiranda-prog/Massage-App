import { MUSCLE_BY_ID } from '../data/anatomy';
import { SOURCES } from '../data/sources';
import { INTENSITY_LABEL, MODE_LABEL, type Technique } from '../data/techniques';
import { formatDose } from '../lib/routine';
import { Alert, ChevronRight, Play, Star } from './Icons';

interface Props {
  technique: Technique;
  selected: Set<string>;
  favorite: boolean;
  onFavorite: () => void;
  onStart: () => void;
}

export function Dose({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="dose" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <i key={i} data-on={i <= level} />
      ))}
    </span>
  );
}

export function TechniqueEntry({ technique: t, selected, favorite, onFavorite, onStart }: Props) {
  const covered = t.muscles.filter((m) => selected.has(m));
  const others = t.muscles.filter((m) => !selected.has(m));

  return (
    <li className="entry">
      <div className="entry__top">
        <div className="entry__titles">
          <h2 className="entry__title">{t.title}</h2>
          <div className="entry__meta">
            <span className={`mode-tag mode-tag--${t.mode}`}>{MODE_LABEL[t.mode]}</span>
            <span>{formatDose(t)}</span>
            <span>
              <Dose level={t.intensity} />
              {INTENSITY_LABEL[t.intensity]}
            </span>
            <span>{t.tool}</span>
          </div>
        </div>
        <button
          type="button"
          className="fav"
          aria-pressed={favorite}
          aria-label={favorite ? `Tirar “${t.title}” das favoritas` : `Salvar “${t.title}” nas favoritas`}
          onClick={onFavorite}
        >
          <Star filled={favorite} size={22} />
        </button>
      </div>

      <p className="entry__for">
        Para <b>{covered.map((m) => MUSCLE_BY_ID[m].name.toLowerCase()).join(', ')}</b>
        {others.length > 0 && (
          <>
            {' '}
            · também alcança {others.map((m) => MUSCLE_BY_ID[m].name.toLowerCase()).join(', ')}
          </>
        )}
      </p>

      <ul className="cautions entry__cautions" aria-label="Cuidados">
        {t.cautions.map((c) => (
          <li key={c}>
            <Alert size={16} />
            <span>{c}</span>
          </li>
        ))}
      </ul>

      <p className="entry__source">
        Fonte:{' '}
        {t.sources.map((id, i) => {
          const src = SOURCES[id];
          return (
            <span key={id}>
              {i > 0 && '; '}
              {src.url ? (
                <a href={src.url} target="_blank" rel="noreferrer">
                  {src.label}
                </a>
              ) : (
                src.label
              )}
            </span>
          );
        })}
      </p>

      <details>
        <summary>
          <ChevronRight size={18} />
          Como fazer
        </summary>
        <div className="detail-block">
          <h3>Posição</h3>
          <p>{t.position}.</p>
        </div>
        <div className="detail-block">
          <h3>Passos</h3>
          <ol className="steps">
            {t.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </details>

      <div className="entry__actions">
        <button type="button" className="btn-secondary" onClick={onStart}>
          <Play size={16} />
          Fazer com timer
        </button>
      </div>
    </li>
  );
}
