import { MUSCLE_BY_ID } from '../data/anatomy';

interface Props {
  selection: string[];
  onOpen: () => void;
  onClear: () => void;
}

export function Tray({ selection, onOpen, onClear }: Props) {
  const n = selection.length;
  return (
    <div className="tray" role="region" aria-label="Músculos escolhidos">
      <div className="tray__info" aria-live="polite">
        {n === 0 ? (
          <p className="tray__empty">Gire o corpo e toque onde dói.</p>
        ) : (
          <>
            <p className="tray__count">
              {n} {n === 1 ? 'músculo' : 'músculos'}
            </p>
            <p className="tray__names">{selection.map((id) => MUSCLE_BY_ID[id]?.name).join(', ')}</p>
          </>
        )}
      </div>
      {n > 0 && (
        <button type="button" className="tray__clear" onClick={onClear}>
          Limpar
        </button>
      )}
      {n > 0 && (
        <button type="button" className="btn-primary" onClick={onOpen}>
          Ver massagens ({n})
        </button>
      )}
    </div>
  );
}
