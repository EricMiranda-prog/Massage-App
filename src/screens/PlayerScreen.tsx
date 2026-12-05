import { useCallback, useEffect, useRef, useState } from 'react';
import { TECHNIQUES, INTENSITY_LABEL, MODE_LABEL } from '../data/techniques';
import { formatClock } from '../lib/routine';
import { Alert, Close, Pause, Play, SkipNext, SkipPrev } from '../components/Icons';

interface Props {
  ids: string[];
  onExit: () => void;
}

function buzz(pattern: number | number[]) {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
}

/** Mantém a tela acesa enquanto o timer corre. */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    navigator.wakeLock
      .request('screen')
      .then((l) => {
        if (cancelled) l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      lock?.release().catch(() => {});
    };
  }, [active]);
}

export function PlayerScreen({ ids, onExit }: Props) {
  const routine = ids.map((id) => TECHNIQUES.find((t) => t.id === id)!).filter(Boolean);
  const [idx, setIdx] = useState(0);
  const [side, setSide] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const lastTick = useRef<number | null>(null);

  const t = routine[idx];
  const sides = t?.bothSides ? 2 : 1;
  const remaining = t ? t.seconds - elapsed : 0;
  const stepIdx = t ? Math.min(t.steps.length - 1, Math.floor(elapsed / (t.seconds / t.steps.length))) : 0;

  useWakeLock(running);

  const goTo = useCallback(
    (i: number) => {
      if (i >= routine.length) {
        setRunning(false);
        setDone(true);
        buzz([120, 80, 120]);
        return;
      }
      setIdx(Math.max(0, i));
      setSide(0);
      setElapsed(0);
    },
    [routine.length],
  );

  useEffect(() => {
    if (!running || !t) {
      lastTick.current = null;
      return;
    }
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = lastTick.current == null ? 0 : (now - lastTick.current) / 1000;
      lastTick.current = now;
      setElapsed((e) => e + dt);
    }, 200);
    return () => window.clearInterval(id);
  }, [running, t]);

  useEffect(() => {
    if (!t || elapsed < t.seconds) return;
    if (side + 1 < sides) {
      buzz(200);
      setSide(side + 1);
      setElapsed(0);
    } else {
      buzz([200, 100, 200]);
      goTo(idx + 1);
    }
  }, [elapsed, t, side, sides, idx, goTo]);

  useEffect(() => {
    if (routine.length === 0) onExit();
  }, [routine.length, onExit]);

  if (!t && !done) return null;

  const totalSteps = routine.length;
  const progress = done ? 1 : (idx + (side + elapsed / (t?.seconds || 1)) / sides) / totalSteps;

  return (
    <div className="player">
      <header className="topbar">
        <button type="button" className="icon-btn" aria-label="Sair da rotina" onClick={onExit}>
          <Close size={22} />
        </button>
        <p className="topbar__title">Rotina guiada</p>
      </header>
      <div className="player__progress" aria-hidden="true">
        <span style={{ width: `${progress * 100}%` }} />
      </div>

      <main className="player__body">
        {done ? (
          <div className="done">
            <h2>Rotina concluída</h2>
            <p>
              Beba um pouco de água e note como os músculos estão agora. Se a dor voltar sempre ou piorar,
              procure um fisioterapeuta ou médico.
            </p>
            <div className="entry__actions">
              <button type="button" className="btn-primary" onClick={onExit}>
                Voltar às massagens
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setDone(false);
                  goTo(0);
                }}
              >
                Repetir
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="player__title">{t.title}</h1>
            <p className="player__sub">
              Técnica {idx + 1} de {totalSteps} · {MODE_LABEL[t.mode]}. {t.position}. {t.tool}.{' '}
              {INTENSITY_LABEL[t.intensity]}.
            </p>
            <ul className="cautions player__cautions" aria-label="Cuidados">
              {t.cautions.map((c) => (
                <li key={c}>
                  <Alert size={16} />
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            <div className="timer" aria-live="off" style={{ "--cool": Math.min(1, elapsed / t.seconds) } as React.CSSProperties}>
              <span className="timer__clock" role="timer" aria-label={`Faltam ${formatClock(remaining)}`}>
                {formatClock(remaining)}
              </span>
              {sides === 2 && <span className="timer__side">{side === 0 ? 'Primeiro lado' : 'Agora o outro lado'}</span>}
            </div>
            <div className="timer__rule" aria-hidden="true" style={{ "--cool": Math.min(1, elapsed / t.seconds) } as React.CSSProperties}>
              <span style={{ width: `${(elapsed / t.seconds) * 100}%` }} />
            </div>

            <ol className="player-steps">
              {t.steps.map((s, i) => (
                <li key={s} data-current={i === stepIdx}>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </main>

      {!done && (
        <div className="player__controls">
          <button
            type="button"
            className="round-btn"
            aria-label="Técnica anterior"
            disabled={idx === 0 && side === 0}
            onClick={() => (side > 0 || elapsed > 3 ? (setSide(0), setElapsed(0)) : goTo(idx - 1))}
          >
            <SkipPrev size={20} />
          </button>
          <button
            type="button"
            className="round-btn round-btn--main"
            aria-label={running ? 'Pausar' : elapsed > 0 ? 'Continuar' : 'Começar'}
            onClick={() => setRunning((r) => !r)}
          >
            {running ? <Pause size={26} /> : <Play size={26} />}
          </button>
          <button type="button" className="round-btn" aria-label="Próxima técnica" onClick={() => goTo(idx + 1)}>
            <SkipNext size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
